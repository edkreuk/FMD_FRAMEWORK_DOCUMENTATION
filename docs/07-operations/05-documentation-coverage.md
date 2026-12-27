---
title: "Wiki coverage and retirement"
description: "Map all 24 FMD wiki pages to version-controlled documentation and verify publication and archival before retiring the wiki."
---

# Wiki coverage and retirement

The wiki snapshot at `e7a897386fb02880cab70b9b7c774d9dcda740d2` contains 24 Markdown pages. The table maps their implementation content to this documentation. New connector/onboarding guidance was checked against framework commit `2ac724670f8cbb6259c34c1edac586a5c77c67dd`; existing reference pages retain their own baseline citations.

## Coverage inventory

| Wiki page | Documentation destination | Disposition |
| --- | --- | --- |
| Home | [Documentation index](../index.md) | Existing entry point; removes the wiki dependency |
| Adding a new entity | [Register an entity](../04-metadata-and-onboarding/03-add-an-entity.md) | Existing stored-procedure guide |
| Business Domains | [Business domains](../09-business-domains/03-domain-architecture.md) | Existing implementation guide |
| FMD Business Domain Framework | [Business domains](../09-business-domains/03-domain-architecture.md) | Existing provisioning and workspace guidance |
| Create Materialized Lake Views (Template) | [Materialized lake views](../09-business-domains/02-materialized-lake-views.md) | Existing template and example guide |
| Create OneLake Shortcuts in Gold | [Gold shortcuts](../09-business-domains/01-onelake-shortcuts.md) | Existing implementation guide |
| Data Cleansing | [Cleansing overview](../11-data-cleansing-framework/01-overview.md), [reference](../11-data-cleansing-framework/05-data-model-reference.md) | Existing rule lifecycle, metadata and audit coverage |
| Data Cleansing: Column Split Utility | [Custom column splitting](../11-data-cleansing-framework/06-custom-column-splitting.md) | New self-contained custom recipe; not a built-in |
| Data Cleansing: Datetime Parsing Utility | [Cleansing reference](../11-data-cleansing-framework/05-data-model-reference.md#parse_datetime) | Existing parameters, examples and runtime caveats |
| Data Cleansing: Normalize Text Utility | [Cleansing reference](../11-data-cleansing-framework/05-data-model-reference.md#normalize_text) | Existing defaults and examples |
| Data Cleansing: Null-Filling Utility | [Cleansing reference](../11-data-cleansing-framework/05-data-model-reference.md#fill_nulls) | Existing type matching, defaults and examples |
| Data Integration | [Custom extractors](../04-metadata-and-onboarding/06-custom-extraction-notebooks.md), [supported sources](../04-metadata-and-onboarding/02-supported-sources.md) | New end-to-end notebook onboarding |
| Data Model | [Data model](../04-metadata-and-onboarding/01-data-model.md) | Existing table/column reference |
| Data Observability | [Logging and auditing](../08-data-observability/01-logging-and-auditing.md), [reporting](../08-data-observability/02-reporting.md) | Correct `logging` schema; reporting remains TBD |
| Data Pipelines and Notebooks | [Pipelines](../05-pipelines-and-notebooks/02-pipelines.md), [notebooks](../05-pipelines-and-notebooks/03-notebooks.md) | Existing detailed reference and screenshots |
| Data Processing | [Bulk onboarding and CSV smoke test](../04-metadata-and-onboarding/07-bulk-onboarding.md) | New dedicated guide |
| Full load versus Incremental | [Load modes](../05-pipelines-and-notebooks/04-full-and-incremental-loads.md) | New operational guide; corrects Bronze append-only claim |
| Medallion architecture | [Architecture](../02-architecture/01-architecture.md) | Existing layer responsibilities |
| Supported data sources | [Supported sources](../04-metadata-and-onboarding/02-supported-sources.md) | Existing current type/dispatch reference; avoids wiki's mismatched ADLS/SQL example |
| Taskflow | [Taskflow import](../05-pipelines-and-notebooks/05-taskflow.md) | New guide with locally hosted illustrations |
| Troubleshooting | [Deployment](../03-deployment-and-configuration/01-deploy.md), [failure diagnosis](./03-diagnose-a-failed-load.md) | Existing runbooks; trial quota rechecked against current Microsoft Learn |
| Using OneLake Tables as a Source in FMD Framework | [OneLake tables](../04-metadata-and-onboarding/05-onelake-tables.md) | New guide; corrects source binding, table naming and incremental assumptions |
| Variable Library | [Variable libraries](../03-deployment-and-configuration/02-variable-libraries.md) | Existing actual variable names and deployment behavior |
| Workspace architecture | [Architecture](../02-architecture/01-architecture.md) | Existing workspace separation and permissions |

This is a migration of useful implementation guidance, not a verbatim copy. Older screenshots, duplicated prose and inaccurate snippets are replaced by current instructions. Data Quality and Data Cleansing reporting remain in their existing sections; no new observability report or semantic model is implied.

## Before retiring the wiki

1. Merge the tooling documentation changes and complete the normal tooling-to-public publication PR.
2. Confirm the public site build succeeds and navigate the new guides, images and reference links.
3. Save an archival clone or Git bundle of the wiki repository, including its history, before disabling the wiki. Windows cannot check out its colon-containing filenames; a Git bundle can preserve the repository without a checkout.
4. Update upstream README, issue templates and any external links you control to the published documentation. Old wiki URLs are not automatically redirected by this migration.
5. Only then disable the wiki through repository settings. This documentation change does not delete or disable it.

The archive retains historical context, including superseded examples. The published site becomes the implementation reference; the archived wiki is not a second maintained documentation source.
