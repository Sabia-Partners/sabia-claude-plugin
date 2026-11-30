# Sabia work tools

## Check Sabia

- `get_reporting_context` — Use the producing host. Show the Organization, available actions, and the refresh step if a tool or field is missing.

## What shipped this week?

- `list_work` — Set `period` to `this_week`. Sabia resolves the calendar week in the Organization’s reporting timezone. Give the period totals and link a few representative Artifacts.

## Review this PR description

- `review_work` — Explain that Sabia saves the selection for review. Send the exact description as selected_text with part pr_description and a fresh request_id. Reuse the same request and ID after a lost response.
- `get_work` — Reopen the returned work and run_id to read that verdict and its suggestions. An edit needs the person’s instruction.

## After creating or materially editing work

- `get_reporting_contract` — Retain the event ID and successful action evidence. Look up the actual Source slug, Artifact type and action. Follow the returned mapping and permissions.
- `report_artifact_v3` — Send the authorized metadata once and keep the receipt. Share a summary only under its separate grant.

## Recover an interrupted work report

- `get_artifact_report` — Look up the original event ID. If the receipt is absent, retry the original report with the same ID and payload.
