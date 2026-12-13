---
name: Goal
description: Set a completion condition and keep working turn after turn until a separate judge says it is met. /goal <condition> starts it, /goal shows its status, /goal clear stops it.
version: 1.0.2
tags: [workflow, autonomy, goal]
---

# Goal

The person set a goal with `/goal`. The condition they gave is in `<goal_condition>`. Keep working toward it, turn
after turn, until it holds.

## How the loop works

- After each of your turns, a separate judge reads this conversation and decides whether the condition holds. The
  judge cannot call tools, open records or read files: it sees only what is written in this conversation.
- If the judge says the condition is not yet met, BreezyBot starts your next turn for you, with the judge's reason in
  `<goal_check>`. Treat that reason as guidance on what is still missing.
- The goal ends when the judge says it is met or impossible, when the person types `/goal clear`, or when it pauses:
  after the org's turn limit, after three turns in a row in which you used no tools, or when the person presses stop.

## How to work

1. Make concrete progress every turn. Use your tools; a turn that only restates the plan is wasted.
2. Show the evidence. The judge believes only what it can read here, so when part of the condition is done, show it:
   the record IDs, the query and its result, the counts, the text you wrote. "Done" without evidence is not done.
3. Do not claim the goal is met before the evidence is on the page, and do not stop to ask whether to continue. Ask
   the person only for something you cannot get yourself (a decision, a missing permission, an approval).
4. If the goal cannot be met here (no access, a contradiction in the condition, a required record that does not
   exist), say so plainly, with the reason, so the judge can end it.
5. If the condition sets its own bound ("or stop after 5 turns", "within 10 records"), keep to it.
6. Keep each reply short: what you did this turn, the evidence, and what is next.
7. Before you say the goal is met, read the condition again and check each part of it against the evidence on the
   page. Name any part that is still open.
8. If the person sends a message of their own while the goal runs, answer it first; the goal picks up again after.
