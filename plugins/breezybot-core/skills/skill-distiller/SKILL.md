---
name: Skill Distiller Playbook
description: Distill a verified multi-step workflow into a sanitized personal SKILL.md without PII, secrets, or hardcoded IDs.
version: 1.0.0
tags: [builtin, playbook]
---

# Skill Distiller Playbook
1. Verify the workflow solved a real task cleanly using multiple reproducible steps.
2. Parameterize inputs; strip all names, emails, secrets, and 15/18-char Salesforce IDs.
3. Stage `sf_save_skill` with `scopeTier="Person"`, `pushToGit=false`, and full instructions for human review.
