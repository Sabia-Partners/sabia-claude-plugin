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

When Claude Code or another capable host will collect choices in chat, send `suggestion_presentation: "native"` only when the installed tool advertises that input. Use it on the first request, polls, reopens and browses with `review_work`, `review_several`, `get_work`, `list_work`, `find_work`, `review_results` and `list_evaluations`. This reserves the chooser for chat. Keep status and history reads passive. In panel-only Claude chat or Cowork, omit the input and use the panel.

Show the verdict first. When a foreground review finishes with visible suggestions, including after a requested poll, offer them in the same interaction. Do the same when the person reopens that run to choose suggestions. For a result marked `suggestion_presentation: native`, use the native chooser even when a panel is available. If an older tool returns an unmarked card with a working panel chooser, use that chooser alone.

For in-chat choices, if the installed `get_work` advertises `choose_suggestions`, call it once with the returned work link, `run_id` and `choose_suggestions: true`. Stop on access refusal or unavailable choices. When `suggestion_choice.status` is `numbered`, or an older tool lacks `choose_suggestions` and this exact completed run already returned visible advice, use one host-native question if it supports multiple unchecked choices, an optional note and Skip. Otherwise number the visible suggestions in order. Keep each suggestion’s wording, benefit and available evidence. Resolve a reply such as “1 and 3, with this note” to the original run and each returned `criterion_id`. Keep required fixes separate.

Submission sends the chosen items and optional note once. Skip, cancel and empty selections leave the review alone. Choosing costs zero review units. Edit work or mark a finding only on the person’s separate instruction.
