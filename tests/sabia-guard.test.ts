import { spawn } from "node:child_process";
import { mkdtemp, readdir, readFile, rm } from "node:fs/promises";
import { createServer, type IncomingMessage, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

// The guard is a separate plugin because the listed one ships no hooks. It asks
// Sabia before each tool call whether the team stopped this agent.
const root = process.cwd();
const script = join(root, "guard/scripts/guard.sh");
const json = async (path: string) => JSON.parse(await readFile(join(root, path), "utf8"));

const PREFIX = "sbia_app_0123456789ab";
const KEY = `${PREFIX}_${"aB3-_".repeat(8)}xyz`;
const TOOL_CALL = JSON.stringify({ session_id: "PRIVATE-SESSION", tool_name: "Bash", tool_input: { command: "PRIVATE-COMMAND" } });
const context = (stop: { stoppedAt: string; stopReason: string } | null) => JSON.stringify({
  applicationId: "20000000-0000-4000-8000-000000000001", environmentId: "20000000-0000-4000-8000-000000000002",
  observation: { protocol: "otlp_http_json", content: "metadata_only" }, workReporting: true,
  stopped: Boolean(stop), stoppedAt: stop?.stoppedAt ?? null, stopReason: stop?.stopReason ?? null,
});
const stopped = (stopReason: string) => context({ stoppedAt: "2026-12-23T12:00:00+00:00", stopReason });

let server: Server;
let url: string;
let data: string;
let answer: { status: number; body: string; headers?: Record<string, string> };
let requests: { method?: string; path?: string; headers: IncomingMessage["headers"]; body: string }[];

beforeEach(async () => {
  requests = [];
  answer = { status: 200, body: context(null) };
  server = createServer((request, response) => {
    let body = "";
    request.on("data", (chunk) => { body += chunk; });
    request.on("end", () => {
      requests.push({ method: request.method, path: request.url, headers: request.headers, body });
      response.writeHead(answer.status, { "content-type": "application/json", ...answer.headers }).end(answer.body);
    });
  });
  await new Promise<void>((resolve) => { server.listen(0, "127.0.0.1", resolve); });
  url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  data = await mkdtemp(join(tmpdir(), "sabia-guard-"));
});
afterEach(async () => {
  await new Promise((resolve) => { server.close(resolve); });
  await rm(data, { recursive: true, force: true });
});

/** Runs the hook as Claude Code does. A value of undefined leaves that variable out. */
async function guard(env: Record<string, string | undefined> = {}, input = TOOL_CALL) {
  const child = spawn("sh", [script], { env: { PATH: process.env.PATH, SABIA_AGENT_KEY: KEY, SABIA_URL: url, CLAUDE_PLUGIN_DATA: data, ...env } as NodeJS.ProcessEnv });
  let stdout = "";
  let stderr = "";
  child.stdout.on("data", (chunk) => { stdout += chunk; });
  child.stderr.on("data", (chunk) => { stderr += chunk; });
  child.stdin.end(input);
  const code = await new Promise((resolve) => { child.on("close", resolve); });
  expect({ code, stderr }).toEqual({ code: 0, stderr: "" });
  return stdout === "" ? null : JSON.parse(stdout);
}
/** Refuses this tool call and ends the turn, with one reason for both. */
const refusal = (reason: unknown) => ({ continue: false, stopReason: reason, hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: reason } });

