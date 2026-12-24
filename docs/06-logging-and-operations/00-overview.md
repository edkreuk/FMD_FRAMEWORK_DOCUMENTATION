---
title: "Logging and operations overview"
description: "What FMD logs and which page to open when you prepare for production, a load fails or you need a quick operational query."
---

# Logging and operations

This section covers observing and operating FMD: the audit trail, the production checklist and the runbooks. Its pages:

1. **Overview** (this page): what is logged and which page to open when something looks wrong.
2. [Logging and auditing reference](./01-logging-and-auditing.md): the log tables and how to join them.
3. [Run FMD in production](./02-run-fmd-in-production.md): what to configure and what to alert on.
4. [Diagnose a failed load](./03-diagnose-a-failed-load.md): from an empty or stale Silver table to a named entity and reason.
5. [Operator cheat sheet](./04-operator-cheat-sheet.md): the queries and rules you reach for most.

## What is logged

Every pipeline, copy activity and notebook opens and closes an audit record in the `logging` schema of the configuration database. Pipelines and copy activities correlate on `PipelineRunGuid`. FMD does not read its own audit trail back, so alerting and retention are yours to add.

## Pick a starting point

| Situation | Start with |
| --- | --- |
| Preparing for a real load | [Run FMD in production](./02-run-fmd-in-production.md) |
| Silver is empty or stale | [Diagnose a failed load](./03-diagnose-a-failed-load.md) |
| A load looks wrong and you need a quick query | [Operator cheat sheet](./04-operator-cheat-sheet.md) |
| You need to join audit tables | [Logging and auditing reference](./01-logging-and-auditing.md) |
| You want quality and cleansing results | [Data Quality reporting](../08-data-quality-framework/04-reporting.md), [Cleansing reporting](../09-data-cleansing-framework/04-reporting.md) |
