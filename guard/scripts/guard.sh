#!/bin/sh
# Sabia guard. Before each tool call, asks Sabia whether your team stopped this
# agent, and refuses the call if so. It sends the agent's key and nothing else:
# not the tool, its input or the session.
LC_ALL=C
export LC_ALL

# Claude Code writes the tool call to stdin. Read it so the write never fails, and keep none of it.
cat >/dev/null

key=${SABIA_AGENT_KEY:-}
# Without a key this is a person's own session, not an agent Sabia knows.
[ -n "$key" ] || exit 0

# Each argument is text already escaped for a JSON string.
refuse() {
  printf '{"continue":false,"stopReason":"%s","hookSpecificOutput":{"hookEventName":"PreToolUse","permissionDecision":"deny","permissionDecisionReason":"%s"}}\n' "$1" "$1"
  exit 0
}
refuse_stopped() {
  refuse "Your team stopped this agent in Sabia. Reason: \\\"$1\\\". Do not continue this work another way. An owner or admin can resume the agent in Sabia."
}
unknown_key="Sabia does not recognize this agent's key, so the Sabia guard refused the tool call. Set SABIA_AGENT_KEY to a live key for this agent."

case $key in
  *[!A-Za-z0-9_-]*) refuse "$unknown_key" ;;
  sbia_app_*) ;;
  *) refuse "$unknown_key" ;;
esac

url=${SABIA_URL:-https://app.sabia.work}
case $url in
  *[!A-Za-z0-9.:/_-]*) refuse "SABIA_URL is not a web address, so the Sabia guard refused the tool call." ;;
  https://* | http://localhost | http://localhost:* | http://127.0.0.1 | http://127.0.0.1:*) ;;
  *) refuse "SABIA_URL must start with https://, so the Sabia guard refused the tool call." ;;
esac

# The last stop Sabia told us about, for when it cannot be reached. The key's first 21 characters are not secret.
memory=
if [ -n "${CLAUDE_PLUGIN_DATA:-}" ]; then
  memory=$CLAUDE_PLUGIN_DATA/stopped-$(printf '%.21s' "$key")
fi

# The key goes in on stdin, so it never shows in the process list. Redirects are not followed.
answer=$(printf 'header = "Authorization: Bearer %s"\n' "$key" |
  curl --silent --config - --connect-timeout 3 --max-time 6 --write-out '\n%{http_code}' \
    "${url%/}/api/v1/applications/context" 2>/dev/null)
status=$(printf '%s\n' "$answer" | tail -n 1)

case $status:$answer in
  200:*'"stopped":true'*)
    reason=$(printf '%s\n' "$answer" | sed -nE 's/.*"stopReason":"(([^"\\]|\\.)*)".*/\1/p')
    if [ -n "$memory" ]; then
      { mkdir -p "$CLAUDE_PLUGIN_DATA" && printf '%s\n' "$reason" >"$memory"; } 2>/dev/null
    fi
    refuse_stopped "$reason"
    ;;
  200:*'"applicationId":'*)
    [ -z "$memory" ] || rm -f "$memory"
    exit 0
    ;;
  401:*) refuse "$unknown_key" ;;
esac

# Sabia gave no answer. An agent it already stopped stays stopped.
if [ -n "$memory" ] && [ -f "$memory" ]; then
  refuse_stopped "$(cat "$memory")"
fi
if [ "${SABIA_GUARD_STRICT:-}" = 1 ]; then
  refuse "Sabia could not be reached, and SABIA_GUARD_STRICT is on, so the Sabia guard refused the tool call."
fi
printf '{"systemMessage":"The Sabia guard could not reach Sabia, so it let this tool call run without checking."}\n'
