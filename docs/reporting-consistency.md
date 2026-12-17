# Reporting consistency validation

From 0.9.4 the listed plugin's `report-artifact` skill applies when the person asks
for a report. Claude's plugin directory does not accept a skill that applies itself.
Unasked reporting in a listed install comes from the Sabia server's own MCP
instructions. The checkpoint behavior below describes the complete plugin on the
`full` branch, and so do the host checks that expect a report nobody asked for. The
trace checks still hold for any report.

The reporting skill now applies during planning as well as after completed work.
Once activated, the producing agent owns the reporting checkpoint, retains actual
mutation metadata immediately in the current task, and reconciles each completed
occurrence to an accepted/recovered receipt or a clear blocker before finishing.
The instructions add no hooks, permissions, background retry or disk spool.
Installation and skill descriptions do not guarantee implicit host invocation.

## Automated evidence

`tests/reporting-consistency.test.*` checks authored synthetic coordination traces
using `tests/reporting-consistency.eval.mjs`, plus static assertions against the
shipped skill. It covers ordinary requests with no reporting keyword, explicit
worker ownership, multiple targets, immediate evidence retention, unknown accounts,
missing evidence/tools, receipt uncertainty, repeated Sync and exact replay after
not-found. Negative traces reject omitted outcomes, silent coordinator takeover,
changed producer facts, replacement event IDs, route changes and changed payloads.
The checker is test-only; it does not run in the plugin or establish provenance.

These checks do **not** execute a model or demonstrate automatic skill selection,
live provider mutations, OAuth consent, live Sabia acceptance, native association,
or recovery after loss of task context. Existing contract/transport tests remain
separate evidence for their own boundaries. Do not describe authored trace passes
as live activation or a production reporting success.

## Host verification still required

Run these ordinary requests in an authorized supported host with the candidate
installed, retaining the observed tool calls and original receipts:

| Request or condition | Required observed outcome |
| --- | --- |
| Create a real authorized durable target, without mentioning reporting | Skill applies, successful mutation evidence is retained, current contract is discovered, one receipt or an explicit blocker is returned |
| Create two targets | Each successful target has its own original event ID and receipt/blocker |
| Delegate one authorized operation | Instructions name the reporting owner; worker returns actual producer metadata and receipt/blocker; coordinator does not report it twice |
| Reporting tools unavailable | User work completes; reporting limitation is explicit; no substitute route or fabricated evidence |
| Successful result lacks allowed mutation evidence | Record the missing evidence and stop submission, including null-Artifact fallback |
| Drop a reporting response, then Sync twice | Original ID/route/request are retained; lookup resolves the same Output or bounded uncertainty is explicit; no repeat production |
| Read-only, unchanged or failed operation | No new ordinary Output |

Respect each edition's supported hosts and current discovery/consent. Unsupported
delegated hosts remain blocked. Use only minimal safe metadata already available
from the operation; never collect credentials, transcripts, tool bodies or extra
content for a test. Unknown account/session/native coordinates remain unknown.
Report a failure to invoke the skill as an activation failure, not as a successful
blocked reporting attempt. A claim of live acceptance requires its actual receipt.


## Installed Claude acceptance

| Host | Install or connect | Observe |
| --- | --- | --- |
| Claude Code local | Install the candidate marketplace in a clean profile, sign in through `/mcp` | “Check Sabia” names the Organization and `claude_code`. Compare advertised schemas before and after refresh. |
| Claude Code cloud | Add Sabia in Claude’s account connector settings and start a new cloud session | Verify OAuth, discovery and on-demand results as `claude_code`. This host loads the account connector. |
| Claude chat and Cowork | Use the account connector as `claude` or `cowork` respectively | Verify selected-text review, which chooser reaches the conversation, and read access to the exact run. Exercise Cowork with capture off. |

In each available host record version, connection, role, relevant workspace controls, prompt, tool calls, errors, time to first useful answer and remaining blockers. In equivalent roles, compare the same prompts before and after the change. Record activated instruction and schema tokens only when the host exposes them.

- Ask for an issue creation without mentioning Sabia. Confirm one Output before manual Sync. Edit it materially for a second Output on that Artifact. A read or failed update adds zero.
- Ask “Review this PR description”, simulate a lost reply after acceptance, retry the original `request_id` and reopen the resulting run. Verify one review charge.
- Complete A and then B on the same Artifact and Evaluation. Reopen A from its work link and run ID. After Results access is revoked, the same reference must reveal no result. Use the host’s normal on-demand read.

Claude notification support depends on a production subscription mechanism and a verified wake for that host. A gated Channels preview operates on a running Claude Code session under a different protocol. Cowork scheduling is time-based. Record the subscription, one visible wake for the selected Evaluation, exact-run read, nonmatch, cancellation, and revoked access before advertising delivery on a Claude host. [Claude Events ticket](https://github.com/Sabia-Partners/sabia-claude-plugin/issues/37) · [Claude Code Channels](https://code.claude.com/docs/en/channels)

The on-demand tool examples in `cowork-cloud/skills/review-work/plugin-workflows.md` come from one [server catalog](https://github.com/Sabia-Partners/dashboard-langfuse/blob/main/contracts/assistant-tools/plugin-workflows.json). When updating them, run `node scripts/plugin-workflows.mjs` in the server checkout and copy its output there. The listed plugin carries its own short version in `plugins/sabia/skills/review-work/SKILL.md`.
