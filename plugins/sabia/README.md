# Sabia for Claude Code

Record finished work in your team's Sabia workspace, see what your team shipped,
and have Sabia review a piece of work, all from Claude Code.

The plugin is two skills and one connection. It has no hooks, scripts or
packages, and it runs nothing on your machine.

| Piece | What it does |
| --- | --- |
| `.mcp.json` | Connects to Sabia's hosted MCP server at `https://app.sabia.work/api/mcp/artifacts`, over HTTPS with OAuth sign-in. |
| `skills/report-artifact` | Records finished work in Sabia when you ask. |
| `skills/review-work` | Checks the connection, lists recent work, runs a review you ask for and reopens its result. |

## What is sent, and where

`app.sabia.work`, run by Sabia Partners, is the only place the plugin connects
to. Nothing is sent until you sign in through `/mcp` and approve sharing for
your Organization.

| When | What is sent |
| --- | --- |
| Finished work is reported | The action, a short title, the type of work, its link or ID, and the ID of the event that produced it. A one-paragraph summary is added only if summaries are turned on for your Organization and connection. |
| You ask for a review of some text | That text, its title, its link if there is one, and your goal for the review. |
| You ask for a review of a file, or to save one | That file and its name. |
| You ask what shipped, or reopen a review | The question's filters, or the link to the work. |

Reports never include file contents, prompts, transcripts or credentials. Sabia
keeps reports, reviewed text and saved files in your Organization. The
[privacy notice](https://app.sabia.work/privacy/claude-code) says for how long.

**Reports after you sign in.** The two skills act when you ask. Sabia's server
also sends Claude its own short description of its tools, as every MCP server
can. That description asks Claude to report work it finishes, so Claude may
report without being asked once you are connected. To stop that, disconnect the
server in `/mcp` or end the connection in Sabia.

## Use it

Install with `/plugin marketplace add Sabia-Partners/sabia-claude-plugin`, then
`/plugin install sabia@sabia`. Run `/mcp` and sign in to
`plugin:sabia:sabia-artifacts`. You need a Sabia workspace.

Try:

- **Check Sabia**
- **What shipped this week?**
- **Review this PR description**, with a link to the pull request
- **Report that pull request to Sabia**

Support: [sabiapartners.ca/contact](https://sabiapartners.ca/contact). Source and
setup: [github.com/Sabia-Partners/sabia-claude-plugin](https://github.com/Sabia-Partners/sabia-claude-plugin).
Released under the MIT license.
