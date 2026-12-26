---
title: "Pipelines and notebooks overview"
description: "How the FMD load pipelines and Spark notebooks fit together, and which page documents the load flow, each pipeline and each notebook."
---

# Pipelines and notebooks

This section describes the run-time part of FMD: the pipelines that orchestrate and the notebooks that transform. Its pages:

1. **Overview** (this page): how the pieces fit and which page answers which question.
2. [How data moves through FMD](./01-load-flow.md): one run, activity by activity, including the watermark and the SCD Type 2 merge.
3. [Pipelines](./02-pipelines.md): reference for all 25 pipelines.
4. [Notebooks](./03-notebooks.md): reference for all 11 notebooks.
5. [Full and incremental loads](./04-full-and-incremental-loads.md): extraction, merge semantics and replay.
6. [Import the taskflow](./05-taskflow.md): workspace visualization and item assignment.

## Execution structure

```mermaid
flowchart TB
    ALL["PL_FMD_LOAD_ALL"] --> PLZ["PL_FMD_LOAD_LANDINGZONE"]
    PLZ --> PBR["PL_FMD_LOAD_BRONZE"]
    PBR --> PSI["PL_FMD_LOAD_SILVER"]
    PBR --> NBB["NB_FMD_LOAD_LANDING_BRONZE"]
    PSI --> NBS["NB_FMD_LOAD_BRONZE_SILVER"]
```

Each layer pipeline reads its work list from the configuration database, runs the entities in parallel and writes audit records back. Source-specific command and copy pipelines handle extraction. The notebooks do the transformation.

## Which page do I need?

| Question | Page |
| --- | --- |
| What happens on one run, and in what order? | [Load flow](./01-load-flow.md) |
| What does a specific pipeline do? | [Pipelines](./02-pipelines.md) |
| What does a specific notebook do? | [Notebooks](./03-notebooks.md) |
| How do I configure different extraction cadences? | [Schedule groups](../06-schedule-groups/01-schedule-groups.md) |
| Where do cleansing and data quality run? | [Data Cleansing](../11-data-cleansing-framework/01-overview.md), [Data Quality](../10-data-quality-framework/01-overview.md) |
| How is a run logged? | [Logging and auditing](../08-data-observability/01-logging-and-auditing.md) |
