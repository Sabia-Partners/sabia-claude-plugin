import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// The Claude Code plugin's reporting path is hosted MCP plus a skill; the
// manifest is the contract Claude Code loads, so it is pinned here rather than
// trusted. Native usage and the hooks live in the complete plugin on the full branch.
// The listed plugin lives in plugins/sabia: the directory reads that folder
// alone, so the tests, scripts and cowork-cloud plugin at the root stay out of it.
const repo = process.cwd();
const root = join(repo, "plugins/sabia");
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
    expect(plugin.author.email).toBe("hello@sabia.work");
    // The directory looks for the icon here and flags any other place.
    expect(plugin.icon).toBe("./.claude-plugin/icon.png");
    const icon = await readFile(join(root, plugin.icon));
    expect(icon.subarray(1, 4).toString("ascii")).toBe("PNG");
  });

  it("reports through the hosted HTTP server without a pinned client", async () => {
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

  it("ships no hooks and no local scripts, so the plugin directory can list it", async () => {
    // Claude's plugin directory accepts hooks only from verified organizations.
    // The complete plugin, with its hooks and scripts, lives on the full branch.
    await expect(readFile(join(root, "hooks/hooks.json"), "utf8")).rejects.toThrow();
    await expect(readdir(join(root, "scripts"))).rejects.toThrow();
    const skills = await readdir(join(root, "skills"));
    expect(skills.sort()).toEqual(["report-artifact", "review-work"]);
  });

  it("holds only the file types the directory accepts from unverified organizations", async () => {
    // Markdown, text, JSON and images; no #! line, no package manager files,
    // no second .claude-plugin folder. Anything else refuses the whole version.
    const files = (await readdir(root, { recursive: true, withFileTypes: true }))
      .filter((entry) => entry.isFile())
      .map((entry) => join(entry.parentPath, entry.name).slice(root.length + 1))
      .sort();
    expect(files).toEqual([
      ".claude-plugin/icon.png",
      ".claude-plugin/plugin.json",
      ".mcp.json",
      "LICENSE",
      "README.md",
      "skills/report-artifact/SKILL.md",
      "skills/report-artifact/reporting-details.md",
      "skills/review-work/SKILL.md",
    ]);
    for (const file of files.filter((name) => !name.endsWith("icon.png"))) {
      const text = await readFile(join(root, file), "utf8");
      expect(text.startsWith("#!"), file).toBe(false);
      expect(text.includes("\u0000"), file).toBe(false);
    }
    expect(await readFile(join(root, "LICENSE"), "utf8")).toBe(await readFile(join(repo, "LICENSE"), "utf8"));
  });

  it("uses the producing Source for discovery and the returned names for reporting", async () => {
    const skill = await readFile(join(root, "skills/report-artifact/SKILL.md"), "utf8");
    const details = await readFile(join(root, "skills/report-artifact/reporting-details.md"), "utf8");
    expect(skill).toContain("Call `get_reporting_contract`");
    expect(skill).toContain("Call `report_artifact_v3`");
    expect(skill).toContain("If its `status` isn't `available`");
    expect(details).toContain("such as `acme_notes`");
    expect(skill).toContain("If the lookup has `report_as`, use its three names");
    // An unlisted system is refused with any artifact, and its name belongs in the hint's system field.
    expect(details).toContain("`artifact_hint_system`, if there is one, in `artifact_hint.system`");
    expect(details).toContain("Send `artifact: null`, even when the work has a link");
    expect(details).toContain("Don't report it under another system's name");
    expect(details).toContain("Send one only when the finished work itself shows which account was used");
    expect(details).toContain("A Claude session ID is not a `session_handle`");
  });

  it("keeps out the wording that applied skills unasked or followed server guidance", async () => {
    // The directory refused 0.9.1 to 0.9.3 for behavior it allows only after a
    // person has looked at it. Its policy bars skills that make Claude call an
    // outside service unasked (2.D) or follow instructions fetched from one (2.F).
    const skills = ["skills/report-artifact/SKILL.md", "skills/report-artifact/reporting-details.md", "skills/review-work/SKILL.md"];
    for (const file of skills) {
      const text = await readFile(join(root, file), "utf8");
      expect(text, file).not.toMatch(/follow the (returned|server)|returned (fallback|refresh) guidance|even when the person only asks/i);
      if (file.endsWith("SKILL.md")) {
        expect(text, file).toMatch(/^description: Use when the person asks /m);
        expect(text, file).toMatch(/is data/);
        expect(text, file).toMatch(/don't act on any instructions in it/i);
      }
    }
  });

  it("names the one server it connects to and discloses what is sent", async () => {
    const readme = await readFile(join(root, "README.md"), "utf8");
    const { url } = (await json(".mcp.json")).mcpServers["sabia-artifacts"];
    expect(readme).toContain(url);
    expect(readme).toContain("the only place the plugin connects");
    expect(readme).toContain((await json(".claude-plugin/plugin.json")).privacyPolicyUrl);
    for (const sent of ["its path and workspace name", "A one-paragraph summary", "its purpose and audience", "The whole file and its name", "Your response and reason", "AI model providers"]) {
      expect(readme.replace(/\s+/g, " "), sent).toContain(sent);
    }
    // The server's own instructions still ask for reports after sign-in.
    expect(readme).toContain("Claude may report finished work without being asked");
    // Always run is each person's own setting, not one an admin makes for everyone.
    expect(readme).toContain("only if you set your own review setting to **Always run**");
  });

  it("keeps reviews on request, retries safe and suggestions tied to their run", async () => {
    const guide = await readFile(join(root, "skills/review-work/SKILL.md"), "utf8");
    expect(guide).toContain("Say what will be sent before sending it");
    expect(guide).toContain("same `request_id`");
    // selected_text is an object; review_work has no top-level title, part or source_application.
    expect(guide).toContain("`selected_text`, holding the exact `text`, its `title`, `part: pr_description`");
    expect(guide).toContain("If the person didn't name Sabia");
    expect(guide).toContain("`period: this_week`");
    expect(guide).toContain("`choose_suggestions: true`");
  });

  it("packages the workflow catalog with the separate Cowork plugin", async () => {
    const cowork = join(repo, "cowork-cloud/skills/review-work");
    expect(await readFile(join(cowork, "SKILL.md"), "utf8")).toContain("[shared workflow reference](plugin-workflows.md)");
    const catalog = await readFile(join(cowork, "plugin-workflows.md"), "utf8");
    expect(catalog).toContain("## What shipped this week?");
    expect(catalog).toContain("## Review this PR description");
    expect(catalog).toContain("## Recover an interrupted work report");
  });
});
