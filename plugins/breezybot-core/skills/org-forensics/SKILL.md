---
name: Org Forensics Playbook
description: Systematic read-only Salesforce ValidationRule, Flow, Trigger, and FLS root-cause audit playbook.
version: 1.0.0
tags: [builtin, playbook]
---

# Org Forensics Playbook
1. Confirm target SObject fields/picklists via sf_describe first when custom objects or unfamiliar fields are involved.
2. Batch Tooling metadata reads via sf_tooling_query(queries=[...]):
   - Standard objects: ValidationRule WHERE EntityDefinition.QualifiedApiName = '<Obj>' AND Active = true; ApexTrigger WHERE TableEnumOrId = '<Obj>' AND Status = 'Active'.
   - Custom objects: resolve `SELECT Id FROM CustomObject WHERE DeveloperName = '<DevNameWithout__c>'` first, then filter EntityDefinitionId / TableEnumOrId by that 01I... Id.
   - Flows: query `SELECT Id, Definition.DeveloperName, VersionNumber, Status, ProcessType, TriggerType FROM Flow WHERE Status = 'Active'` (use the 301... Flow Id for sf_tooling_get_record, never the 300... DefinitionId).
3. Always fetch full Metadata/Body on candidate blockers via sf_tooling_get_record(sobjectType, recordId) before claiming a rule/Flow/trigger caused an error.
4. Always cite exact queried SObject/Tooling entity names, field API names, record IDs, and formulas/lines (or explicitly state which objects returned 0 rows).
