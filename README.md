# breezybot-marketplace

BreezyBot's default skills, packaged as a Claude plugin marketplace. BreezyBot (the Salesforce AI workspace in the
`breezybot` repository) seeds this repository as its first default skill marketplace and syncs it into each org. This
repository, not Apex code, is where BreezyBot's built-in skills (and, later, its built-in bots) are written.

```
.claude-plugin/marketplace.json                       # marketplace: breezybot-marketplace
plugins/breezybot-core/.claude-plugin/plugin.json
plugins/breezybot-core/skills/goal/SKILL.md           # /goal: keep working until a judge says the condition is met
plugins/breezybot-core/skills/goal/references/evaluator.md   # the judge's instructions
tools/check-marketplace.mjs                           # checks the layout against BreezyBot's sync rules
```

## Skills

| Skill | What it does |
|---|---|
| `goal` | `/goal <condition>` sets a completion condition; BreezyBot keeps working turn after turn until a separate judge says it holds. `/goal` shows the status, `/goal clear` stops it. Modelled on Claude Code's `/goal`. |

## How a change reaches an org

1. Edit a skill here, bump `version` in its `SKILL.md`, and run `node tools/check-marketplace.mjs`.
2. Push to `main`.
3. Each org syncs this repository every hour, or at once when someone with the sync permission runs a sync (the
   Skills panel, the `sf_skill_marketplace` chat tool, or `POST /services/apexrest/BreezyBot/admin/v1/skill-repos/breezybot-marketplace/sync`).
4. A new skill arrives switched off. Someone with BreezyBot Admin, or the approve-and-enable permission, turns it on
   for the org. An update to a skill that is already on is applied at once (or staged for review if the org set the
   marketplace to stage updates).

## Rules a skill must follow

BreezyBot reads skills with a simple parser, so:

- the folder name is the slug: lower case letters, digits, `-` and `_`;
- frontmatter values are single-line `key: value` pairs (no `>` or `|` blocks); `name` and `description` are required;
- companion files go under `references/`, `prompts/` or `rules/` and end `.md`, `.txt` or `.json` (five at most);
- no `scripts/` folder and no `.sh`, `.py` or other executables inside a skill (BreezyBot would treat it as host-only
  and keep it off);
- at most 40 skills in the whole repository.

`tools/check-marketplace.mjs` enforces each of these, and the GitHub workflow runs it on every push.

## Using it outside BreezyBot

It is a standard Claude plugin marketplace: `/plugin marketplace add whichguy/breezybot-marketplace` in Claude Code.
The `goal` skill there is only instructions; the turn-by-turn loop is BreezyBot's runtime (Claude Code has its own
built-in `/goal`).
