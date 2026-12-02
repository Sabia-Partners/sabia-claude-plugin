import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// The Claude Code plugin's reporting path is hosted MCP plus a skill; the
// manifest is the contract Claude Code loads, so it is pinned here rather than
// trusted. Native usage stays the separate connect-sabia path.
const root = process.cwd();
const json = async (path: string) => JSON.parse(await readFile(join(root, path), "utf8"));
const listingUrls = ["documentationUrl", "supportUrl", "privacyPolicyUrl", "termsOfServiceUrl"] as const;

describe("Sabia for Claude Code plugin manifest", () => {
  it("names the plugin plainly and loads its components from the default locations", async () => {
    const plugin = await json(".claude-plugin/plugin.json");
    expect(plugin.name).toBe("sabia");
    expect(plugin.displayName).toBe("Sabia");
    expect(plugin.license).toBe("MIT");
    // Naming the default files again makes the validator warn; Claude Code
    // loads .mcp.json, hooks/hooks.json and skills/ on its own.
    expect(plugin.mcpServers).toBeUndefined();
    expect(plugin.hooks).toBeUndefined();
    expect(plugin.skills).toBeUndefined();
  });

  it("carries the directory listing fields, on https and with a real icon", async () => {
    const plugin = await json(".claude-plugin/plugin.json");
    for (const field of listingUrls) expect(new URL(plugin[field]).protocol).toBe("https:");
    expect(plugin.author.email).toBe("hello@sabiapartners.ca");
    const icon = await readFile(join(root, plugin.icon));
    expect(icon.subarray(1, 4).toString("ascii")).toBe("PNG");
  });

  it("reports through the hosted HTTP server with a pre-registered public client", async () => {
    const mcp = await json(".mcp.json");
    const server = mcp.mcpServers["sabia-artifacts"];
    expect(Object.keys(mcp.mcpServers)).toEqual(["sabia-artifacts"]);
    expect(server.type).toBe("http");
    expect(server.url).toBe("https://app.sabia.work/api/mcp/artifacts");
    expect(server.command).toBeUndefined();
    expect(server.headers).toBeUndefined();
    // Sabia advertises Client ID Metadata Documents, so Claude Code signs in
    // with Claude's published identity on any free port. A pinned client would
    // override that and bring back the fixed port.
    expect(server.oauth).toBeUndefined();
  });

  it("keeps the native usage sync and binds reports only from the scoped report tool", async () => {
    const hooks = await json("hooks/hooks.json");
    expect(Object.keys(hooks.hooks).sort()).toEqual(["PostToolUse", "SessionStart"]);
    const start = hooks.hooks.SessionStart[0].hooks.map((hook: { command: string }) => hook.command);
    expect(start[0]).toContain("sabia.mjs\" sync --quiet");
    expect(start[1]).toContain("sabia-report-binding.mjs");
    const [post, connector] = hooks.hooks.PostToolUse;
    const matcher = new RegExp(post.matcher);
    expect(matcher.test("mcp__plugin_sabia_sabia-artifacts__report_artifact")).toBe(true);
    expect(matcher.test("mcp__sabia-artifacts__report_artifact")).toBe(true);
    expect(matcher.test("mcp__plugin_sabia_sabia-artifacts__report_artifact_v3")).toBe(true);
    expect(matcher.test("mcp__sabia-artifacts__report_artifact_v3")).toBe(true);
    // The Sabia connector added in claude.ai, as Claude Code names it on a computer.
    expect(matcher.test("mcp__claude_ai_Sabia__report_artifact_v3")).toBe(true);
    expect(matcher.test("mcp__claude_ai_Sabia__get_artifact_report")).toBe(false);
    expect(matcher.test("mcp__claude_ai_Slack__report_artifact_v3")).toBe(false);
    expect(matcher.test("mcp__plugin_sabia_sabia-artifacts__report_artifact_v4")).toBe(false);
    expect(matcher.test("mcp__plugin_sabia_sabia-artifacts__get_artifact_report")).toBe(false);
    expect(matcher.test("Bash")).toBe(false);
    expect(post.hooks).toEqual([{ type: "command", command: 'node "${CLAUDE_PLUGIN_ROOT}/scripts/sabia-report-binding.mjs"', timeout: 8 }]);
    // Connector mutations: every MCP tool reaches the script, which decides
    // locally and stays silent for reads and for Sabia's own tools.
    const connectorMatcher = new RegExp(connector.matcher);
    expect(connectorMatcher.test("mcp__google_drive__create_file")).toBe(true);
    expect(connectorMatcher.test("mcp__github__create_pull_request")).toBe(true);
    expect(connectorMatcher.test("Bash")).toBe(false);
    expect(connector.hooks).toEqual([{ type: "command", command: 'node "${CLAUDE_PLUGIN_ROOT}/scripts/sabia-connector-hook.mjs"', timeout: 10 }]);
  });

  it("uses the producing Source for discovery and the returned mapping for reporting", async () => {
    const skill = await readFile(join(root, "skills/report-artifact/SKILL.md"), "utf8");
    const details = await readFile(join(root, "skills/report-artifact/reporting-details.md"), "utf8");
    expect(skill).toContain("mcp__plugin_sabia_sabia-artifacts__report_artifact_v3");
    expect(skill).toContain("Call `get_reporting_contract` with the actual Source slug");
    expect(skill).toContain("`report_as` to the report and `artifact_hint_system` to its fallback hint");
    expect(details).toContain("For an unlisted Source such as `acme_notes`, look up that actual slug once");
    expect(details).toContain("`report_as.source_system: other`");
    expect(details).toContain("disabled, unsupported or unselected Source ends the attempt");
    expect(details).toContain("contract's exact `scope_ref`");
    expect(details).toContain("Missing action evidence blocks submission");
    expect(skill).not.toContain("`source_system` `other`, and lowercase slugs");
  });

  it("packages the same workflow catalog and review instructions for Claude and Cowork", async () => {
    const review = join(root, "skills/review-work");
    const cowork = join(process.cwd(), "cowork-cloud/skills/review-work");
    for (const file of ["SKILL.md", "plugin-workflows.md"]) {
      expect(await readFile(join(review, file), "utf8")).toBe(await readFile(join(cowork, file), "utf8"));
    }
    const guide = await readFile(join(review, "SKILL.md"), "utf8");
    expect(guide).toContain("[shared workflow reference](plugin-workflows.md)");
    expect(guide).toContain("same ID");
    expect(guide).toContain("use the native chooser even when a panel is available");
    expect(guide).toMatch(/foreground review.*visible suggestions.*offer them in the same interaction/);
    expect(guide).toContain("if the installed `get_work` advertises `choose_suggestions`, call it once with the returned work link, `run_id` and `choose_suggestions: true`");
    expect(guide).toContain("Stop on access refusal or unavailable choices");
    expect(guide).toContain("this exact completed run already returned visible advice");
    expect(guide).toContain("reopens that run to choose suggestions");
    expect(guide).toContain("Keep status and history reads passive");
    expect(guide).toContain("In panel-only Claude chat or Cowork, omit the input and use the panel");
    expect(guide).toContain('send `suggestion_presentation: "native"` only when the installed tool advertises that input');
    expect(guide).toContain("first request, polls, reopens and browses with `review_work`, `review_several`, `get_work`, `list_work`, `find_work`, `review_results` and `list_evaluations`");
    expect(guide).toContain("unmarked card with a working panel chooser, use that chooser alone");
    expect(guide).toContain("`suggestion_presentation: native`");
    expect(guide).toContain("multiple unchecked choices, an optional note and Skip");
    expect(guide).toContain("Otherwise number the visible suggestions in order");
    expect(guide).toContain("original run and each returned `criterion_id`");
    const catalog = await readFile(join(review, "plugin-workflows.md"), "utf8");
    expect(catalog).toContain("## What shipped this week?");
    expect(catalog).toContain("## Review this PR description");
    expect(catalog).toContain("## Recover an interrupted work report");
  });
});
