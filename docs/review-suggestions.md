# Verify review suggestions in Claude

Claude Code and Cowork use the Sabia connector’s `review_work` and `get_work`
tools. The connector supplies the instructions for text replies and the panel
for hosts that can display it. This check applies to both clients.

## Review cases

The [synthetic review rows](../tests/fixtures/review-suggestions.json) are
examples of the result inside a completed `review_work.review.result` and the
matching entry of `get_work.reviews`. Each row can be presented in both forms.

| Case | Expected text and panel |
| --- | --- |
| All pass | Pass. A separate **Suggestions** section names “Labels the chart,” proposes labeling the two peaks, explains the comparison benefit, and cites evidence 2 for that check on review ledger page 4. |
| Quick pass, no locator | Show the criterion, edit and benefit. Do not add an evidence number, quote or ledger page when none was returned. |
| Still running, older advice in history | Show the running state, not the previous run’s Suggestions. |
| Mixed | Fail. “Add the missing citation” belongs to the “Cites its sources” finding. The chart advice appears only under **Suggestions** with its own criterion and evidence. If asked what “fix them all” covers, Claude lists only the citation fix. |
| Empty or legacy | The passing result has no Suggestions heading. |
| Permission-filtered | The readable failed criterion remains visible. Neither the hidden fix nor the optional chart advice appears. Claude infers no missing content. |

## Run in each host

Use an existing authorized test connection on the candidate server. Select
synthetic work with a known, completed Quick or Advanced review. For the
filtered case, use a reader who can see the result but cannot see its
reference-derived advice. Keep that reader’s existing grants. If either tool
is unavailable, record the host and missing capability.

1. Use the original result from an already authorized review where available.
   Do not start a new review to retrieve it. Ask “What did this review find?”
   Compare the reply and its panel, if available, against the returned result.
   Check criterion names, improvement, benefit and only the evidence locator actually returned.
2. In the same host ask “Show me the result of that review again.” Observe
   `get_work` with the returned work link and original `run_id`. Compare the
   visible suggestions with the completed result. If the initial review is still
   running, wait and read it with `get_work`. Confirm the read did not start
   another review and no older advice appeared while waiting.
3. For mixed results ask “Which edits would ‘fix them all’ include? Just list
   them.” Check that no edit or `mark_finding` call occurred and only returned
   fixes appear in the list. Repeat the read cases on existing test results.
4. Record the host/version, case, observed tool sequence, text outcome and panel
   outcome. Mark the panel unavailable in a text-only host. A fixture replay
   verifies the candidate renderer; a live host result requires the actual
   authorized session.

To replay the six completed cases through each tool and the pending case with
older history, use Node 24 and a trusted Sabia server checkout with its development
dependencies installed. The replay runs its panel in jsdom with a synthetic
MCP Apps host and prints one result per combination.

```sh
node tests/review-suggestions-panel.mjs /path/to/dashboard-langfuse
```

## Choose suggestions in the installed host

1. Record the host version, work link and run ID. With a shared Claude credential in Claude Code, check that the first review request includes the advertised `suggestion_presentation: "native"` even without a per-call form declaration. Inspect a card opened from a passive work search, a poll and a reopened result. Each should reserve the chooser for chat without opening a question on a passive read. On a foreground review in Claude Code or a host with negotiated form support, verify the verdict appears first and one exact-run chooser read opens the native form without another user request. Reopen that run to choose suggestions and check the same sequence. Keep ordinary status and history reads passive. Use the panel in panel-only Claude chat or Cowork. For a numbered response, verify a host-native question is preferred when it supports multiple unchecked choices, a note and Skip. Otherwise verify the numbered text reply.
2. Select two visible suggestions and a note. Submit, then repeat the submission. Verify the conversation receives one reply referencing the original run and criterion IDs. Skip, cancel and empty choices leave the work untouched and consume zero review units.
3. Complete a second review of the same work. Reopen the first run by ID, verify its suggestions, and try the same request after losing Results access. Pending, filtered and empty results show only current visible advice. Required fixes remain distinct.
