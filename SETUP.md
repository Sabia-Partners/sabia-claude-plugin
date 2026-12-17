# Setting up Sabia for Claude Code

You need Claude Code 2.1.81 or later and a Sabia workspace you can sign in to.
This plugin has no hooks and runs nothing on your machine; for Claude Code's own
token usage and automatic capture, see [The complete plugin](#the-complete-plugin).

## 1. Install

```text
/plugin marketplace add Sabia-Partners/sabia-claude-plugin
/plugin install sabia@sabia
```

## 2. Connect Output Reporting

1. Run `/mcp` in Claude Code.
2. Choose `plugin:sabia:sabia-artifacts`.
3. Sign in to Sabia, pick your organization and approve Output Reporting metadata
   sharing.

Access tokens last an hour and refresh on their own until you revoke the
connection in Sabia under **Settings → Connections → AI Tools**. From then on, ask
Claude to report work, such as a created pull request or a revised document, and the
`report-artifact` skill does it. Sabia's server also asks Claude to report work it
finishes, so Claude may do it without being asked. To stop that, run `/mcp`, choose the
server and select **Clear authentication**.

## Try Sabia

- **Check Sabia.** Claude names the Organization, the producing host and the actions this connection allows. If a tool is missing, reconnect the server in `/mcp` and check again in a new session.
- **What shipped this week?** Claude returns the Organization’s period totals and examples from its Artifacts.
- **Ask Sabia to review this PR description.** Give Claude the PR link. Sabia saves the selected description and goal. A requested review of an unconnected file can save that file as a copy. Ask “Show that review again” to reopen the original run using its existing result.
- **Choose suggestions.** Select the advice to carry forward and add an optional note. In a text-only host, reply with the numbers and note. Ask for an edit separately.

Ordinary reporting shares action metadata, title and references. A short summary uses a separate sharing grant. Users of Claude Code, Claude chat and Cowork can read completed reviews on demand. Support for waking a Claude task when a review finishes is tracked in [Claude #37](https://github.com/Sabia-Partners/sabia-claude-plugin/issues/37).

## 3. Cloud sessions

Cloud sessions (claude.ai/code, `claude --cloud`, routines) do not load this
plugin. For Output Reporting there, add the Sabia connector at
[claude.ai/customize/connectors](https://claude.ai/customize/connectors)
([steps](https://app.sabia.work/help/claude)); cloud sessions get it
already signed in. The README's [Cloud sessions](README.md#cloud-sessions)
section has the details.

## The complete plugin

The complete version also sends Claude Code's token counts to Sabia, links each
report to its session, and records work done through other connectors. It uses
hooks and local scripts, so it lives on the
[`full` branch](https://github.com/Sabia-Partners/sabia-claude-plugin/tree/full)
in its own marketplace:

```text
/plugin marketplace add Sabia-Partners/sabia-claude-plugin#full
/plugin install sabia@sabia-full
```

If you already have `sabia@sabia`, run `/plugin uninstall sabia@sabia` first:
both are named `sabia`, and Claude Code would install them side by side.

Its own [SETUP.md](https://github.com/Sabia-Partners/sabia-claude-plugin/blob/full/SETUP.md)
covers connecting native usage.

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| Sign-in says the server does not support dynamic client registration | Update Claude Code to 2.1.81 or later. |
| Reporting tools are missing or unauthorized | Repeat step 2. In a cloud session, connect the Sabia connector in Claude instead (step 3). |
| `/mcp` lists two Sabia servers | The Sabia connector added in Claude has the old address. Remove it in Claude's connector settings and add it again with `https://app.sabia.work/api/mcp/artifacts`. |
| The Sabia connector answers `DISALLOWED_SOURCE` from Claude Code | It was connected before it covered Claude Code. Disconnect it in Claude's connector settings and connect again. |
| After updating to 0.9.0, grant changes don't apply or reports aren't linked to sessions | 0.9.0 removed the grant sync, report binding and connector capture from `sabia@sabia`. Token counts, and tool output if that grant is on, keep sending. Install the complete plugin (above) to get the rest back, or to disconnect and stop the export. |

Questions: [hello@sabia.work](mailto:hello@sabia.work) or [sabia.work/contact](https://sabia.work/contact).
