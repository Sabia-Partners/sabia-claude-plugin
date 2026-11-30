---
name: report-artifact
description: Use when planning or completing durable work in Claude Code with Sabia connected, or recovering a report with Sync Sabia.
---

# Report completed work

The agent that creates, materially updates, reviews, sends, publishes or delivers work owns its report. Apply this checkpoint even when the person only asks for the work. A creation and a later material edit produce two Outputs on one Artifact. Coalesce intermediate writes. Skip reads, failed writes, no-op saves, plans, unfinished local edits and Sabia's own tools.

**Immediately after success**, retain the Source, action, returned target, known producing account, allowed evidence from the mutation, and one stable `event_id` in this task. Preserve an actual provider event, revision, or producing tool-call reference. A subsequent read cannot establish the earlier action. When delegating, name the reporting owner and require the original request and receipt or blocker on handoff.

1. Use the connected Sabia route for the producing host. In Claude Code this is `source_application: claude_code`. The bundled tool is `mcp__plugin_sabia_sabia-artifacts__report_artifact_v3`. An authorized Claude account connector exposes the same tools under its own name. Keep one route for this occurrence.
2. Call `get_reporting_contract` with the actual Source slug, Artifact type, and action, including for an unlisted system. When provided, apply `report_as` to the report and `artifact_hint_system` to its fallback hint. A refusal stops the report. Check scope and allowed evidence before submitting.
3. Report once with `report_artifact_v3`. Retain the exact submitted request and returned receipt. A report shares action metadata, a short title if available, and references. Include a short description only when the current summary grant and both tool schemas allow it. Keep file contents, transcripts, credentials and full tool payloads out of the report.

**Sync Sabia or a lost response.** Look up the original `event_id` with `get_artifact_report`. Only after a confirmed missing receipt may you retry the identical request on the same route. An accepted report, an uncertain response, or another Sync never justifies repeating the producing action. Reconcile each successful occurrence to its receipt or an explicit blocker before finishing.

Use the [reporting details](reporting-details.md) for scope, optional summaries, session association, setup, or an interrupted report.
