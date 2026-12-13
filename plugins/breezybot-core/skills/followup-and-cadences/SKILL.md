---
name: Follow-Up & Cadences Playbook
description: Deterministic-first bounded follow-ups, WaitUntil watchdogs, and 7-part Salesforce Apex Cron recipes.
version: 1.0.0
tags: [builtin, playbook]
---

# Follow-Up & Cadences Playbook
1. Simple <=24h wakeups without a condition -> sf_schedule_timer_callback(delayMinutes=1..1440).
2. Conditional watchdogs ("check until ready", pending deploys/approvals/files) -> sf_manage_automation(scheduleKind="WaitUntil", triggerType="Timer"|"Condition", probePipeline+gateExpr, onProbeError="continue_waiting" if field/object may error transiently, maxCycles=..., expiresInDays=..., misfirePolicy="ExpireNotify").
3. Recurring cadences -> check sf_list_automations first, use 7-part Salesforce Apex Cron ("0 0 9 ? * THU", "0 0 9 1 * ?", "0 0 16 ? * 6L"), and omit intervalMinutes so Cron governs timing.
