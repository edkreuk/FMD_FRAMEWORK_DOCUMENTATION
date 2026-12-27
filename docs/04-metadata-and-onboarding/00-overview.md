---
title: "Metadata and onboarding overview"
description: "The three FMD configuration schemas (integration, execution, logging) and the flow to onboard, cleanse, validate and schedule a source entity."
---

# Metadata and onboarding

Everything FMD loads is described by metadata. This section covers the configuration database, the sources it can load from and how to onboard and schedule an entity. Its pages:

1. **Overview** (this page): the three schemas and the onboarding flow.
2. [Data model reference](./01-data-model.md): every table and column in `integration`, `execution` and `logging`.
3. [Supported sources](./02-supported-sources.md): the nine source families.
4. [Register a new source entity](./03-add-an-entity.md): onboard one table end to end.
5. [Schedule the load](./04-schedule-the-load.md): FMD ships no trigger, so you create one.
6. [Ingest OneLake tables](./05-onelake-tables.md): source binding, metadata and connector limitations.
7. [Custom extraction notebooks](./06-custom-extraction-notebooks.md): onboarding and the template contract.
8. [Bulk onboarding and CSV smoke test](./07-bulk-onboarding.md): SQL object discovery and demo loading.

## The three schemas

| Schema | Purpose |
| --- | --- |
| `integration` | What to load: connections, data sources, landing-zone, Bronze and Silver entities, cleansing and data quality rules. |
| `execution` | What to load next and how far the load got, exposed through views and stored procedures. |
| `logging` | What happened: pipeline, copy activity and notebook audit records. |

## Onboarding flow

```mermaid
flowchart LR
    A["Create connection<br/>in Fabric"] --> B["Register the source<br/>system"]
    B --> C["Register the entity<br/>(landing zone, Bronze, Silver)"]
    C --> D["Optional: cleansing<br/>and data quality rules"]
    D --> E["Schedule<br/>PL_FMD_LOAD_ALL"]
```

1. Check that your source is in [Supported sources](./02-supported-sources.md).
2. Insert the metadata as described in [Register a new source entity](./03-add-an-entity.md).
3. Optionally attach [cleansing](../11-data-cleansing-framework/01-overview.md) and [data quality](../10-data-quality-framework/01-overview.md) rules.
4. Create a schedule, see [Schedule the load](./04-schedule-the-load.md) and [Schedule groups](../06-schedule-groups/01-schedule-groups.md).
