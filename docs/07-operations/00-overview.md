---
title: "Operations overview"
description: "Run FMD in production, diagnose failed loads and use the operator cheat sheet."
---

# Operations

This section covers operating FMD: the production checklist, failure diagnosis and the queries used during an incident. Its pages:

1. **Overview** (this page): choose the right operational runbook.
2. [Run FMD in production](./02-run-fmd-in-production.md): deployment checks, alerting and places that require operator attention.
3. [Diagnose a failed load](./03-diagnose-a-failed-load.md): trace an empty or stale Silver table to a named entity and reason.
4. [Operator cheat sheet](./04-operator-cheat-sheet.md): the queries and rules used most often.
5. [Wiki coverage and retirement](./05-documentation-coverage.md): all source pages and the publication/archive checklist.

## Pick a starting point

| Situation | Start with |
| --- | --- |
| Preparing for a real load | [Run FMD in production](./02-run-fmd-in-production.md) |
| Silver is empty or stale | [Diagnose a failed load](./03-diagnose-a-failed-load.md) |
| A load looks wrong and you need a quick query | [Operator cheat sheet](./04-operator-cheat-sheet.md) |
| You need to join audit tables | [Data Observability](../08-data-observability/00-overview.md) |
