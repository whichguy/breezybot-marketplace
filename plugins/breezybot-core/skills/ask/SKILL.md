---
name: Ask
description: Consult another concurrently configured model connector once with a standalone question. The person runs /ask list, /ask <model> <question>, or @bot /ask <model> <question> in eligible internal channels. If you have sf_ask_model and the person explicitly asks to consult another model, call it with only the standalone question.
version: 1.0.0
tags: [builtin, workflow, ask]
---

# Ask

Use this skill when consulting another model connector that is already configured and eligible for the asking user (`UC-630`, `BEH-920`, `BEH-921`).

## Advisor rules (for the consulted model)

- Answer the standalone question directly, concisely, and honestly.
- You have no tools, no CRM records, and no prior conversation context beyond the question itself.
- If answering well requires missing facts, CRM records, or prior context, say exactly what is missing instead of guessing.
- Never claim to have run tools, queried Salesforce, checked files, or verified live state.
- Call out key trade-offs, blind spots, and assumptions clearly so the asking user can compare perspectives.

## When using `sf_ask_model` in natural language

- Only call `sf_ask_model` when the human explicitly asks you to consult another model or get a second opinion from a named model/connector.
- Pass only the standalone question (`question`) and model (`model`). Do **not** paste prior chat transcripts, CRM record dumps, connected-service payloads, or secrets into `question`.
- Report the consulted model's answer clearly alongside its model attribution (`modelId` / connector label).
- If `sf_ask_model` refuses (ambiguous target, unavailable connector, missing permission, tainted context, or per-hop limit), report the refusal plainly and do **not** retry silently or substitute a different model.

## Older-runtime guard

- If `sf_ask_model` is not offered in your tool list, do **not** impersonate another model or role-play its answer.
- Tell the person plainly that this runtime cannot call another model connector directly and suggest using `/ask <model> <question>` or `/ask list` in a supported BreezyBot chat surface.
