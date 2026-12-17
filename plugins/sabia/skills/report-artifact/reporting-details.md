# Reporting details

## Names and identity

Look up the provider's own names. For a new GitHub issue, use `github`, `issue` and `create`. For a push, use the remote commit SHA. A file delivered to the person has the source `host`.

Use the identity the finished work returned:

- GitHub: the URL of the issue or pull request. A review or comment uses that URL too, with its own action.
- Google Drive: the returned file ID or URL.
- Linear: the returned issue identifier or URL.

Send a `scope_ref` only when the finished work itself shows which account it belongs to. One available account doesn't prove that it was the one used.

## Systems Sabia doesn't list

Look up the system once by its own lowercase name, such as `acme_notes`. When the lookup is `available`, it can include two values to copy into the report:

- `report_as.source_system`, usually `other`, goes in `source_system`.
- `artifact_hint_system`, the system's display name, goes in `artifact_hint`.

With no link or ID to identify the work, send `artifact: null` and an `artifact_hint` holding only what the finished work returned. If the lookup refuses the system, stop. Don't report it under another system's name.

## Summaries

Add a summary only when the lookup shows `summary_reporting.state: enabled`. Write one plain paragraph of at most 500 characters on what was done. Otherwise leave the field out.

## Fixed values

Keep every `usage` value, `usage_reference` and `interaction_handle` null.

## When a response is lost

1. Call `get_artifact_report` with the same `event_id`.
2. If Sabia has the report, it is finished.
3. If Sabia doesn't have it, send the identical report once more with the same `event_id`.
4. If that fails, tell the person it couldn't be confirmed. Never repeat the finished work to get a report through.

If Sabia answers `update_pending`, it is being updated. Tell the person and try later with the same `event_id`.

## Connection

In Claude Code on a computer, the person signs in through `/mcp`, under `plugin:sabia:sabia-artifacts`. Sign-in is OAuth in their browser, where they choose the Organization and approve sharing. They can end the connection in Sabia at any time.
