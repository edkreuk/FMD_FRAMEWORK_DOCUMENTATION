---
title: "Gold layer overview"
description: "How to populate a Business Domain Gold lakehouse from FMD Silver, and when to use OneLake shortcuts versus materialized lake views."
---

# Gold layer

FMD's core stops at Silver. A Business Domain adds a Gold lakehouse on top. This section shows how to populate it. Its pages:

1. **Overview** (this page): the two techniques and when to use each.
2. [Create OneLake shortcuts in Gold](./01-onelake-shortcuts.md): reference Silver tables without copying them.
3. [Create Materialized Lake Views](./02-materialized-lake-views.md): persist the result of a SparkSQL `SELECT` as facts and dimensions.

## Shortcut or materialized lake view

| | OneLake shortcut | Materialized Lake View |
| --- | --- | --- |
| What it is | A reference to a Silver table | A persisted SparkSQL result, refreshed by Fabric |
| Data copied | No | Yes |
| Use when | Gold needs the Silver table as is | Gold needs shaped facts and dimensions |

A typical Business Domain starts with shortcuts and adds materialized lake views where Silver is not enough. The domain model itself is described in [Business Domains and the Gold layer](../02-architecture/02-business-domains.md).
