---
title: "Architecture overview"
description: "Design principles of the FMD integration core: metadata-driven loading, workspace boundaries, Landing Zone, Bronze, Silver and logging."
---

# Architecture

This section explains how FMD is put together: which workspace holds what, how the medallion layers relate, and how the framework is placed in an enterprise landscape. Its pages:

1. **Overview** (this page): the design principles and where each topic is covered.
2. [Architecture](./01-architecture.md): the workspace split, the medallion layers and how a configuration row becomes a pipeline run.
3. [FMD in an enterprise data landscape](./04-enterprise-integration.md): capacity, governance, security, promotion and operations.

Gold, domain deployment and business-facing consumption are documented separately in [Business Domains](../09-business-domains/00-overview.md).

## Design principles

| Principle | What it means in practice |
| --- | --- |
| Metadata-driven | Rows in the configuration database decide what is loaded. Pipelines and notebooks name no table or column. |
| Workspace is the boundary | Which workspace an item lives in decides who can edit it, who can read it and what is re-pointed on promotion. |
| Medallion layers | Landing Zone (files), Bronze (current-state Delta) and Silver (historised Delta). |
| Everything logs | Pipelines, copy activities and notebooks write start, end and failure records to the `logging` schema. |
| Core is business-agnostic | Business meaning lives in Business Domains on top of Silver, not in the core. |

## Where to go next

- The run-time behaviour is in [Load flow](../05-pipelines-and-notebooks/01-load-flow.md).
- The tables behind the metadata are in the [Data model](../04-metadata-and-onboarding/01-data-model.md).
- Deployment steps are in [Deploy FMD](../03-deployment-and-configuration/01-deploy.md).
