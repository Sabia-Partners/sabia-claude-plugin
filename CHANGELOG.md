# Changelog

## Sabia guard unlisted

- **The marketplace no longer lists `sabia-guard`.** Stop is off in Sabia, so the guard has nothing to act on. An installed guard never refuses a call for a stop while no agent is stopped, and `claude plugin uninstall sabia-guard@sabia` removes it. Its code stays in `guard/`.
- `sabia` and `sabia-cowork-cloud` are unchanged.

## sabia-guard 0.1.0

- **New, separate plugin: the Sabia guard.** It stops a Claude Code agent at its next tool call once an owner or admin stops that agent in Sabia. For agents that run with their own Sabia key (`SABIA_AGENT_KEY`); without a key it does nothing. It sends the key and nothing about the tool call. If Sabia cannot be reached, a stopped agent stays stopped and any other goes ahead with a warning, unless `SABIA_GUARD_STRICT=1`. Install it with `claude plugin install sabia-guard@sabia`. Pairs with Stop and Resume in dashboard-langfuse.
- The listed `sabia` plugin is unchanged and still ships no hooks.

## 0.9.4

- **The listed plugin's skills act when the person asks, and carry all their own rules.** Claude's plugin directory refused 0.9.1 to 0.9.3 for behavior it allows only after a person has looked at it, such as sending data elsewhere or fetching instructions from a server. The `report-artifact` skill no longer applies itself to work nobody asked to report, and neither skill tells Claude to follow guidance returned by Sabia: names and status values from the server are data. Reports reach Sabia the same way, and Sabia's server still asks Claude to report finished work once someone has signed in, which the plugin's README now says.
- The plugin's README names the one address it connects to, lists everything sent there, and says what can happen without asking once you are connected.
- `plugin-workflows.md` is gone from the listed plugin: its examples are in the `review-work` skill.
- Links and the contact address move from `sabiapartners.ca` to `sabia.work`, the domain the connector already uses.
- The icon moves to `.claude-plugin/icon.png`, where the directory looks for it.
- `sabia-cowork-cloud` and the complete plugin on the `full` branch are unchanged.

## 0.9.3 and Cowork cloud capture 0.2.2

Shortened everyday reporting instructions and fixed discovery for an unlisted Source. Added examples for checking Sabia, reading weekly work, reopening the same review, and choosing its suggestions.

## 0.9.2

Run requested reviews on selected text, including PR descriptions, through the hosted Sabia connector.

## 0.9.1

- **The listed plugin moves to `plugins/sabia`.** Claude's plugin directory refused 0.9.0 because the repository root also held tests, a maintainer script, `package.json` and the separate `sabia-cowork-cloud` plugin, which it accepts only from verified organizations. The directory now reads `plugins/sabia` alone: the connector, the `report-artifact` skill, the icon, a readme and the license. Nothing changes for people who installed `sabia@sabia`: the marketplace points at the new folder, and the plugin is the same.
- The release archive now holds just the listed plugin.

## 0.9.0

- **No hooks, no local scripts.** `sabia@sabia` is now the Sabia connector and the `report-artifact` skill only, so Claude's plugin directory can list it: the directory accepts hooks only from verified organizations, and refused 0.8.1 for them. Removed: the session-start native usage sync, the report binding, the connector hook, the `connect-sabia` skill, and the scripts and contracts behind them.
- **The complete plugin moves to the `full` branch**, in its own marketplace: `/plugin marketplace add Sabia-Partners/sabia-claude-plugin#full`, then `/plugin install sabia@sabia-full`. It is 0.8.1 unchanged and keeps every hook. Install one version or the other: both are named `sabia`. A native usage connection is kept either way, because it lives in `~/.claude/settings.json` and `~/.claude/sabia-otel-state.json`.
- The hooks come back to `sabia@sabia` once Sabia is a verified organization.

## 0.8.1

- **Work in any system counts.** The `report-artifact` skill asks the contract about an explicit creation or update in a system, type or action Sabia does not list, with `source_system` `other` for an unlisted system and lowercase slugs for the type and action. It follows the contract's `fallback_guidance`: a new action on a listed type, such as a pull request merge, is reported on that Artifact; anything else is sent with `artifact` null and an `artifact_hint` taken only from the tool's result, and is recorded as an Unresolved Output. Reads, searches, previews and downloads are still not reported. The skill no longer says Slack messages cannot be reported: the contract decides what Sabia accepts. `update_pending` means Sabia is mid-update: ask again later and keep the `event_id`. Gmail sends and Apollo records are listed too. The systems the skill names are examples, not the whole list; a `gh` call with nothing identifiable is no longer ruled out, only never given a guessed identity. Pairs with dashboard-langfuse#675.

