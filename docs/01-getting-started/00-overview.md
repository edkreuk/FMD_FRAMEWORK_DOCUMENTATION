---
title: Getting Started with FMD
description: >
  Learn how to install and configure the Fabric
  Metadata-Driven Framework for Microsoft Fabric.
keywords:
  - Microsoft Fabric
  - FMD
  - Metadata-Driven Framework
  - Data Engineering
---

# Getting started

This section introduces the shared FMD integration foundation and helps you decide whether it fits. Worked implementation steps live in the separate [Tutorials section](../13-tutorials/00-overview.md).

Watch the [FMD videos](./02-videos.md) for introductions to the framework and metadata-driven architecture.

1. **Overview** (this page): the idea, the building blocks and a suggested reading path.
2. [Why FMD, and when not to use it](./01-why-fmd.md): what it buys you, what it costs and where it stops.

## The idea

FMD loads data from source systems into a Fabric lakehouse without a pipeline per source. Each table you want is described as rows in a configuration database. A fixed set of pipelines and Spark notebooks reads those rows, loads the data layer by layer, and logs every run. The number of pipelines stays constant: onboarding a table means inserting metadata, not cloning code.

```mermaid
flowchart LR
    SRC["Source systems"] --> LZ["Landing Zone<br/>raw files"]
    LZ --> BR["Bronze<br/>current-state Delta"]
    BR --> SI["Silver<br/>SCD Type 2 history"]
    DB[("Configuration database<br/>integration · execution · logging")] -. "drives" .-> LZ
    DB -. "drives" .-> BR
    DB -. "drives" .-> SI
```

## Building blocks

| Part | What it is | Documented in |
| --- | --- | --- |
| Configuration database | Fabric SQL Database with the `integration`, `execution` and `logging` schemas | [Data model](../04-metadata-and-onboarding/01-data-model.md) |
| Pipelines | Generic load, command and copy pipelines | [Pipelines](../05-pipelines-and-notebooks/02-pipelines.md) |
| Notebooks | Landing Zone to Bronze, Bronze to Silver, cleansing and data quality | [Notebooks](../05-pipelines-and-notebooks/03-notebooks.md) |
| Variable libraries | `VAR_FMD` and `VAR_CONFIG_FMD`, the environment-specific values | [Variable libraries](../03-deployment-and-configuration/02-variable-libraries.md) |
| Setup notebooks | Deploy the framework and Business Domains | [Deploy FMD](../03-deployment-and-configuration/01-deploy.md) |

## Suggested path

1. Read [Why FMD](./01-why-fmd.md) if you are still evaluating.
2. Follow the [tutorial](../13-tutorials/01-tutorial.md), or [Deploy FMD](../03-deployment-and-configuration/01-deploy.md) for a production-oriented setup.
3. Onboard your own table with [Register a new source entity](../04-metadata-and-onboarding/03-add-an-entity.md).
   Use [Tutorials](../13-tutorials/00-overview.md) when you want a worked example rather than the reference.
4. Before real load, work through [Run FMD in production](../07-operations/02-run-fmd-in-production.md).
