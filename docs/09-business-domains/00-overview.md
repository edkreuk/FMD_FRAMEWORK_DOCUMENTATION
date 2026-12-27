---
title: "Business Domains overview"
description: "Separate domain-owned Gold, code, semantic models and reporting from the shared FMD integration core, with Finance and Sales examples."
---

# Business Domains

FMD's integration core ingests source data into Landing Zone, Bronze and Silver. Business Domains consume that shared Silver foundation and own business-specific Gold data, transformation code, semantic models and reporting. They are a separate deployment and ownership boundary, not another core ingestion stage.

1. **Overview** (this page): the boundary between integration and business consumption.
2. [Create OneLake shortcuts in Gold](./01-onelake-shortcuts.md): reference Silver tables without copying them.
3. [Create Materialized Lake Views](./02-materialized-lake-views.md): persist the result of a SparkSQL `SELECT` as facts and dimensions.
4. [Domain architecture](./03-domain-architecture.md): workspaces, access control and the shared-Silver model.
5. [Deploy Business Domains](./04-deploy-business-domains.md): configure and run `NB_SETUP_BUSINESS_DOMAINS`.
6. [Finance and Sales example](./05-finance-and-sales.md): two domain teams consuming the same integration foundation.

## FMD integration versus Business Domains

| Responsibility | FMD integration core | Business Domains |
| --- | --- | --- |
| Data | Landing Zone files, Bronze current state, Silver history | Domain Gold facts/dimensions and Silver shortcuts |
| Code | Shared `PL_FMD_*` ingestion, loaders, cleansing and DQ | Domain notebooks, transformation/refresh pipelines and variables |
| Configuration | Integration metadata, pending work and audit database | Domain deployment settings and `VAR_GOLD_*` libraries |
| Consumers | Data engineering and operations | Finance/Sales model authors, report users and apps |
| Deployment | `NB_SETUP_FMD.ipynb` | `NB_SETUP_BUSINESS_DOMAINS.ipynb` |

Deploy integration first and load Silver. Then deploy the domains, configure their shortcuts and create their business models. Domain provisioning does not automatically deliver production-ready Finance/Sales reports, apps or data agents.

## Shortcut or materialized lake view

| | OneLake shortcut | Materialized Lake View |
| --- | --- | --- |
| What it is | A reference to a Silver table | A persisted SparkSQL result, refreshed by Fabric |
| Data copied | No | Yes |
| Use when | Gold needs the Silver table as is | Gold needs shaped facts and dimensions |

A typical Business Domain starts with shortcuts and adds materialized lake views where Silver is not enough. The domain model itself is described in [Domain architecture](./03-domain-architecture.md).
