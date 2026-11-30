---
name: review-work
description: Check Sabia, find what shipped, run a requested review, reopen its result, or choose suggestions in Claude Code and Cowork.
---

## Check Sabia or find work

Use the [shared workflow reference](plugin-workflows.md) for “Check Sabia”, “What shipped this week?” and tool examples. Identify the actual host: `claude_code` in Claude Code, `cowork` in Cowork, `claude` in Claude chat. Use the actions returned for this connection. For missing expected fields such as `review_work.selected_text`, show the returned refresh guidance and recheck the installed tools.

## Review this PR description

Use Sabia when the person requests a Sabia review or is following up on one. Explain that Sabia saves the selected passage, title, available link and review goal in their Organization. Read only the named content. Pass the exact PR body as `review_work.selected_text` with `part: pr_description`, title, actual host, available source URL, and a known `copy_of` when appropriate. For a recorded Artifact use its Sabia link. If an explicitly requested file review requires an uploaded copy, explain which file Sabia will save before sending it. An inaccessible source leaves the review unstarted.

Use the requested level and goal. Name an Evaluation only when the person named one. Retain one `request_id` and the exact request before calling. If the result is lost, retry that request with the same ID. Show the verdict as soon as available. To reopen that review, call `get_work` with its returned work link and `run_id`; follow the server's check-back timing for a pending requested run. Unavailable results remain unavailable.

## Choose suggestions

Use one presentation for the visible optional suggestions. Keep the wording, benefit and available evidence for each option. Show required fixes separately. Use the existing panel when it can send choices to chat. Open a negotiated native form only after the person chooses to select suggestions, using `get_work` with the same work, `run_id` and `choose_suggestions: true`. In text-only sessions, number the visible suggestions and accept a reply such as “1 and 3, with this note”. Resolve numbers to the original run and each returned `criterion_id`. A newer run has its own choices.

The host’s submitted response communicates the selected items and optional note once. Draft choices remain private until submission. Skip, cancel, and empty input leave the verdict alone. Selection uses zero additional review units. Applying an edit requires the person’s instruction.