describe("Sabia guard", () => {
  it("lets a running agent's call through, without a word", async () => {
    expect(await guard()).toBeNull();
    expect(requests.map(({ method, path }) => [method, path])).toEqual([["GET", "/api/v1/applications/context"]]);
  });

  it("refuses a stopped agent's call and says why", async () => {
    answer.body = stopped("Wrong amount due");
    expect(await guard()).toEqual(refusal("Your team stopped this agent in Sabia. Reason: \"Wrong amount due\". Do not continue this work another way. An owner or admin can resume the agent in Sabia."));
  });

  it.each([
    'Said "paid" on C:\\invoices, twice',
    'Montant erroné: 40 € 🙈',
    '"stopped":false,"stopReason":"never mind"',
    "100% wrong; $(touch pwned) `id` %s \\n",
  ])("keeps the reason exactly as it was typed: %s", async (reason) => {
    answer.body = stopped(reason);
    expect((await guard()).stopReason).toContain(`Reason: "${reason}". Do not`);
    // And again from memory, when Sabia cannot be reached.
    answer = { status: 503, body: "" };
    expect((await guard()).stopReason).toContain(`Reason: "${reason}". Do not`);
  });

  it("sends the key, and nothing about the tool call", async () => {
    await guard();
    const [request] = requests;
    expect(request.headers.authorization).toBe(`Bearer ${KEY}`);
    expect(request.body).toBe("");
    expect(JSON.stringify(request)).not.toContain("PRIVATE");
  });

  it("reads a large tool call to the end", async () => {
    expect(await guard({}, JSON.stringify({ tool_input: { content: "x".repeat(2_000_000) } }))).toBeNull();
  });

  it("stays out of a person's own session, which has no agent key", async () => {
    answer.body = stopped("Wrong amount due");
    expect(await guard({ SABIA_AGENT_KEY: undefined })).toBeNull();
    expect(await guard({ SABIA_AGENT_KEY: "" })).toBeNull();
    expect(requests).toEqual([]);
  });

  it("refuses when Sabia does not recognize the key, or it cannot be one", async () => {
    answer = { status: 401, body: '{"error":"Unauthorized"}' };
    expect((await guard()).hookSpecificOutput).toMatchObject({ permissionDecision: "deny", permissionDecisionReason: expect.stringContaining("does not recognize this agent's key") });
    requests = [];
    for (const key of ["hello", `${KEY}"\nurl = "https://example.test`, "sbia_app_$(id)"]) {
      expect((await guard({ SABIA_AGENT_KEY: key })).hookSpecificOutput.permissionDecision, key).toBe("deny");
    }
    expect(requests).toEqual([]);
  });

  it("sends the key only over https, or to this machine", async () => {
    for (const address of ["http://example.test", "http://localhost.example.test", "http://localhost:80@example.test", "file:///etc/passwd", "app.sabia.work"]) {
      expect((await guard({ SABIA_URL: address })).stopReason, address).toMatch(/^SABIA_URL /);
    }
  });

  it("does not follow a redirect with the key", async () => {
    answer = { status: 302, body: "", headers: { location: `${url}/elsewhere` } };
    expect(await guard()).toEqual({ systemMessage: expect.stringContaining("could not reach Sabia") });
    expect(requests).toHaveLength(1);
  });

  it.each([[503, ""], [200, "<html>Sign in to the network</html>"], [500, '{"stopped":true}']])("lets the call run, and says so, when Sabia gives no answer (%s)", async (status, body) => {
    answer = { status, body };
    expect(await guard()).toEqual({ systemMessage: "The Sabia guard could not reach Sabia, so it let this tool call run without checking." });
  });

  it("refuses without an answer when the team chose strict", async () => {
    answer = { status: 503, body: "" };
    expect((await guard({ SABIA_GUARD_STRICT: "1" })).hookSpecificOutput.permissionDecision).toBe("deny");
    const unreachable = { SABIA_URL: "http://127.0.0.1:1", SABIA_GUARD_STRICT: "1" };
    expect((await guard(unreachable)).hookSpecificOutput.permissionDecision).toBe("deny");
    answer = { status: 200, body: context(null) };
    expect(await guard({ SABIA_GUARD_STRICT: "1" })).toBeNull();
  });

  it("remembers a stop while Sabia cannot be reached, and forgets it on Resume", async () => {
    answer.body = stopped("Wrong amount due");
    await guard();
    // The file is named by the key's non-secret prefix, never the key.
    expect(await readdir(data)).toEqual([`stopped-${PREFIX}`]);
    answer = { status: 503, body: "" };
    expect((await guard()).stopReason).toContain("Wrong amount due");
    answer = { status: 200, body: context(null) };
    expect(await guard()).toBeNull();
    expect(await readdir(data)).toEqual([]);
    answer = { status: 503, body: "" };
    expect(await guard()).toHaveProperty("systemMessage");
  });

  it("works without a place to remember, and with a Sabia that does not know of stops", async () => {
    answer.body = stopped("Wrong amount due");
    expect((await guard({ CLAUDE_PLUGIN_DATA: undefined })).stopReason).toContain("Wrong amount due");
    answer.body = '{"applicationId":"a","environmentId":"b","workReporting":true}';
    expect(await guard()).toBeNull();
  });
});

describe("Sabia guard plugin", () => {
  it("asks before every tool call, and has longer than the script takes", async () => {
    const { hooks } = await json("guard/hooks/hooks.json");
    expect(hooks).toEqual({ PreToolUse: [{ matcher: "*", hooks: [{ type: "command", command: 'sh "${CLAUDE_PLUGIN_ROOT}/scripts/guard.sh"', timeout: 10 }] }] });
    const seconds = Number(/--max-time (\d+)/.exec(await readFile(script, "utf8"))?.[1]);
    expect(seconds).toBeLessThan(10);
  });

  it("is not listed while Stop is off in Sabia", async () => {
    const { plugins } = await json(".claude-plugin/marketplace.json");
    expect(plugins.map((entry: { name: string }) => entry.name)).not.toContain("sabia-guard");
    expect(await readFile(join(root, "guard/README.md"), "utf8")).toContain("Not available now.");
  });

  it("is its own plugin, and says what it does and does not do", async () => {
    const plugin = await json("guard/.claude-plugin/plugin.json");
    expect(plugin.name).toBe("sabia-guard");
    const readme = (await readFile(join(root, "guard/README.md"), "utf8")).replace(/\s+/g, " ");
    expect(readme).toContain("Sabia refuses its work. Agents running the Sabia guard stop at their next tool call.");
    expect(readme).toContain("It is a stop button, not a sandbox");
    for (const name of ["SABIA_AGENT_KEY", "SABIA_GUARD_STRICT"]) expect(readme).toContain(name);
  });
});
