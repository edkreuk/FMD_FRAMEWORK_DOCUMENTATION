---
title: Getting Started with FMD
description: >
  Get to know the Fabric Metadata-Driven Framework for Microsoft Fabric,
  decide whether it fits, and find the right path to your first deployment.
keywords:
  - Microsoft Fabric
  - FMD
  - Metadata-Driven Framework
  - Data Engineering
---

# Getting started

This section introduces FMD and helps you decide whether it fits your platform. Step-by-step instructions are in the [Tutorials section](../13-tutorials/00-overview.md).

Prefer to watch first? The [FMD videos](./02-videos.md) introduce the framework and the metadata-driven approach.

In this section:

1. **Overview** (this page): the idea, the building blocks and a suggested reading path.
2. [Why FMD, and when not to use it](./01-why-fmd.md): what FMD gives you, what it costs and where it stops.
3. [FMD videos](./02-videos.md): introductions to the framework.

## The idea

FMD loads data from source systems into a Fabric lakehouse without a pipeline per source. Each table is described as rows in a configuration database. A fixed set of pipelines and Spark notebooks reads those rows, loads the data layer by layer, and logs every run. The number of pipelines stays constant: onboarding a table means inserting metadata, not cloning code.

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

1. **Evaluate.** Read [Why FMD](./01-why-fmd.md) to check whether FMD fits your sources and team.
2. **Deploy.** Follow the [first-deployment tutorial](../13-tutorials/01-tutorial.md) for a guided setup, or [Deploy FMD](../03-deployment-and-configuration/01-deploy.md) for a production-oriented one.
3. **Onboard your data.** Add your own table with [Register a new source entity](../04-metadata-and-onboarding/03-add-an-entity.md). The [Tutorials](../13-tutorials/00-overview.md) have worked examples for CSV, SQL and custom-notebook sources.
4. **Go to production.** Work through [Run FMD in production](../07-operations/02-run-fmd-in-production.md) before FMD carries a real load.

Something unclear or missing? Use **Edit this page** at the bottom of any page, or open an [issue](https://github.com/edkreuk/FMD_FRAMEWORK/issues).
