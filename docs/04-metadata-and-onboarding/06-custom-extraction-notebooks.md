---
title: "Integrate a custom extraction notebook"
description: "Copy the FMD custom notebook template, register NOTEBOOK metadata and implement the output_dataframe and watermark contract."
---

# Integrate a custom extraction notebook

Use a custom extraction notebook for sources requiring your own Python/Spark logic. This is a **Landing Zone extractor**, not the custom cleansing extension or a replacement for the Bronze/Silver loaders.

Follow [the custom notebook tutorial](../01-getting-started/05-custom-extraction-notebook.md) for a runnable synthetic example; see [the customization FAQ](../12-faq/01-customizations-and-upgrades.md) for existing pipelines and setup overwrites.

## Workflow

```mermaid
flowchart TD
    A["Copy NB_FMD_CUSTOM_NOTEBOOK_TEMPLATE<br/>to a new notebook name"] --> B["Implement source extraction<br/>Preserve parameters, audit and exit contract"]
    B --> C["Register NOTEBOOK connection and data source<br/>Reuse existing metadata when present"]
    C --> D["Register entity with CustomNotebookName<br/>Verify keys and schedule-group membership"]
    D --> E["Run PL_FMD_LOAD_ALL<br/>with the Data workspace and schedule group"]
    E --> F["NOTEBOOK extraction route<br/>NB_FMD_PROCESSING_LANDINGZONE_MAIN"]
    F --> G["Custom notebook receives parameters<br/>and LastLoadValue"]
    G --> H["Produce Spark output_dataframe<br/>and a source-derived LoadValue"]
    H --> I["Template writes Landing Zone Parquet<br/>and returns the exit payload"]
    I --> J["FMD queues downstream work<br/>Bronze and Silver loaders process it"]
    J --> K["Verify files, records and audit trail"]
```

For incremental sources, implement watermark filtering inside your extractor. Pipeline execution, not an interactive notebook run alone, verifies the parent parameters and execution identity.

## 1. Copy the template

Copy `NB_FMD_CUSTOM_NOTEBOOK_TEMPLATE` in the Code workspace to a new notebook name. Do not edit the deployed template: setup overwrites it on redeployment. Preserve its parameter cell, auditing, output write and exit payload; replace only the custom-code block.

## 2. Register the source

Deployment normally creates the logical notebook connection and data source. Check before creating duplicates:

```sql
SELECT C.ConnectionId, C.Name AS ConnectionName,
       DS.DataSourceId, DS.Name AS DataSourceName
FROM integration.Connection C
JOIN integration.DataSource DS ON DS.ConnectionId = C.ConnectionId
WHERE C.Type = 'NOTEBOOK' AND DS.Type = 'NOTEBOOK';
```

If absent, use `sp_UpsertConnection` with `Type = 'NOTEBOOK'` and a logical GUID, then `sp_UpsertDataSource` with `Type = 'NOTEBOOK'`. The wiki's `CON_FMD_NOTEBOOK`, `CUSTOM_NOTEBOOK` and namespace `NB` are sample metadata names, not credentials for the external source. Configure the actual source authentication securely in your notebook/environment.

Register the entity using [Register a new source entity](./03-add-an-entity.md). Set `@CustomNotebookName` to the copied notebook's exact name, `@FileType = 'parquet'`, the target file/path and valid primary keys. Use the returned layer IDs to verify the metadata.

## 3. Implement the contract

| Value | Purpose |
| --- | --- |
| `EntityId` | Landing-zone entity being extracted |
| `WorkspaceGuid`, `TargetLakehouseGuid` | Destination for output |
| `TargetFilePath`, `TargetFileName` | Parent-supplied output location |
| `LastLoadValue` | Previous extraction watermark, where applicable |
| Audit GUIDs | Context supplied by the parent notebook/pipeline |
| `output_dataframe` | Required Spark DataFrame produced by your code |
| `LoadValue` | Next watermark returned in the exit payload |

For a smoke test only, replace the template sample with synthetic data:

```python
output_dataframe = spark.createDataFrame(
    [(1, "Example customer"), (2, "Another customer")],
    ["CustomerId", "CustomerName"],
)
```

The preserved template verifies that `output_dataframe` is a Spark DataFrame and writes overwrite-mode Parquet to the supplied OneLake destination. For incremental extraction, use `LastLoadValue` in your source request and set `LoadValue` to a source-derived boundary that includes exactly the rows retrieved. The template's current-time placeholder is not a universal safe watermark.

## 4. Run through FMD

Run `PL_FMD_LOAD_ALL` with the Data workspace and schedule group. The NOTEBOOK route invokes `NB_FMD_PROCESSING_LANDINGZONE_MAIN`, which resolves the custom notebook and returns its extraction result. Verify files, queue progress and audit records before relying on subsequent Bronze/Silver processing.

An interactive success alone does not prove the notebook works with pipeline identity, parameters or dependencies. Test through the pipeline and avoid logging secrets or raw source records.

---

Source: framework custom notebook template, landing-zone orchestrator and `PL_FMD_LDZ_COPY_FROM_CUSTOM_NB` at `2ac7246`.
