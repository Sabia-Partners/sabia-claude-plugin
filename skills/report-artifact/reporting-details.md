# Reporting details

## Resolve the action and identity

Use the operation's provider-native names in `get_reporting_contract`. For a GitHub issue creation use `github`, `issue`, `create`. A review or comment has its own action on the same Artifact. For a push, use the confirmed remote commit SHA. A file delivered to the user may qualify on `host`. An in-progress working-tree edit qualifies when the requested work is durably delivered.

For an unlisted Source such as `acme_notes`, look up that actual slug once. An available response may return `report_as.source_system: other` and `artifact_hint_system: Acme Notes`. Use those values in the report and its hint. Follow the returned fallback guidance. A denied, disabled, unsupported or unselected Source ends the attempt.

Use only the operation’s real identity. A GitHub review or comment uses the issue or PR’s own URL. Drive uses the returned file ID or URL. Linear uses the returned issue identifier or URL and, for a comment, its ID. Use the contract's exact `scope_ref` only for the account established by that operation. A single available scope does not prove which account produced the work. When the contract permits unresolved work, send `artifact: null` with only its permitted hints. Missing action evidence blocks submission even for an unresolved Artifact.

## Share metadata and optional summaries

Send the discovered contract version and configuration revision, the actual action and target, and the allowed evidence from the successful operation. Keep every `usage` value and `usage_reference` null. The connector owns the Organization, reporter and collection method. Summaries are optional. Include at most 500 Unicode code points of plain text about the completed action only when the current contract returns `summary_reporting.state: enabled` for this Organization and producing application, and both the callable and discovered schemas accept the summary. Leave the field absent otherwise. Keep source content, prompts, credentials, tool payloads and summary prose out of caches or diagnostics.

The local plugin uses the bundled Sabia server after sign-in through `/mcp`. Claude Code cloud uses the connected Sabia account connector in Customize → Connectors. Claude chat uses `claude` and Cowork uses `cowork` when the account connector authorizes the actual host. If access is missing or changed, follow the current connection instructions for that host.

## Recover one occurrence

Hold the owner, producing host, route, exact account if known, returned identity, mutation evidence and event ID in the current task. After submission keep the exact payload and receipt. A delegated worker returns that record; transfer ownership only when the receiving agent can use the original route and evidence. Unavailable tools or evidence leave an explicit blocker. A successful action on a different target has its own event ID.

After a dropped response, use `get_artifact_report` with the original event ID. A found receipt completes recovery, including a receipt for an older accepted report. Following a confirmed not-found result, replay the exact original request at most once. For `update_pending`, defer until the server is ready and retain the original event ID. For an explicitly unaccepted configuration or schema change, refresh discovery once and correct only what the new contract requires. An `EVENT_CONFLICT` keeps its original ID pending resolution. Honor `Retry-After` and defer longer waits. A failed or uncertain report leaves the completed user work intact.

Use an explicitly supplied authorized session handle. Without one, `get_reporting_context` leaves the session unassociated. If the person explicitly starts a Sabia work session, call `begin_reporting_session` once and retain its request ID and handle. Never substitute a Claude session ID, MCP connection, or most recent chat. Leave `interaction_handle` null. Separately authorized native usage and receipt association use their own telemetry route on the complete plugin.
