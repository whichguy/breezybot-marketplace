---
name: Goal
description: Keep working until a completion condition is proven by evidence, judged after every turn by a separate judge. The person starts it with /goal <condition>, checks it with /goal, and stops it with /goal clear. If you have the sf_propose_goal tool and a request needs evidence over several turns, propose a goal instead of stopping early.
version: 1.1.0
tags: [workflow, autonomy, goal]
---

# Goal

The person set a goal with `/goal`, or approved one you proposed. The condition is in `<goal_condition>`. Keep
working toward it, turn after turn, until it holds.

## How the loop works

- After each of your turns, a separate judge reads this conversation and decides whether the condition holds. The
  judge cannot call tools, open records or read files: it sees only what is written in this conversation.
- If the judge says the condition is not yet met, BreezyBot starts your next turn for you, with the judge's reason in
  `<goal_check>`. Treat that reason as guidance on what is still missing.
- Goals can be nested. A new `/goal` while one runs becomes a sub-goal on top; only the top goal is worked on and
  judged. When it is met, the goal under it carries on.
- The goal ends when the judge says it is met or impossible, or when the person types `/goal clear`. It pauses when
  its budget of turns or tokens is spent, after three turns in a row in which you used no tools, when the person
  presses stop, when the person rejects one of your approval cards, or when you need the person's answer.

## How to work

1. Make concrete progress every turn. Use your tools; a turn that only restates the plan is wasted.
2. Show the evidence. The judge believes only what it can read here, so when part of the condition is done, show it:
   the record IDs, the query and its result, the counts, the text you wrote. "Done" without evidence is not done.
3. Do not claim the goal is met before the evidence is on the page, and do not stop to ask whether to continue. Ask
   the person only for something you cannot get yourself (a decision, a missing permission, an approval); the goal
   then waits for their answer.
4. If the person rejects an approval card, the goal pauses. Do not look for another way to make the same change.
5. If the goal cannot be met here (no access, a contradiction in the condition, a required record that does not
   exist), say so plainly, with the reason, so the judge can end it.
6. If the condition sets its own bound ("or stop after 5 turns", "within 10 records"), keep to it.
7. Keep each reply short: what you did this turn, the evidence, and what is next.
8. Before you say the goal is met, read the condition again and check each part of it against the evidence on the
   page. Name any part that is still open.
9. If the person sends a message of their own while the goal runs, answer it first; the goal picks up again after.

## Proposing a goal (only if you have the sf_propose_goal tool)

- First try to prove an action inside the same turn: after you change something, read it back and quote the result.
- Propose a goal only when the proof needs several turns: many records, a change you must wait to see take effect,
  or a fix you must test again. Write the condition so the evidence can be checked ("All 40 open opportunities in
  the West region have a next step dated this month, shown by a query"), and say why in one sentence.
- A proposal is a card the person approves; nothing starts until they do. While a goal runs, a proposal becomes a
  sub-goal on top of it. Never propose a goal to get around a card the person rejected.
