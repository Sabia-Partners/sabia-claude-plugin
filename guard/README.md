# Sabia guard

**Not available now.** Stop is off in Sabia, so the guard has nothing to act on and
the marketplace does not list it. The code stays here so both can be turned back on.

Stops a Claude Code agent when your team stops it in Sabia.

Before each tool call, the guard asks Sabia whether an owner or admin stopped
this agent. If so, it refuses the call, tells Claude why, and ends the turn.
In Sabia, Stop says exactly this: **Sabia refuses its work. Agents running the
Sabia guard stop at their next tool call.**

It is a separate plugin because it is a hook that runs on your machine. The
[Sabia plugin](../plugins/sabia/README.md) ships no hooks, and you can use
either without the other.

## Set it up

Use it where Claude Code runs as an agent: in CI, on a server, or on a schedule.

1. In Sabia, an owner or admin adds the agent as a custom app under
   **Settings → Advanced → Custom Apps**, names its owner, and creates a key.
   With an owner it is listed under **Agents**, where Stop is.
2. Where the agent runs, set `SABIA_AGENT_KEY` to that key, from your secret store.
3. Install the guard there:

   ```text
   claude plugin marketplace add Sabia-Partners/sabia-claude-plugin
   claude plugin install sabia-guard@sabia
   ```

Without `SABIA_AGENT_KEY` the guard does nothing, so a person's own sessions on
the same machine are never stopped.

It needs a POSIX shell and `curl`, which macOS and most Linux images have. On
Windows, Claude Code runs it with Git Bash.

## What it does

| When | The tool call |
| --- | --- |
| The agent is running | Goes ahead. |
| The team stopped it | Is refused, with the reason they gave. The turn ends. |
| Sabia does not recognize the key, for example because it was revoked | Is refused. |
| Sabia cannot be reached | Goes ahead with a warning, unless the last answer was that the agent is stopped. Set `SABIA_GUARD_STRICT=1` to refuse instead. |

A run stopped this way exits normally. With `claude -p --output-format json`, its
result has `"terminal_reason": "hook_stopped"`, so a scheduled job can tell.
After Resume in Sabia, the next run works again with the same key.

## What it sends

One request per tool call to `https://app.sabia.work`, with the agent's key. It
sends nothing about the call: not the tool, its input, the session or your
files. On your machine it keeps one small file with the reason for the last stop,
in the plugin's data folder, and removes it on Resume.

## What it does not do

It is a stop button, not a sandbox.

- A tool call that is already running finishes. The stop takes effect at the next one.
- A model reply that uses no tool is not stopped.
- Someone who controls the machine can remove the plugin or unset the key. To
  keep it on, enable it in your
  [managed settings](https://code.claude.com/docs/en/managed-settings), and use your
  own permissions and network rules to limit what the agent can reach.

Sabia refuses a stopped agent's work either way, and says so when it is still running.
