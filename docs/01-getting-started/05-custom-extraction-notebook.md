---
title: "Tutorial: ingest with a custom notebook"
description: "Create a user-owned FMD extractor, register one NOTEBOOK entity and verify its output through Landing Zone, Bronze and Silver."
---

# Ingest with a custom notebook

**Outcome:** a separately named extractor supplies three synthetic records through FMD's normal medallion flow. The same contract supports API or custom Python extraction.

## 1. Copy the template

In the Code workspace, copy `NB_FMD_CUSTOM_NOTEBOOK_TEMPLATE` to `NB_USER_EXTRACT_CUSTOMERS`. Preserve its parameter cell, start/end auditing, Parquet write and JSON exit payload. Replace only its sample extraction code. Do not edit the original template: setup overwrites it.

```mermaid
flowchart TD
    A["Copy template to NB_USER_EXTRACT_CUSTOMERS"] --> B["Implement output_dataframe and LoadValue"]
    B --> C["Register NOTEBOOK source and entity"]
    C --> D["Run PL_FMD_LOAD_ALL"]
    D --> E["Parent passes one entity's parameters"]
    E --> F["Custom extractor writes Parquet"]
    F --> G["FMD processes Bronze and Silver"]
    G --> H["Verify 3 current keys and audit trail"]
```

## 2. Produce the records

In the copied template's custom-code block:

```python
output_dataframe = spark.createDataFrame(
    [("C001", "Example Customer One"),
     ("C002", "Example Customer Two"),
     ("C003", "Example Customer Three")],
    ["CustomerId", "CustomerName"],
)
LoadValue = "2026-12-01T00:00:00"
```

This is a **full-load** smoke test; the fixed `LoadValue` is not an API watermark strategy. For incremental extraction, use the passed `LastLoadValue` to fetch a bounded source delta and return the source-derived next boundary. Include pagination, error handling and secure credentials in a real API implementation.

Do not replace `output_dataframe` with a Pandas DataFrame or return raw JSON instead of the preserved FMD exit contract.

## 3. Register the entity

In the configuration database, find the setup-created source:

```sql
SELECT DS.DataSourceId, DS.Name
FROM integration.DataSource DS
JOIN integration.Connection C ON C.ConnectionId = DS.ConnectionId
WHERE C.Type = 'NOTEBOOK' AND DS.Type = 'NOTEBOOK';
```

If absent, follow [custom extractor onboarding](../04-metadata-and-onboarding/06-custom-extraction-notebooks.md). Register with your actual data-source ID and Data workspace:

```sql
DECLARE @DataSourceId INT = 1; -- replace with the NOTEBOOK data-source ID
DECLARE @DataWorkspaceGuid UNIQUEIDENTIFIER = 'aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee';
EXEC integration.sp_UpsertLandingzoneBronzeSilver
    @DataSourceId = @DataSourceId, @WorkspaceGuid = @DataWorkspaceGuid,
    @SourceSchema = N'tutorial', @SourceName = N'notebook_customers',
    @TargetSchema = N'tutorial', @TargetName = N'notebook_customers',
    @SourceCustomSelect = NULL,
    @CustomNotebookName = 'NB_USER_EXTRACT_CUSTOMERS',
    @FileName = N'notebook_customers', @FilePath = N'tutorial',
    @FileType = N'parquet', @IsIncremental = 0,
    @IsIncrementalColumn = NULL, @PrimaryKeys = N'CustomerId';
```

Keep the notebook in the same Code workspace as `NB_FMD_PROCESSING_LANDINGZONE_MAIN`. Record all three returned layer IDs.

## 4. Run and verify

Inspect `execution.vw_LoadSourceToLandingzone` for `SourceName = 'notebook_customers'`; expect `NOTEBOOK` for both types and the exact custom notebook name. Run `PL_FMD_LOAD_ALL` with the Data workspace and the entity's schedule group.

The parent invokes your notebook **once per selected entity**, passing the output location and audit context. Do not independently iterate all landing-zone metadata or combine multiple entity outputs into one file. This tutorial uses one dedicated extractor; a reusable extractor must still honor the per-entity contract.

Verify the supplied Landing Zone Parquet output, successful notebook audit rows and three current, non-deleted Silver keys. Target naming follows `Tables/<Namespace>/tutorial_notebook_customers` on a schema-enabled lakehouse. Use the verification pattern from [the ingestion tutorial](./03-ingest-a-table.md#5-verify-the-result) with this table name.

## Keep the customization safe

`NB_USER_EXTRACT_CUSTOMERS` is outside the upstream item manifest. Store it in Git or export it and promote it with your own CI/CD. The copied template is not automatically refreshed when FMD upgrades; review contract changes before upgrading it.

For custom cleansing rather than extraction, use `NB_FMD_CUSTOM_DQ_CLEANSING` and [cleansing rules](../11-data-cleansing-framework/02-rules-and-functions.md). See [customization FAQ](../12-faq/01-customizations-and-upgrades.md).

Sources: framework template/orchestrator at `2ac7246`; [edkreuk/FMD_FRAMEWORK#226](https://github.com/edkreuk/FMD_FRAMEWORK/discussions/226), [edkreuk/FMD_FRAMEWORK#177](https://github.com/edkreuk/FMD_FRAMEWORK/discussions/177).
