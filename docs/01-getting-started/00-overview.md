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

This section helps you decide whether FMD fits, and gets a first table from a source into Silver. Its pages:

1. **Overview** (this page): the idea, the building blocks and a suggested reading path.
2. [From an empty capacity to a loaded Silver table](./01-tutorial.md): the full deployment, executed against a live Fabric tenant.
3. [Why FMD, and when not to use it](./02-why-fmd.md): what it buys you, what it costs and where it stops.
4. [Ingest a table through FMD](./03-ingest-a-table.md): register a source and verify all three layers.
5. [Load a CSV file](./04-load-a-csv.md): create a source table from downloadable synthetic data.
6. [Ingest with a custom notebook](./05-custom-extraction-notebook.md): implement and register your own extractor.
7. [Add a new SQL source](./06-add-a-sql-source.md): register a connection, database and table without rerunning setup.

## Choose a tutorial

| Starting point | Tutorial |
| --- | --- |
| No FMD deployment yet | [Deployment walkthrough](./01-tutorial.md), noting its older release baseline |
| A CSV file | [CSV preparation](./04-load-a-csv.md), then [end-to-end ingestion](./03-ingest-a-table.md) |
| An API or custom Python extraction | [Custom notebook](./05-custom-extraction-notebook.md) |
| A SQL database or additional SQL source | [New SQL source](./06-add-a-sql-source.md) |

The new tutorials use synthetic data and explicit verification checkpoints. Use a development environment. For existing pipelines, safe customization and setup overwrites, read the [FAQ](../12-faq/00-overview.md).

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

1. Read [Why FMD](./02-why-fmd.md) if you are still evaluating.
2. Follow the [tutorial](./01-tutorial.md), or [Deploy FMD](../03-deployment-and-configuration/01-deploy.md) for a production-oriented setup.
3. Onboard your own table with [Register a new source entity](../04-metadata-and-onboarding/03-add-an-entity.md).
   Use the tutorials above when you want a worked example rather than the reference.
4. Before real load, work through [Run FMD in production](../07-operations/02-run-fmd-in-production.md).
