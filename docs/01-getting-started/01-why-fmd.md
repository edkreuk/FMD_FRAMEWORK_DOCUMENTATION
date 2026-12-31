---
title: "Why FMD, and when not to use it"
description: "What the Fabric Metadata-Driven Framework gives you, what it costs, where it stops and what to use instead when it does not fit."
---

# Why FMD, and when not to use it

A data platform that hand-builds one pipeline per source table has a cost that grows with every table. FMD is a metadata-driven ingestion framework for Microsoft Fabric that keeps that cost flat: you describe a table as rows in a configuration database, and a fixed set of pipelines and notebooks lands it, historises it and audits it.

This page helps you decide when that trade is worth making: what FMD gives you, what it costs, where it stops, and what to use instead when it does not fit.

## The problem: pipeline sprawl

Each hand-built pipeline is a Fabric artefact with its own copy activity, connection reference, watermark logic, error handling and retry policy. Most of that is identical across every table. What differs is usually a table name, a schema name and a key column.

The cost is not the first pipeline but the two hundredth. A change to the audit convention, a new retry policy or a fix to a watermark comparison then has to be applied two hundred times, by hand. In practice it is applied to the pipelines someone remembers, and the platform drifts.

The number that matters is **artefacts per source table**. If that number is one or more, your maintenance cost grows with the number of sources, even though your ingestion *logic* does not.

## How FMD solves it

FMD brings that number to zero. It ships a fixed set of pipelines and notebooks and moves the per-table variation into rows of a configuration database:

- `integration.LandingzoneEntity`: the source schema and table, the file to write, `IsIncremental` and `IsIncrementalColumn`.
- `integration.BronzeLayerEntity`: the target table, the `PrimaryKeys` and the `CleansingRules`.
- `integration.SilverLayerEntity`: the target table and its cleansing rules.

Three views in the `execution` schema turn those rows into instructions. `vw_LoadSourceToLandingzone` computes the `SourceDataRetrieval` query, the target path and the target filename. `vw_LoadToBronzeLayer` and `vw_LoadToSilverLayer` return the work queue by joining on `IsProcessed = 0`. The pipelines never construct SQL and never know a table name: they read a row and run what the view produced. See [architecture](../02-architecture/01-architecture.md) and [load flow](../05-pipelines-and-notebooks/01-load-flow.md).

**The economics.** Onboarding table 2 costs three `INSERT` statements. So does onboarding table 200. The number of pipelines and notebooks does not change, and a change to the audit convention is a change to one stored procedure.

```mermaid
flowchart LR
    subgraph HAND["Hand-built: cost grows with sources"]
        direction TB
        H1["Pipeline for Customers"]
        H2["Pipeline for Orders"]
        H3["Pipeline for Invoices"]
        HN["... 197 more"]
    end

    subgraph FMD["FMD: cost is constant"]
        direction TB
        R1["3 rows: Customers"]
        R2["3 rows: Orders"]
        R3["3 rows: Invoices"]
        RN["... 197 more"]
        ENG["PL_FMD_LOAD_ALL<br/>25 pipelines, 11 notebooks<br/>unchanged"]
        R1 --> ENG
        R2 --> ENG
        R3 --> ENG
        RN --> ENG
    end

    CH1["Change the retry policy"] -->|"200 edits"| HAND
    CH2["Change the retry policy"] -->|"1 edit"| ENG

    style HAND fill:#f8d7da,stroke:#333
    style FMD fill:#d4edda,stroke:#333
    style ENG fill:#f4d35e,stroke:#333
```

## What you gain, what you give up

