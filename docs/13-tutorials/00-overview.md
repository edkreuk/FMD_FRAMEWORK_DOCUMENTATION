---
title: "FMD tutorials"
description: "Choose a step-by-step FMD tutorial for deployment, CSV preparation, table ingestion, custom extraction notebooks or a new SQL source."
---

# Tutorials

This section contains worked implementation paths. Getting Started explains the framework; these tutorials guide you through a specific task and its verification checkpoints.

## Choose a tutorial

| Starting point | Tutorial | Outcome |
| --- | --- | --- |
| No FMD deployment yet | [Deployment walkthrough](./01-tutorial.md) | A deployed integration foundation and first Silver table |
| A CSV file | [Load a CSV file](./04-load-a-csv.md) | A three-row Delta source table |
| A source table ready in OneLake | [Ingest a table through FMD](./03-ingest-a-table.md) | Landing Zone, Bronze and Silver results |
| An API or custom Python extraction | [Custom extraction notebook](./05-custom-extraction-notebook.md) | A user-owned extractor running through FMD |
| A SQL database or additional SQL source | [Add a new SQL source](./06-add-a-sql-source.md) | Registered connection, database and table without rerunning setup |

The deployment walkthrough records an older release and includes its inline caveats. Use the [deployment reference](../03-deployment-and-configuration/01-deploy.md) for the supported setup procedure.

## Suggested sequence

Start with a development deployment, then prepare the CSV and follow table ingestion to verify the full flow. Use the custom notebook or SQL tutorial for your actual source. The examples use synthetic data and must not overwrite production tables.

Business-specific Gold work has its own [Business Domains section](../09-business-domains/00-overview.md), including a [Finance and Sales example](../09-business-domains/05-finance-and-sales.md). For existing pipelines, safe customizations and setup overwrites, read the [FAQ](../14-faq/00-overview.md).
