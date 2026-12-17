# Sabia for Claude Code

Record finished work in your team's Sabia workspace, see what your team shipped,
and have Sabia review a piece of work, all from Claude Code.

The plugin is two skills and one connection. It has no hooks, scripts or
packages, and it runs no code on your machine.

| Piece | What it does |
| --- | --- |
| `.mcp.json` | Connects to Sabia's hosted MCP server at `https://app.sabia.work/api/mcp/artifacts`, over HTTPS with OAuth sign-in. |
| `skills/report-artifact` | Records finished work in Sabia when you ask. |
| `skills/review-work` | Checks the connection, lists recent work, runs a review you ask for and reopens its result. |

## What is sent, and where

`app.sabia.work`, run by Sabia Partners, is the only place the plugin connects
to. None of your work is sent until you sign in through `/mcp` and approve
sharing for your Organization.

| When | What is sent |
| --- | --- |
| Finished work is reported | The action, a short title, the type of work and the system it lives in, its link or ID (for a file delivered to you, its path and workspace name), the account it belongs to, the time, the app that did it, and the ID of the event that produced it. A one-paragraph summary is added only if summaries are turned on for your Organization and connection. |
| Sabia reviews some text | That text, its title, its link if there is one, and the goal. Claude can add what you told it about the work: the request it answers, its purpose and audience, a reference to check against, what to leave out and extra checks. |
| Sabia reviews or saves a file | The whole file and its name, and a description of it if there is one. This can be a reply Claude wrote for you. |
| Sabia reviews work already recorded there | The link to the work. Sabia reads the work itself, through the Sabia connection of the person set as that work's data source access. |
| You respond to a finding, or save or change a review | Your response and reason, or the wording and settings of the review. |
| You ask what shipped, or reopen a review | The question's filters, or the link to the work. |

Depending on your Organization's settings, a report can also lead Sabia to read
that work through your connected account and run an AI review of it.

Sabia keeps reports, reviewed text and saved files in your Organization. For an
AI review, Sabia sends the reviewed content to the AI model providers on its
[subprocessors](https://app.sabia.work/subprocessors) page. The
[privacy notice](https://app.sabia.work/privacy/claude-code) covers what is kept
and for how long.

The skill tells Claude to leave file contents, prompts, transcripts and
credentials out of reports. Titles and links can still be sensitive, so check
them as you would a commit message.

## What can happen without asking

The plugin's two skills act when you ask. Like any MCP server, Sabia's also
sends Claude its own instructions once you are connected. They ask Claude to
report work it finishes, and to offer a review of it. So after you sign in,
Claude may report finished work without being asked. It runs a review without
asking only if you set your own review setting to **Always run**, which only
owners and admins can do.

To stop this, run `/mcp`, choose `plugin:sabia:sabia-artifacts` and select
**Clear authentication**, or end the connection in Sabia under **Settings →
Connections → AI Tools**.

## Use it

Install with `/plugin marketplace add Sabia-Partners/sabia-claude-plugin`, then
`/plugin install sabia@sabia`. Run `/mcp` and sign in to
`plugin:sabia:sabia-artifacts`. You need a Sabia workspace.

Try:

- **Check Sabia**
- **What shipped this week?**
- **Ask Sabia to review this PR description**, with a link to the pull request
- **Report that pull request to Sabia**

Support: [sabia.work/contact](https://sabia.work/contact). Source and
setup: [github.com/Sabia-Partners/sabia-claude-plugin](https://github.com/Sabia-Partners/sabia-claude-plugin).
Released under the MIT license.