## sabia-cowork-cloud 0.2.0

- **New Google Docs, Sheets, Slides and Drive files count.** The hook now also runs for the eight Drive creation operations (`create_file`, `copy_file`, `upload_file`, `import_document`, `import_spreadsheet`, `import_presentation`, `create_presentation_from_template`, `duplicate_sheet_in_new_spreadsheet`), as `contracts/connector-hook/cowork-mutations.json` now lists them. A creation counts by the id its reply returns. Pairs with the dashboard change that lets Cowork's Drive rules accept creations.
- **Install it from this marketplace.** In Claude, choose Customize, then Plugins, then Add, then Add marketplace, enter `Sabia-Partners/sabia-claude-plugin`, and install Sabia Cowork cloud capture. A version installed this way updates with the marketplace; an uploaded zip does not.
- When Claude reports a change this plugin captured moments earlier, Sabia refuses the report as a repeat, so one change makes one Output. A change the plugin did not capture is still reported.

## sabia-cowork-cloud 0.1.0

- **Cowork in the cloud, as a separate opt-in plugin.** Cloud Cowork sessions load plugins and run their hooks, but have no `settings.json` key, so the Sabia plugin's connector hook sends nothing there. The new `sabia-cowork-cloud` plugin (in `cowork-cloud/`, listed in this marketplace) adds an `mcp_tool` PostToolUse hook that reports connector writes through the Sabia connector added in Claude (named `Sabia`), which carries the person's sign-in. A hook cannot trim on the machine, so it passes the full input and reply, and Sabia keeps only the identifiers. Because of that it is never part of the main `sabia` plugin: adding it is the opt-in, and removing it stops the sending. Sabia also stores nothing unless Cowork cloud capture is on and Tool details is allowed.
- It runs only for the write operations in `contracts/connector-hook/cowork-mutations.json`, generated from the dashboard's `coworkConnectorHookContract()` (`node scripts/cowork-hook-matcher.mjs --write`): every operation a Cowork rule accepts, edits such as `notion-update-page` as well as creations, because a cloud session has no telemetry to carry edits. It matches without regard to case, as the server does. Routers that also serve reads (`mailchimp_campaigns`, HubSpot's `manage_campaign_objects` and `manage_marketing_email`) are excluded, so a read's reply is never sent.
- Verified live on 2026-10-28: plugin hooks fire inside a cloud Cowork VM, and an `mcp_tool` hook reaches the `Sabia` connector. Pairs with dashboard-langfuse's `report_connector_result` (#587).

## 0.8.0

