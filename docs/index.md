---
title: "The Fabric Metadata-Driven Framework (FMD)"
slug: /index
sidebar_position: 0
description: "Introduction to the Fabric Metadata-Driven Framework for Microsoft Fabric: architecture, components, implementation and operations."
---

# The Fabric Metadata-Driven Framework (FMD)

FMD is written and maintained by **[Erwin de Kreuk](https://github.com/edkreuk)** and published under the MIT licence at **[github.com/edkreuk/FMD_FRAMEWORK](https://github.com/edkreuk/FMD_FRAMEWORK)**. This documentation is not his: we read his code and wrote down what it does. Where we found a defect we say so on the page, and we say which pull request fixes it. Where we were wrong, he was right.

FMD is a framework for Microsoft Fabric that loads data from source systems into a lakehouse without you writing a pipeline per source. You describe each table you want in a configuration database, and a fixed set of generic pipelines and Spark notebooks reads that description and does the loading, layer by layer, logging every run.

The problem it solves is duplication. A data platform that hand-builds one pipeline per source table ends up with hundreds of near-identical artefacts, each of which must be maintained, tested, and fixed separately. In FMD the number of pipelines stays constant: onboarding a new table means inserting rows, not cloning code.

## Key capabilities

- **Centralized metadata.** Configuration and operational metadata live in a Fabric SQL Database; Data Factory pipelines orchestrate the work and reusable Fabric Spark notebooks do the processing, on Fabric Lakehouses and OneLake.
- **Flexible processing.** Full and incremental loads, change detection, standardization and deduplication, and historical tracking with SCD patterns.
- **Configurable quality and cleansing.** Validation, cleansing rules and transformations are defined in metadata and reused across entities.
- **Audit and monitoring.** Centralized audit logging, Power BI operational monitoring and Microsoft Purview lineage support.

## What it consists of

FMD ships as a set of Fabric items, deployed by a setup notebook into your own workspaces.

| Part | Count | What it is |
|---|---|---|
| Configuration database | 1 | A Fabric SQL Database with three schemas: `integration` (what to load), `execution` (what to load next, and how far we got), `logging` (what happened). It holds 16 tables, 30 stored procedures, and 3 views. |
| Data pipelines | 25 | `PL_FMD_LOAD_ALL` and its three layer pipelines, plus 9 source-specific command pipelines, 10 copy pipelines, and 2 tooling pipelines. |
| Spark notebooks | 11 | The transformation and orchestration logic: Landing Zone to Bronze, Bronze to Silver, parallel execution, data cleansing, shared utility functions. The eleventh, `NB_FMD_LOAD_DEMO_DATA`, was added on `main` ([#268](https://github.com/edkreuk/FMD_FRAMEWORK/pull/268)); `2026.07` ships 10. |
| Lakehouses | 3 | `LH_DATA_LANDINGZONE`, `LH_BRONZE_LAYER`, `LH_SILVER_LAYER`. |
| Variable libraries | 2 | `VAR_FMD` and `VAR_CONFIG_FMD`, which hold the environment-specific values (workspace GUIDs, connection GUIDs) so that no GUID is hard-coded in a notebook. |
| Integration setup notebook | 1 | `NB_SETUP_FMD.ipynb` deploys the shared ingestion foundation. Business Domains use a separate deployment described below. |
| Taskflow | 1 | `Taskflow/FMD_FABRIC_TASKFLOW.json`, a Fabric Taskflow describing the framework's items and the flow between them. No setup notebook or config file references it, so it is imported by hand or not at all. |

## How the parts hang together

The configuration database is the only thing that changes when you onboard data. Everything else is fixed. The pipelines query it to find out what to do, the notebooks do the work, and everything writes back to `logging`.

```mermaid
flowchart TB
    subgraph CONFIG["Configuration workspace"]
        DB[("SQL_FMD_FRAMEWORK<br/>integration · execution · logging")]
    end

    subgraph CODE["Code workspace"]
        ALL["PL_FMD_LOAD_ALL"]
        PLZ["PL_FMD_LOAD_LANDINGZONE"]
        PBR["PL_FMD_LOAD_BRONZE"]
        PSI["PL_FMD_LOAD_SILVER"]
        NBB["NB_FMD_LOAD_LANDING_BRONZE"]
        NBS["NB_FMD_LOAD_BRONZE_SILVER"]
    end

    subgraph DATA["Data workspace"]
        LZ[/"LH_DATA_LANDINGZONE<br/>raw files"/]
        BR[("LH_BRONZE_LAYER<br/>deduplicated Delta tables")]
        SI[("LH_SILVER_LAYER<br/>SCD Type 2 history")]
    end

    SRC["Source systems<br/>SQL, Oracle, ADLS, SFTP, FTP, ADF, OneLake"]

    ALL --> PLZ --> PBR --> PSI

    DB -. "reads the work list<br/>from execution views" .-> PLZ
    DB -. "reads the work list" .-> PBR
    DB -. "reads the work list" .-> PSI

    SRC -->|copy activity| LZ
    PLZ --> SRC
    PBR --> NBB
    PSI --> NBS
    NBB --> BR
    NBS --> SI
    LZ --> NBB
    BR --> NBS

    PLZ -.->|"sp_AuditPipeline"| DB
    NBB -.->|"sp_AuditNotebook"| DB
    NBS -.->|"sp_AuditNotebook"| DB

    style DB fill:#f4d35e,stroke:#333
    style LZ fill:#e8e8e8,stroke:#333
    style BR fill:#cd7f32,stroke:#333,color:#fff
    style SI fill:#c0c0c0,stroke:#333
```

Read that diagram as three statements:

1. **Configuration drives execution.** No pipeline knows about a specific table. It asks the database which entities are active and gets back a list, including the SQL to run against the source and the file path to write to.
2. **Data moves in one direction.** Landing Zone (raw files, as they came) to Bronze (typed and deduplicated Delta tables) to Silver (validated history). Each layer reads only the layer before it.
3. **Everything logs.** Pipelines, copy activities, and notebooks each write a start, end, and failure record to the `logging` schema. Pipelines and copy activities correlate on `PipelineRunGuid`; a notebook joins its layer pipeline on `PipelineRunGuid` too, since [#251](https://github.com/edkreuk/FMD_FRAMEWORK/pull/251), and `TriggerGuid` also correlates it. Up to and including `2026.07` a notebook's `PipelineRunGuid` was a synthetic `uuid4()`, so `TriggerGuid` was then the only usable notebook join. The reason is set out in [logging and auditing](./08-data-observability/01-logging-and-auditing.md).

## Separate Business Domain deployment

`NB_SETUP_BUSINESS_DOMAINS.ipynb` provisions domain-owned Gold, Code, Semantic and Reporting workspaces above shared Silver. It does not add another core ingestion layer. Follow [Business Domains](./09-business-domains/00-overview.md) and the [Finance and Sales example](./09-business-domains/05-finance-and-sales.md) for that deployment and its consumption model.

## Where to go next

**Start here if you have never deployed it**

- [From an empty capacity to a loaded Silver table](./13-tutorials/01-tutorial.md): the full deployment, executed against a live Fabric tenant on `1ba7974`. It records seven things the code alone does not show, from the deployment order to a successful-looking run that loads nothing. The maintainer merged a fix for all seven on 2026-07-14, none of which is in a release yet, so the page reads as both a working walkthrough for `2026.07` and a record of what `main` has since put right.

**Validate your data**

- [Data Quality Framework](./10-data-quality-framework/01-overview.md): metadata-driven Silver validation with Warn, Quarantine, and Fail severities, an audit trail, and a Power BI report.
- [Data Cleansing Framework](./11-data-cleansing-framework/01-overview.md): Bronze and Silver transformations, custom functions, execution auditing, opt-in measurement, and the Power BI report.

**Do something**

The how-to pages are in the order an operator meets them: deploy it, make it load something of yours, make it load on its own, harden it, fix it when it breaks, publish it, keep it current.

- [Deploy FMD](./03-deployment-and-configuration/01-deploy.md): prerequisites, connections, and running the setup notebook.
- [Add an entity](./04-metadata-and-onboarding/03-add-an-entity.md): onboard one new source table end to end, including registering the source system it comes from.
- [Schedule the load](./04-metadata-and-onboarding/04-schedule-the-load.md): FMD ships no trigger. The cadence, the identity it runs as, and the end date Fabric makes you pick.
- [Run FMD in production](./07-operations/02-run-fmd-in-production.md): the checklist before it carries a real load. What to configure, what to alert on, and the four places you have to watch because the framework cannot.
- [Diagnose a failed load](./07-operations/03-diagnose-a-failed-load.md): Silver is empty and the run says it succeeded. The runbook, for the morning after.
- [Create OneLake shortcuts in Gold](./09-business-domains/01-onelake-shortcuts.md): expose Silver tables to a Business Domain without copying them.
- [Create materialized lake views](./09-business-domains/02-materialized-lake-views.md): when a shortcut is not enough.
- [Upgrade the framework](./03-deployment-and-configuration/03-upgrade-the-framework.md): re-running the setup is the upgrade. What it replaces, and the one notebook it does not.
- [Configure Silver data quality rules](./10-data-quality-framework/06-configure-rules.md): add rules to a Silver entity through metadata and read the results.
- [Operator cheat sheet](./07-operations/04-operator-cheat-sheet.md): the three queries and the handful of rules you reach for when a load looks wrong, on one page.

**Look something up**

- [FAQ](./14-faq/00-overview.md): custom notebooks, existing pipelines, setup overwrites, source registration and common failures.
- [Data model](./04-metadata-and-onboarding/01-data-model.md): every table and column in `integration`, `execution`, and `logging`.
- [Logging and auditing](./08-data-observability/01-logging-and-auditing.md): the three log tables, and how to find out why a load failed.
- [Pipelines](./05-pipelines-and-notebooks/02-pipelines.md) and [notebooks](./05-pipelines-and-notebooks/03-notebooks.md): what each of the 25 pipelines and 11 notebooks does.
- [Data cleansing](./11-data-cleansing-framework/05-data-model-reference.md): the rules you can attach to a Bronze or Silver entity, execution auditing, measured outcomes, and the Power BI report.
- [Variable libraries](./03-deployment-and-configuration/02-variable-libraries.md): the environment-specific values.
- [Supported sources](./04-metadata-and-onboarding/02-supported-sources.md): which connection types the framework can load from.
- [Silver data quality](./10-data-quality-framework/05-data-model-reference.md): rule types, execution and severity behavior, audit logging, and the Power BI report.

**Decide whether to use it**

- [Why FMD, and when not to use it](./01-getting-started/01-why-fmd.md): what it buys you, what it costs you, where it stops, and what to reach for instead when it does not fit. Start here if you are evaluating.
- [How FMD lands in an enterprise](./02-architecture/04-enterprise-integration.md): capacity and cost, governance and lineage, security, environment promotion, and who operates it.

**Understand it**

- [FMD videos](./01-getting-started/02-videos.md): introductions to the framework and metadata-driven architecture.
- [Tutorials](./13-tutorials/00-overview.md#choose-a-tutorial): deployment, CSV, a registered table, a custom extraction notebook and a new SQL source.
- [Architecture](./02-architecture/01-architecture.md): the workspace split, the medallion layers, and how a configuration row becomes a pipeline run.
- [Load flow](./05-pipelines-and-notebooks/01-load-flow.md): what happens on a single run, activity by activity, including the watermark and the SCD Type 2 merge.
- [Business Domains](./09-business-domains/00-overview.md): domain-owned Gold, code, semantic and reporting workspaces above shared Silver, with a [Finance/Sales example](./09-business-domains/05-finance-and-sales.md).
- [Schedule groups](./06-schedule-groups/01-schedule-groups.md): how group membership filters landing-zone extraction, and how to operate schedules for different cadences.

## About this documentation

**Written from the code.** The baseline documentation is checked against `github.com/edkreuk/FMD_FRAMEWORK` at commit `b5fb08e`; schedule-group behavior and its related data-model and pipeline notes are checked against upstream `main` at [`487e6d1`](https://github.com/edkreuk/FMD_FRAMEWORK/commit/487e6d18e2e6535bb886bc113d723ee5c3a8bd5d). Pages cite their sources. Where the framework and Microsoft Learn disagree about what Fabric does, the page says so and Learn wins. Where a page records a defect, it states the mechanism, gives you the workaround, and links the pull request that fixes it upstream.

**Two things to know if you want to contribute to FMD itself.**

The former wiki's implementation guidance is incorporated into these version-controlled pages. The onboarding, taskflow and load-mode additions were reviewed against framework commit `2ac7246`; older baseline pages retain their own version-specific citations.

And the configuration database deploys from **`src/SQL_FMD_FRAMEWORK.SQLDatabase/SQL_FMD_FRAMEWORK.dacpac`**, which is the only file in that item folder. The `.sql` files under `src/Config_Database/` are the sources of the `.sqlproj` that builds it. **A pull request that changes only a `.sql` file changes nothing in a deployment until the dacpac is rebuilt.** That is worth knowing before you spend an evening on one.

---

Source: `Readme.md`, `src/`, `src/Config_Database/`, `config/lakehouse_deployment.json` @ b5fb08e
Source: `src/SQL_FMD_FRAMEWORK.SQLDatabase/` (contains only the dacpac) and `src/Config_Database/SQL_FMD_FRAMEWORK.sqlproj` @ b5fb08e
