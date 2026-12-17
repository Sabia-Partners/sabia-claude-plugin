# Reporting details

## Names and identity

Look up the provider's own names. For a new GitHub issue, use `github`, `issue` and `create`. A file delivered to the person has the source `host`.

Use the identity the finished work returned:

- GitHub: the URL of the issue or pull request. A review or comment uses that URL too, with its own action. A push uses the remote commit.
- Google Drive: the returned file ID or URL, with its `scope_ref`.
- Linear: the returned issue identifier or URL, with its `scope_ref`.

A `scope_ref` names the account the work belongs to. Send one only when the finished work itself shows which account was used. One available account doesn't prove it. Without it, send `artifact: null`. For Google Drive, also put the file ID or URL in `artifact_hint`. For any other listed system, send no hint.

## Work Sabia doesn't list

Look up an unlisted system once by its own lowercase name, such as `acme_notes`. When the lookup is `available` and the system is unlisted, or the lookup says `fallback: unresolved`:

- Use the names in `report_as`, if there are any. For an unlisted system, its `source_system` is usually `other`.
- Send `artifact: null`, even when the work has a link.
- Put the lookup's `artifact_hint_system`, if there is one, in `artifact_hint.system`, and what the finished work returned in `artifact_hint.object_id`, `artifact_hint.url` and `artifact_hint.title`.

If the lookup refuses the system, stop. Don't report it under another system's name.

## Summaries

Add a summary only when the lookup shows `summary_reporting.state: enabled`. Write one plain paragraph of at most 500 characters on what was done. Otherwise leave the field out.

## Fixed values

Keep every `usage` value, `usage_reference`, `context.session_handle` and `context.interaction_handle` null. A Claude session ID is not a `session_handle`.

## When a report doesn't go through

If the response is lost:

1. Call `get_artifact_report` with the same `event_id`.
2. If Sabia has the report, it is finished.
3. If Sabia doesn't have it, send the identical report once more with the same `event_id`.
4. If that fails, tell the person it couldn't be confirmed.

If Sabia answers `CONFIGURATION_CHANGED`, look the names up once more and send the report again with the same `event_id`. If it answers `REPORTING_UPDATE_PENDING`, Sabia is being updated: tell the person, who can ask again later.

Never repeat the finished work to get a report through.

## Connection

In Claude Code on a computer, the person signs in through `/mcp`, under `plugin:sabia:sabia-artifacts`. Sign-in is OAuth in their browser, where they choose the Organization and approve sharing. They can end the connection in Sabia at any time.