- **Sabia's address is now `app.sabia.work`.** The bundled `sabia-artifacts` server, `connect`'s default, the privacy policy and every link move off `app2.sabiapartners.ca`. After updating, run `/mcp` → `plugin:sabia:sabia-artifacts` and sign in once more: Sabia binds a sign-in to the address that issued it, so the app2 one is not accepted on app.sabia.work. The earlier connection stays in Sabia until it is revoked. Native usage connected before 0.8.0 is not moved: `sync`, `approve`, `status`, `disconnect` and both hooks keep using the endpoint the device was connected with, and Sabia still serves app2's API, so nothing stops working; connect again to move it. When the plugin's server and a Sabia connector added in Claude name the same address, Claude Code connects the plugin's server and hides the connector, instead of listing two Sabia servers signed in separately; someone who reported through the connector on their computer signs in to the plugin's server once, or follows `/mcp` to use the connector instead. Cloud sessions load no plugins, so they keep using the connector. A connector added with the app2 address still shows separately until it is added again with `https://app.sabia.work/api/mcp/artifacts`.
- README, SETUP and the `connect-sabia` skill no longer say every widening needs approval on the device. Tool output asked for at `connect` but not granted then turns on once it is granted; any other widening still waits for `approve`. Matches the Claude Code privacy page (dashboard-langfuse#533).
- **Cloud sessions.** `connect` and `configure` refuse to run in a Claude Code cloud session (`CLAUDE_CODE_REMOTE=true`), where the VM's settings are discarded and never read again, and say where cloud usage is set up in Sabia instead. `status` there says whether the cloud environment turns telemetry on, since the exporter variables are kept from commands. The `connect-sabia` skill says the same.
- **Reporting through the Sabia connector.** The `report-artifact` skill uses Sabia's reporting tools wherever they come from: the bundled server or the Sabia connector added in Claude (`mcp__claude_ai_Sabia__…`, or `mcp__Sabia__…` in a cloud session). It sends cloud sessions to the connector instead of `/mcp`, and explains `DISALLOWED_SOURCE` from a connector connected before it covered Claude Code. The binding hook links reports made through the connector on this computer too, and the connector hook never treats the connector's own tools as connector work. Pairs with the dashboard change that lets the claude.ai connector report as `claude_code`.
- **`connect` asks for tool output by default.** Pass `--no-tool-output` to share token counts only; `--tool-output` is still accepted. When Sabia confirms the grant, connect turns the log and trace export on at once, so the device's work reaches Sabia's Output page from the next session with no separate `approve`. When it is withheld (the approver is not an owner or administrator) or cannot be read, connect leaves the export off and says so, and the SessionStart sync turns it on once Sabia confirms it, without asking again. A key Sabia reports as revoked is not installed. `configure` still exports tool output only with `--tool-output`. Pairs with dashboard-langfuse#498, after which Sabia no longer adds tool output to a request itself.
- The connector hook and the dashboard drop email addresses from connector identities. The Google Drive connector's `create_file` reply names the file's owner by email under the allowlisted `owner` key. A bare or padded address is dropped; a URL keeps its identity minus any userinfo, query parameter or fragment that carries one. Matches dashboard-langfuse#268 through the shared contract.
- Work Source identity paths go through the same scrubber, so a URL id keeps its identity minus an address instead of being dropped whole. Addresses in any script are caught, and a repeated query key keeps its safe values. Pinned by both shared fixtures.
- Pin the real Drive connector's `create_file` arguments (`title`, `textContent`, `contentMimeType`) and reply (a File object) in the tests and the shared contract.
- The hook still needs the state and settings the `connect` flow writes. Claude Code withholds `OTEL_*` variables from hooks, so machines whose telemetry was set up by hand or by managed settings must run `connect` for connector creations to be reported.
- Tool output disclosure: Claude Code 2.1.283 exports the results of connector (MCP) tools, WebFetch and WebSearch under `OTEL_LOG_TOOL_CONTENT`, which the tool-output grant sets. The `connect --tool-output` notice, README and `connect-sabia` skill now say so instead of promising connector replies are never sent (dashboard-langfuse#330).

## 0.7.1

- **Reports use `report_artifact_v3`.** The skill now asks `get_reporting_contract` first and reports with `report_artifact_v3`, as Sabia requires; Sabia refuses new reports through the older `report_artifact`. The binding hook also links v3 reports to the Claude Code session that made them.

## 0.7.0

- **Sign-in uses Claude's published identity.** Output Reporting no longer pins the `sabia-claude-code` client or callback port `45711`, so sign-in works when that port is busy. Needs Claude Code 2.1.81 or later. After updating, `/mcp` may ask you to sign in once more; the earlier connection stays under Settings → Connected Tools in Sabia until you revoke it.

## 0.6.1

- **Back at the repository root.** The Claude Desktop extension and the Cowork helper moved, with their history, to [Sabia-Partners/sabia-claude-desktop](https://github.com/Sabia-Partners/sabia-claude-desktop), so this repository is the plugin alone. Anthropic's directory holds every version of a plugin in a subfolder whose hooks run Node scripts for a reviewer; at the root it does not. The marketplace entry is `./` again.
- **Tool output now includes Claude Code's tool events.** The tool-output grant also turns on Claude Code's log export, which carries each tool's arguments, MCP server and tool names and skill names. Sabia uses them to identify connector updates and the skills a session used, which 0.6.0 lost along with raw capture. Claude Code redacts prompt text in those events. A device set up for tool output before 0.6.1 is asked to approve the wider export at its next session start, like any other widening, and a log export left on without the grant is turned off.
- **The plugin no longer manages `OTEL_LOG_USER_PROMPTS`.** Prompt text reaches Sabia only if the person sets it themselves, and Sabia keeps it only when their organization granted raw capture. `status` says when it is set. Versions before 0.6.0 wrote it under raw capture; the first sync or disconnect after upgrading hands it back once, putting back the person's earlier value, and never touches it again.

## 0.6.0 (unreleased)

Prepares the plugin for Anthropic's plugin directory.

- **Renamed to `sabia`** (shown as "Sabia"). `sabia-claude-code-otel` read as one of Anthropic's own names. The marketplace's `renames` entry moves existing installs. The native usage connection lives in `~/.claude` and is kept; Output Reporting needs one new `/mcp` sign-in, now as `plugin:sabia:sabia-artifacts`. Claude Code keeps each plugin's data directory under its id, so report bindings still queued under the old name and the cached connector contract are left behind; the contract is fetched again, and a binding that never reached Sabia only loses its link to the session's tokens.
- **The Claude Code plugin now lives in `plugins/sabia`**, so the directory lists only the plugin, apart from the Desktop extension and its Cowork log reader. The marketplace entry points at `./plugins/sabia`.
- **Raw capture is gone from the plugin.** `--raw-capture` is refused, a raw-capture grant on the key is ignored, and a device an earlier version set up for prompt export is narrowed back to token counts at its next session start. The plugin never exports prompt text or assistant responses.
- Directory listing fields in `plugin.json`: icon, documentation, support, privacy policy and terms links. The manifest no longer repeats the default `hooks`, `skills` and `mcpServers` locations.
- The plugin README lists every process the plugin runs, every request it makes and every file it writes.
- Contact address is `hello@sabiapartners.ca` everywhere; `sabiapartners.com` does not exist. The Desktop extension's privacy link pointed at a page that returned 404 and now points at `sabiapartners.ca/legal/privacy`.

## 0.5.0

- Rename the reporting feature to Output Reporting and clarify completed actions on durable Artifacts. Tool names, installed identity, OAuth grants and reporting behavior stay compatible (dashboard-langfuse#182).
- The connector hook fetches its contract from Sabia (`GET /api/v1/telemetry/claude-code/hooks/contract`, same ingestion key as the hook route) instead of relying on the vendored allowlist alone, so a new Work Source does not need a plugin release. The contract is validated whole (types, sizes, the server's identity-path grammar) and a malformed one is ignored, never partly applied. It is cached for 24 hours next to the plugin's other state, without the key; when Sabia cannot be reached the hook uses the last good copy, then the vendored v1 contract, and waits 15 minutes before trying again. The fetch is bounded to 1.5 seconds and is only attempted on machines with the tool-output grant. Needs dashboard-langfuse#286 deployed; before that the hook keeps working on v1.
- Operation matching is case-insensitive on both sides, like the server's `toolNameMatchesOperation`, so `createJiraIssue` and `API-post-page` match as connectors name them.
- The projector applies the contract's `identityPaths` as the server does: only for the operations that declare them, on the declared side, bounded identity literals only, arrays only where the path has `[]`, and an ambiguous single value dropped. Values go under `identity.<side>.work_source_identity.<source>.<as>`, which the server re-validates; the hook envelope is otherwise unchanged. `contracts/connector-hook/identity-paths-v1.json` holds parity cases generated by running the dashboard's projector.
- Mirror the dashboard's projector fix pass (dashboard-langfuse#286), pinned by the byte-copied `contracts/connector-hook/identity-paths-v2.json` (replaces v1): the most specific operation owns a call across modules (exact name beats suffix, longest suffix wins, a tie gives no module a namespace, and a supplied subtree for a losing or tied module is rejected whole); a JSON-RPC message is never a path root, only its `result`; `kind: "flag"` paths keep booleans (and the strings `"true"`/`"false"`), never arrays; a value the projector finds ambiguous also drops a supplied one; email-shaped values never pass an id path. The contract validator accepts exactly the entry shape the server serves (`source, operations, side, path, as, kind`) and its caps, and rejects an `as` declared both as an id and as a flag.
- The hook's 6-second budget now starts before the contract fetch. The retry pause holds when the cache cannot be written (a marker in the temporary directory, owner-checked, holding only the time). The cache is read without following symlinks, only as a regular file whose size is checked before reading, and written through a fresh `wx` temporary file. A cached contract wider than the vendored v1 contract applies only with an HMAC proof, keyed by the ingestion key, that it is the contract Sabia served.
- Only a successful fetch writes the contract cache; a failed refresh records its retry pause in the temporary-directory marker alone, so it can never replace a contract another hook process fetched meanwhile (it uses that contract instead). An unproved cache (no proof, or one from a rotated key) may not add an operation beyond the vendored v1 list either, so a read such as `search_files` is never reported as a mutation from it.
- Mirror the dashboard's ambiguous-flag rule, pinned by the byte-copied `contracts/connector-hook/identity-paths-v3.json` (replaces v2): a `flag` whose copies disagree is kept as JSON `null` under its `as` instead of being dropped, so ambiguous stays distinct from absent; ids are still dropped. A supplied subtree may carry `null` only for a flag name (for an id, or inside an array, it rejects the whole namespace); a marker the projector derives overrides a supplied boolean, and a supplied marker stays ambiguous. The contract shape is unchanged.
- Count Cowork usage once when a turn carries the previous turn's totals over. From Claude Code 2.1.288 a resumed session restores them (a queued follow-up can too), so `result.modelUsage` re-reported every earlier turn and the local collector overcounted, by about fourfold on a real session. Each session now keeps a baseline in the cursor and a carried turn is sent as the difference; fresh turns are sent whole as before. A cursor saved by 0.4.0 rebuilds its baselines without resending anything. Rows already sent are not corrected (#14, #15).
- README: set up Sabia for Claude Code cloud sessions (#13).

## 0.4.0

- **Sabia for Claude Desktop** (`desktop-extension/`, released as `sabia.mcpb`): a Desktop Extension that shares Cowork usage on any Claude plan with no terminal. Claude Desktop runs it on the host; on first start it opens Sabia's approval page once, then syncs at start-up and every ten minutes while Claude is open. Tools: `sabia_status`, `sabia_connect`, `sabia_sync_now`. Content sharing is an install-time toggle and still needs approval in Sabia. It shares state with `connect --local`, so a device never holds two keys. The release workflow attaches `sabia.mcpb` so Sabia can link to `releases/latest/download/sabia.mcpb`.

- Share Cowork on Pro and Max plans: `cowork/scripts/sabia.mjs connect --local` reads the desktop app's local Cowork session logs (`local-agent-mode-sessions/**/audit.jsonl`) and sends each turn's per-model token totals, call count, time and session id to the Cowork endpoint under the person's own key, then syncs every ten minutes through a macOS LaunchAgent. Totals come from each turn's `result.modelUsage`; the per-message `usage` is a streaming-start snapshot that under-reports output about thirtyfold and is never summed. `--content` asks for prompts, responses and tool inputs and results, sent only once an owner or administrator approves the grant. Needs dashboard-langfuse#147 for the per-turn request count.

- Report connector mutations: a `PostToolUse` hook (`scripts/sabia-connector-hook.mjs`) sends the identifiers from the reply of a successful Google Drive or GitHub connector create or update — file or pull request ids, names and links — under the tool-output grant only, to `/api/v1/telemetry/claude-code/hooks`. Claude Code exports connector arguments but never their results, so a Doc created through the Drive connector was unidentifiable. Reads, other connectors, error-shaped replies (including errors wrapped in content blocks) and Sabia's own tools send nothing. No spool; a few bounded retries, then silence. Moved from dashboard-langfuse#95.
- `contracts/connector-hook/v1.json` pins the hook's operation allowlist and identity projection against the dashboard's.

## 0.3.0

- A capture grant widened in Sabia no longer applies on its own. Sync applies a narrower grant and records a wider one as pending, announcing it at every session start until the person using the device runs `approve`. `status` shows what is waiting.
- License the plugin under MIT and prepare it for the Claude plugin directory: a new README covering what leaves the machine, a SETUP guide and a private vulnerability reporting route.
- Extract the Claude Code plugin and the Cowork OTel helper from `Sabia-Partners/dashboard-langfuse` into this repository with their history. The installed identifier stays `sabia-claude-code-otel`; native usage connections, device identity, capture grants, settings paths and app2 routing are unchanged by the move.
- Report completed work through Sabia's hosted artifact-reporting MCP server (`.mcp.json`, pre-registered public client `sabia-claude-code`, OAuth callback port 45711) with the shared `report-artifact` skill.
- Bind an accepted report to the native Claude Code session and tool call that made it through a bundled `PostToolUse` hook, over the separately authorized native usage credential. No prompt, transcript, tool input, raw session id or usage value is submitted.
- Pin the shared artifact report contract (`contracts/v2`, 2.1.0-beta.1, backend migration `20260916220422`; Claude Code bindings additionally need dashboard migration `20260921233000`).
