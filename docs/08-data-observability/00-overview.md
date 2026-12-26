---
title: "Data Observability overview"
description: "The FMD logging model, audit trail, mirroring behavior and evidence available for monitoring and diagnosis."
---

# Data Observability

Data observability is FMD's audit and evidence trail: pipeline, copy-activity and notebook events written to the `logging` schema, mirrored automatically into OneLake, and used to reconstruct what happened.

Its pages:

1. **Overview** (this page): the observability model and the evidence FMD records.
2. [Logging and auditing reference](./01-logging-and-auditing.md): the three log tables, correlation keys and diagnosis queries.
3. [Reporting](./02-reporting.md): the planned observability semantic model and report. **TBD**.

```mermaid
flowchart LR
    PL["Pipelines"] --> PE["logging.PipelineExecution"]
    CP["Copy activities"] --> CE["logging.CopyActivityExecution"]
    NB["Notebooks"] --> NE["logging.NotebookExecution"]
    PE --> O["Monitor, diagnose, reconstruct"]
    CE --> O
    NE --> O
    PE -. mirror .-> OL["OneLake Delta"]
    CE -. mirror .-> OL
    NE -. mirror .-> OL
```

| Event source | Audit table | Correlation |
| --- | --- | --- |
| Pipeline | `logging.PipelineExecution` | PipelineRunGuid |
| Copy activity | `logging.CopyActivityExecution` | PipelineRunGuid and EntityId |
| Notebook | `logging.NotebookExecution` | PipelineRunGuid or TriggerGuid |

FMD records start and end events as separate rows. It does not maintain a primary event row or a foreign-key relationship, so duration and outcome are reconstructed with joins and JSON payload parsing.