| You gain | You give up |
|---|---|
| **A constant artefact count.** 25 pipelines and 11 notebooks (10 in `2026.07`), whether you load 5 tables or 500. | **A layer of indirection.** You diagnose a failing load by reading `execution.vw_LoadSourceToLandingzone` and the `logging` tables, not by opening a pipeline. New engineers need more time to get up to speed. |
| **SCD Type 2 history without per-table code.** `NB_FMD_LOAD_BRONZE_SILVER` gives every Silver table `IsCurrent`, `IsDeleted`, `RecordStartDate`, `RecordModifiedDate` and `RecordEndDate`. | **A prescribed data model.** Every Silver table carries the same eight technical columns (`HashedPKColumn`, `HashedNonKeyColumns`, `RecordLoadDate`, `IsCurrent`, `RecordStartDate`, `RecordModifiedDate`, `RecordEndDate`, `IsDeleted`). History is modelled the same way for every table. |
| **One audit trail.** `logging.PipelineExecution`, `logging.CopyActivityExecution` and `logging.NotebookExecution` record every start, end and failure, and a failed Silver merge can be traced back to the source query that produced its file. See [logging and auditing](../08-data-observability/01-logging-and-auditing.md) for how to join them. | **No referential integrity in the runtime state.** The `execution` and `logging` schemas declare no foreign keys; all three foreign keys in the database are in `integration`. The database does not prevent a queue row that points at a deleted entity. |
| **Parallel execution out of the box.** `NB_FMD_PROCESSING_PARALLEL_MAIN` fans out with `runMultiple`, up to 50 notebooks per batch (the API limit; real concurrency depends on driver cores), grouping by target table so files for one table are processed in landing order. | **A single point of coupling.** Every pipeline and notebook reads `SQL_FMD_FRAMEWORK`. If the configuration database is unavailable, all ingestion stops. |
| **Supported extension points.** `CleansingRules` on Bronze and Silver entities, and `ConnectionType = NOTEBOOK` with `CustomNotebookName` on `integration.LandingzoneEntity`. | **Metadata is code.** `vw_LoadSourceToLandingzone` builds the source query by string concatenation. `SourceSchema` and `SourceName` go through `QUOTENAME`; `IsIncrementalColumn` does not, and the watermark is inserted as a quoted literal. Write access to `integration.LandingzoneEntity` therefore equals query access on every registered source. |
| **Purview lineage tooling.** `NB_FMD_FABRIC_PURVIEW_LINEAGE_TABLE_COLUMN_EXTRACTOR` and `PL_FMD_TOOLING_LOAD_TO_PURVIEW` register table and column lineage. | **Fabric only.** OneLake, Fabric SQL Database, Fabric pipelines, `notebookutils` and variable libraries. See [Fabric dependency](#fabric-dependency) below. |
| **Incremental loading from relational sources.** `IsIncremental = 1` with `IsIncrementalColumn` gives a watermarked delta without code, for SQL Server and Oracle. | **Watermark behavior differs per source type.** For file sources the watermark is `@utcNow()`, the clock, not a value from the data. SQL MI needs checking; see below. |

### Design considerations

Four characteristics of FMD are worth understanding before you plan a rollout.

**1. Incremental loading works differently per source type.** The `WHERE` clause that makes a load incremental is built for every connection type with `IsIncremental = 1`. What differs is how each copy pipeline reads the **new** high-water mark afterwards:

| `ConnectionType` | New watermark comes from | Result |
|---|---|---|
| `SQL` | The `LastLoadValue` query built by `execution.vw_LoadSourceToLandingzone`, run by `LK_GET_LASTLOADDATE`. | A real `MAX(IsIncrementalColumn)` from the source. |
| `ORACLE` | A native lookup in `PL_FMD_LDZ_COPY_FROM_ORACLE_01`: `TO_CHAR(MAX(col), 'YYYY-MM-DD HH24:MI:SS')`. It does not use the view. | A real `MAX(IsIncrementalColumn)` from the source. |
| `AZURESQLMI` | `PL_FMD_LDZ_COPY_FROM_SQLMI_01` runs `@item().LastLoadValue` as a query, but the view only builds that query for `IN ('SQL')`, while SQL MI is dispatched as `AZURESQLMI`. The expression is therefore the stored value, not a query. | Not aligned. Test on your environment before relying on it. |
| `ADLS`, `ONELAKE`, `SFTP`, `FTP`, `ADF` | `@utcNow()`, written by the copy pipeline. | A timestamp, not a data value. A file that arrives late with older content is skipped on the next run. Use folder or file-name partitioning for these sources. |
| `NOTEBOOK` | Passed through to your custom notebook. | Whatever you implement. |

In short: **incremental loading works for both SQL Server and Oracle**, but `IsIncremental = 1` does not mean the same thing for a file source as for a database, so check SQL MI before you commit to it. The `IN ('SQL')` branch in the view describes one of five mechanisms; it does not mean only SQL sources can load incrementally.

**2. The source query is a concatenated string.** `SourceDataRetrieval` and `LastLoadValue` are assembled with `+` inside the view. For debugging, this means you see what ran against the source by selecting from the view, not by opening the pipeline. For security, it means entity registration is a privileged operation: whoever can `INSERT` into `integration.LandingzoneEntity` can shape SQL that runs on every registered source under the framework's connection identity. Never expose entity registration to untrusted users or drive it from user input.

**3. The runtime state has no referential integrity.** The queue tables (`PipelineLandingzoneEntity`, `PipelineBronzeLayerEntity`, `LandingzoneEntityLastLoadValue`) hold `LandingzoneEntityId` and `BronzeLayerEntityId` values that the database does not check. If you delete an entity from `integration`, its queue rows and watermark remain. Nothing fails, but the work queue then contains entries for entities that no longer exist. Include queue cleanup in your offboarding procedure.

**4. There is no automated test suite.** The framework repository has no unit or integration tests. The `.github/workflows/dacpac-guard.yml` workflow ([#263](https://github.com/edkreuk/FMD_FRAMEWORK/pull/263)) fails CI when the deployed dacpac is older than its `.sql` sources, but it is not a test suite. Correctness is verified by running the framework and reading the `logging` schema, so plan your own acceptance and regression tests, especially before an upgrade.

### Fabric dependency

FMD is built for Microsoft Fabric and is not designed to be portable:

| Bound to Fabric | What it would take to move |
|---|---|
| OneLake lakehouses (`LH_DATA_LANDINGZONE`, `LH_BRONZE_LAYER`, `LH_SILVER_LAYER`), OneLake shortcuts into Gold | The Delta tables are open format and portable. The shortcut mechanism is not. |
| Fabric SQL Database (`SQL_FMD_FRAMEWORK`) | The three schemas are plain T-SQL and would run on Azure SQL with little change. This is the most portable part. |
| Fabric Data Pipelines (25) | Not portable. They would be rewritten for ADF, Airflow or similar; ADF is the closest. |
| Fabric Spark notebooks and `notebookutils` (`runMultiple`, `credentials.getToken`, `variableLibrary.getLibrary`) | The PySpark transformation logic is portable. The `notebookutils` calls for orchestration, authentication and configuration are not. |
| Variable libraries (`VAR_FMD`, `VAR_CONFIG_FMD`) | A Fabric-specific item type. They would become environment variables or a config file. |

The concept, the SQL schema and the Spark transformation logic are portable. The orchestration, authentication and configuration mechanism are not. Treat FMD as a Fabric commitment.

## When FMD is the right choice

- You are on **Microsoft Fabric** and plan to stay there.
- You have **many source tables with the same ingestion logic**: dozens to hundreds, and growing. The metadata layer typically pays for itself from a few dozen tables.
- Your sources are **mainly SQL Server or Oracle** if you need incremental loads.
- You need **history**, and either cannot enable CDC at the source or have sources Copy Job does not historise. See [Compare with Fabric Copy Job](#compare-with-fabric-copy-job).
- Your business transformation logic lives **after Silver**, in the Gold layer per business domain. FMD is an ingestion and historisation framework; it does not model your business logic before Silver.
- You want **one audit trail** and are comfortable querying it with SQL.

## When to use something else

- **Heavy per-table transformation logic.** FMD's per-table extension points are `CleansingRules` and a custom notebook. If every table needs its own joins, derivations or business rules before it lands, the metadata layer saves little. Use dbt, or write the notebook.
- **Real-time or streaming.** FMD is batch-based and orchestrated by pipeline runs, with no streaming or event-triggered path. For sub-minute latency, use Fabric Eventstream, Eventhouse or Spark Structured Streaming.
- **Incremental strategies FMD does not support.** If you need incremental loads from SQL MI, SFTP or an API at high volume, you will build that yourself and the framework adds less value.
- **You are not on Fabric.** Do not adopt Fabric only to use FMD.
- **A handful of tables.** Below roughly ten to fifteen tables, a configuration database and work queue add more overhead than they remove. Build the pipelines directly.
- **Azure SQL sources with CDC available, and history is all you need.** Fabric Copy Job now covers this as a built-in feature. See the next section.
- **You need referential integrity on runtime state** or an automated regression suite out of the box.

## Compare with Fabric Copy Job

FMD was designed before Fabric offered **Copy Job**, which now covers much of the same ground. Because it is included in your Fabric capacity, any evaluation of FMD should start with it.

The overlap is substantial:

| What FMD does | Copy Job, per Microsoft Learn |
|---|---|
| `IsIncremental` + `IsIncrementalColumn` | Watermark-based incremental copy on `ROWVERSION`, datetime, date, integer and string-read-as-datetime columns |
| `execution.LandingzoneEntityLastLoadValue`, maintained by `SP_UPDATE_LASTLOADVALIE` | Automatically tracks and manages the state of the last successful run |
| SCD Type 2 in `NB_FMD_LOAD_BRONZE_SILVER`: `IsCurrent`, `IsDeleted`, `RecordStartDate`, `RecordEndDate` | **SCD Type 2 as a write method**, adding `Valid_From`, `Valid_To`, `Is_Current`, with soft deletes and no custom code |
| No delete detection at the source | CDC-based copy replicates inserts, updates **and deletes** |
| `sp_UpsertLandingzoneBronzeSilver` registering a target | Automatic table creation on the destination |
| A schedule you configure yourself ([schedule the load](../04-metadata-and-onboarding/04-schedule-the-load.md)) | Schedules and event triggers, built in |

**Watermark safety.** In `2026.07`, FMD's watermark could advance before the data was queued, because `SP_UPDATE_PROCESS` and `SP_UPDATE_LASTLOADVALIE` ran independently. This is fixed on `main`: the watermark now advances only after the file is queued ([#271](https://github.com/edkreuk/FMD_FRAMEWORK/pull/271), fixing [#258](https://github.com/edkreuk/FMD_FRAMEWORK/issues/258); the `ASQL_02` volume-split branch was fixed the same way in [#276](https://github.com/edkreuk/FMD_FRAMEWORK/pull/276)). Copy Job offers the same guarantee: it always resumes from the end of the last successful run.

### Where FMD adds value

- **History without CDC.** Copy Job's SCD Type 2 is part of CDC-based replication, is in preview, and requires CDC on the source database. FMD's SCD Type 2 only needs an incrementing column and a `SELECT`. If you cannot enable CDC on a source system, FMD gives you history where Copy Job cannot.
- **Oracle.** Microsoft notes that SCD Type 2 is not yet supported for CDC replication from Oracle sources (the connector table on the same Learn page lists it as supported; the note is the explicit statement). FMD historises Oracle today through `PL_FMD_LDZ_COPY_FROM_ORACLE_01`.
- **A central registry.** Copy Job's unit is a job. FMD's unit is a **row**: one entity in `integration.LandingzoneEntity`, one control surface for hundreds of entities, one place to set `IsActive = 0`, and one `logging` schema for every layer of every entity.
- **The medallion layers.** Copy Job copies source to destination. FMD builds a landing zone, a deduplicated Bronze and a historised Silver, with `CleansingRules` between them.
- **More source types.** FMD's nine connection types include SFTP, FTP, an ADF pipeline and your own notebook.

**In short:** if your sources are Azure SQL with CDC available and you want current state or straightforward history, use Copy Job. If you have a large, uniform estate, need history without CDC, need Oracle, or want one registry and audit trail across all sources, FMD provides what the platform does not yet offer.

Fabric is investing in Copy Job, and this boundary will move as features leave preview. Revisit this comparison when you plan a new platform.

## FMD compared with the alternatives

```mermaid
flowchart TD
    A["Sources on Fabric?"] -->|no| Z["Not FMD."]
    A -->|yes| B{"How many source tables?"}
    B -->|"under ~15"| C["Build the pipelines.<br/>A config database costs more<br/>than it saves."]
    B -->|"dozens to hundreds"| D{"Do you need history<br/>(SCD Type 2)?"}
    D -->|no| E["Copy Job, or Dataflow Gen2<br/>for a handful of transforms."]
    D -->|yes| F{"Can you enable CDC<br/>on the sources?"}
    F -->|"yes, and they are<br/>Azure SQL / SQL MI"| G["Copy Job, SCD Type 2<br/>write method (preview)."]
    F -->|"no, or Oracle,<br/>or mixed estate"| H["FMD"]
    H --> I{"Heavy per-table<br/>transformation?"}
    I -->|yes| J["FMD to Silver, then dbt.<br/>They complement each other."]
    I -->|no| K["FMD, as designed."]

    style H fill:#d1e7dd,stroke:#0f5132
    style K fill:#d1e7dd,stroke:#0f5132
    style Z fill:#f8d7da,stroke:#842029
```

| Approach | Strengths | Limitations | Use it when |
|---|---|---|---|
| **FMD** | Constant artefact count, SCD Type 2 history without CDC, one registry and audit trail across every entity, medallion layers out of the box, no licence cost. | Fabric only. No automated tests. No referential integrity in runtime state. Limited per-table transformation. Watermark behavior differs per source type. | Many similar sources on Fabric, history required, CDC unavailable or a mixed estate. |
| **Fabric Copy Job** | First-party, no deployment, manages its own incremental state, SCD Type 2 and delete detection via CDC, automatic table creation, built-in schedules. | SCD Type 2 is in preview and needs CDC at the source; not yet for Oracle. No central registry, cleansing rules or unified audit trail. Does not build a medallion. | Azure SQL or SQL MI sources with CDC, and you want history or a synchronized replica without running a framework. |
| **Fabric Dataflow Gen2** | Power Query, so analysts can build transformations. Good for a handful of tables that each need shaping. | Cost and maintenance grow per dataflow. No metadata layer, history or audit trail. | A few tables that each need different, light transformation. |
| **Fabric Mirroring** | Near-real-time replica of a whole database in OneLake; low cost and turnkey. FMD uses the same mechanism to replicate its own configuration database ([data model](../04-metadata-and-onboarding/01-data-model.md)). | A replica of current state only: no history, landing zone or cleansing. | You need the current state of a supported database in OneLake and no history. |
| **Hand-built Fabric or ADF pipelines** | Full per-table control, nothing new to learn, direct debugging. | Cost grows with every table; drift becomes likely beyond a few dozen. Audit logging is whatever you build. | Under about fifteen tables, or when every table is genuinely different. |
| **dbt** | Strong transformation, testing (`dbt test`), documentation and lineage. | Does not ingest data; it starts where data has already landed. | You need transformation and testing discipline. Run it on Gold, after Silver. |
| **Databricks Auto Loader** | Robust incremental file ingestion with schema evolution and exactly-once processing. | Databricks, not Fabric. No entity catalogue; no SCD Type 2 without extra code. | Files arrive continuously and you are on Databricks. |
| **Commercial ELT (Fivetran, Airbyte, Matillion)** | Maintained connectors, including log-based CDC and API pagination, which FMD does not attempt. | Licence cost that grows with volume or connectors; less control over the landed shape. | A broad source estate (SaaS APIs, CDC) and the budget for it. Its output can feed Bronze. |

**FMD and dbt are not alternatives.** FMD ingests and historises up to Silver; dbt transforms after that. Running FMD into Silver and dbt on Gold is a strong combination.

## Summary

- FMD's main value is **constant cost at scale**: onboarding table 200 costs the same as table 2.
- That value depends on **uniformity**. FMD pays off when you have many similar tables.
- **Fabric has caught up in places.** Copy Job now handles watermarking, incremental state and SCD Type 2. FMD's distinct strengths are the **central registry**, one audit trail across all entities, history without CDC, and the medallion layers.
- Know the **design considerations** before you adopt it: per-source watermark behavior, the concatenated source query, no foreign keys in `execution` and `logging`, and no automated test suite.
- FMD is a **Fabric commitment**. Make it deliberately.

Next: [how FMD lands in an enterprise](../02-architecture/04-enterprise-integration.md), covering capacity, cost, governance, security and operations.

---

Source: `src/Config_Database/execution/Views/vw_LoadSourceToLandingzone.sql` @ b5fb08e (`LastLoadValue` `CASE` branch `WHEN C.[Type] IN ('SQL')`; string-concatenated `SourceDataRetrieval`)
Source: `src/PL_FMD_LDZ_COPY_FROM_ORACLE_01.DataPipeline/pipeline-content.json` @ b5fb08e (native Oracle `TO_CHAR(MAX(...))` lookup)
Source: `src/PL_FMD_LDZ_COPY_FROM_{ADLS_01,SFTP_01,FTP_01,ONELAKE_FILES_01,ONELAKE_TABLES_01,ADF}.DataPipeline` @ b5fb08e (watermark written as `@utcNow()`)
Source: `src/PL_FMD_LOAD_LANDINGZONE.DataPipeline/pipeline-content.json` @ b5fb08e (`Switch` on `@toUpper(item().ConnectionType)`, SQL MI case value `AZURESQLMI`)
Source: `src/Config_Database/integration/Tables/`, `src/Config_Database/execution/Tables/`, `src/Config_Database/logging/Tables/` @ b5fb08e (foreign keys)
Source: `src/NB_FMD_PROCESSING_PARALLEL_MAIN.Notebook/notebook-content.py` and `src/NB_FMD_LOAD_BRONZE_SILVER.Notebook/notebook-content.py` @ b5fb08e
Source: [What is Copy job in Data Factory for Microsoft Fabric?](https://learn.microsoft.com/fabric/data-factory/what-is-copy-job)
Source: [Change data capture (CDC) in Copy Job](https://learn.microsoft.com/fabric/data-factory/cdc-copy-job)
Source: [Incremental copy in Copy job](https://learn.microsoft.com/fabric/data-factory/incremental-copy-job)
Source: [What is Mirroring in Fabric?](https://learn.microsoft.com/fabric/mirroring/overview)
