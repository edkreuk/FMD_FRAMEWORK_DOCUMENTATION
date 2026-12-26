---
title: "FMD frequently asked questions"
description: "Practical answers about custom notebooks, existing pipelines, setup overwrites, new sources, scheduling and common ingestion failures."
---

# Frequently asked questions

These answers address recurring implementation questions from the [framework discussions](https://github.com/edkreuk/FMD_FRAMEWORK/discussions). Discussion posts describe the version available when they were written; answers below are checked against framework `2ac7246` and link to the current documentation rather than treating old suggestions as shipped features.

| Question area | Start here |
| --- | --- |
| I have a custom notebook or existing pipeline; how do I keep it safe? | [Customizations and upgrades](./01-customizations-and-upgrades.md) |
| Do I need to rerun setup for a source, API or different schedule? | [Sources and loading](./02-sources-and-loading.md) |
| My pipeline is green but empty, times out, or runs too many times | [Troubleshooting](./03-troubleshooting.md) |

:::warning Setup replaces framework-managed code
With pipeline/notebook deployment enabled, rerunning `NB_SETUP_FMD` imports the items listed in `config/item_deployment.json` using force replacement. Edits inside those FMD pipelines or notebooks are overwritten. Export or Git-version changes first, pause schedules, and keep user-owned logic in separately named items outside the framework manifest.
:::

## Choose a tutorial

- [CSV to a OneLake source table](../01-getting-started/04-load-a-csv.md).
- [Ingest a table through Landing Zone, Bronze and Silver](../01-getting-started/03-ingest-a-table.md).
- [Use a custom extraction notebook](../01-getting-started/05-custom-extraction-notebook.md).
- [Add a new SQL source without rerunning setup](../01-getting-started/06-add-a-sql-source.md).
