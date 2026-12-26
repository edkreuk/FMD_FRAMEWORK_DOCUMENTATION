---
title: "Full and incremental loads"
description: "Understand extraction watermarks, Bronze merge and delete behavior, and Silver history before changing FMD load modes."
---

# Full and incremental loads

Load mode belongs to the landing-zone entity metadata. It controls extraction where supported and whether Bronze deletes rows absent from the incoming snapshot. See [Load flow](./01-load-flow.md) for the complete execution sequence.

| Layer | Full load | Incremental load |
| --- | --- | --- |
| Landing Zone | Extract the source snapshot | Extract changes after the stored watermark for supported sources |
| Bronze | Insert new keys, update changed payloads, delete missing keys | Insert new keys and update changed payloads; do not delete missing keys |
| Silver | SCD Type 2 history over the Bronze state | The same SCD Type 2 logic over the Bronze state |

**Bronze is not an append-only history store.** The old wiki described incremental Bronze as appending every record. Current code uses a Delta merge by `HashedPKColumn` in both modes, with `whenMatchedUpdateAll` for changed payloads. Silver is the historical layer.

## Load-mode workflow

```mermaid
flowchart TD
    A["Read entity load-mode metadata"] --> B{"IsIncremental?"}
    B -->|No| C["Extract the complete source snapshot"]
    B -->|Yes| D["Supported source extracts changes<br/>after the stored watermark"]
    C --> E["Write Landing Zone files<br/>and queue Bronze work"]
    D --> E
    E --> F["Bronze loader prepares keys and payload hashes"]
    F --> G{"Bronze table already exists?"}
    G -->|No| H["Write the initial Bronze Delta table"]
    G -->|Yes| I["Merge by HashedPKColumn<br/>Insert new keys and update changed payloads"]
    I --> J{"IsIncremental?"}
    J -->|No| K["Delete keys missing from the full snapshot"]
    J -->|Yes| L["Keep keys absent from the incoming delta"]
    H --> M["Silver cleansing and data quality"]
    K --> M
    L --> M
    M --> N["Silver initial write or SCD Type 2 merge<br/>Retain history and soft-delete removed keys"]
```

The incremental extraction branch requires connector support and a valid source filter; OneLake table copying does not apply the SQL watermark query. Both modes merge existing Bronze rows rather than appending history. Full-load deletion requires a complete snapshot, never a partial delta.

## Enable and inspect incremental extraction

Set `integration.LandingzoneEntity.IsIncremental = 1` and a supported `IsIncrementalColumn` when registering the entity. Inspect the generated lookup before scheduling:

```sql
SELECT EntityId, SourceSchema, SourceName, IsIncremental,
       IsIncrementalColumn, SourceDataRetrieval, LastLoadValue
FROM execution.vw_LoadSourceToLandingzone
WHERE WorkspaceGuid = 'ffffffff-0000-1111-2222-333333333333'
  AND ScheduleGroupName = N'Default';
```

The SQL extraction predicate uses `>` against the stored load value. Without a stored watermark it starts without that predicate. A missing incremental column does not create a valid incremental filter. Connector implementations differ; in particular OneLake table copying does not consume this SQL query.

The watermark is stored in `execution.LandingzoneEntityLastLoadValue`. Current SQL copy pipelines enqueue the file before advancing the watermark. Older revisions could advance it while queue insertion failed; review [version differences](../03-deployment-and-configuration/04-version-differences.md) before recovery.

## Full reload and recovery

Deleting one entity's watermark row, or resetting it to an earlier value, can replay extraction on a supported source. Stop overlapping schedules, identify the exact landing-zone entity and inspect queues before changing state.

Replaying extraction does **not** switch off incremental Bronze merge behavior. To reconcile source deletions, provide a complete snapshot and configure full-load mode deliberately. Never enable full-load deletion against a partial delta.

Changing load mode does not require a separate Silver implementation. Source deletions reconciled in Bronze are soft-deleted in Silver; history is retained through the SCD columns. Validate keys, counts and delete outcomes after the reload.

---

Source: framework landing-zone view and Bronze/Silver loader notebooks at `2ac7246`.
