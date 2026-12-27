---
title: "Example: Finance and Sales Business Domains"
description: "A shared FMD integration foundation feeding separate Finance and Sales Gold, code, semantic and reporting workspaces through Silver shortcuts."
---

# Finance and Sales example

This example separates a **shared integration domain** from two **business-owned domains**. FMD ingests and validates source data once; Finance and Sales each interpret that Silver data in their own Gold model.

![Integration foundation feeding Finance and Sales Business Domains, with domain-specific Azure resources](../img/business-domains-finance-sales.png)

The supplied architecture illustrates the wider target estate. Azure resource groups, Key Vaults, capacities and capacity reservations on the right are **outside FMD provisioning**. Domain data agents and apps are optional user-delivered artifacts, not automatically created business solutions.

## Shared foundation, separate consumers

```mermaid
flowchart LR
    subgraph CORE["FMD integration foundation"]
        LZ["Landing Zone"] --> BR["Bronze"] --> SI["Silver"]
        CODE["Shared ingestion pipelines<br/>loaders, cleansing and DQ"]
        META["Configuration and audit database"]
        META -.-> CODE
        CODE -.-> LZ
    end
    subgraph FIN["Finance Business Domain"]
        FG["Gold<br/>Silver shortcuts + Finance facts/dimensions"]
        FC["Code<br/>Finance notebooks, pipelines and variables"]
        FS["Semantic models<br/>optional data agent"]
        FR["Finance reports and app"]
        FC -.-> FG
        FG --> FS --> FR
    end
    subgraph SALES["Sales Business Domain"]
        SG["Gold<br/>Silver shortcuts + Sales facts/dimensions"]
        SC["Code<br/>Sales notebooks, pipelines and variables"]
        SS["Semantic models<br/>optional data agent"]
        SR["Sales reports and app"]
        SC -.-> SG
        SG --> SS --> SR
    end
    SI -->|"OneLake shortcuts"| FG
    SI -->|"OneLake shortcuts"| SG
```

Shortcuts reference Silver without another ingestion copy. Gold transformations/MLVs persist their results and have their own refresh lifecycle.

## Example domain responsibilities

The following model names are illustrative, not shipped Finance/Sales seed assets:

| Component | Finance | Sales |
| --- | --- | --- |
| Selected Silver inputs | Invoices, payments, account master data | Customers, orders, order lines, products |
| Gold facts | `FactInvoice`, `FactPayment` | `FactSales`, `FactOrderLine` |
| Gold dimensions | `DimAccount`, `DimCustomer`, `DimDate` | `DimCustomer`, `DimProduct`, `DimDate` |
| Business logic | Fiscal periods, aging and reconciliation | Revenue definitions, order status and product performance |
| Semantic/reporting | Finance measures and authorized reporting | Sales measures and authorized reporting |
| Ownership | Finance engineering/modeling team | Sales engineering/modeling team |

Shared inputs such as Customer can be referenced by both domains, while each domain maintains its own business measures. Do not duplicate core extraction merely because both teams need the same source table.

## Workspace layout

Each domain/environment has **Data, Code, Semantic and Reporting** workspaces. With Finance and Sales across development and production, the reviewed notebook's default layout creates sixteen domain workspaces (two domains × two environments × four workspace types), in addition to the integration estate.

Actual names follow the notebook's naming/postfix configuration. A Finance Data workspace and a Sales Data workspace can each contain an item named `LH_GOLD_LAYER`; their workspace/item IDs are different and must be bound independently.

## Implementation sequence

1. Use `NB_SETUP_FMD` to provision integration and load the required Silver entities.
2. Use [domain setup](./04-deploy-business-domains.md) with `business_domain_names = ["FINANCE", "SALES"]`.
3. Configure each domain's roles and `VAR_GOLD_SHORTCUTS_FMD`; create the selected Silver shortcuts in that domain's Gold lakehouse.
4. Define and refresh domain facts/dimensions using MLVs or user-owned transformation notebooks.
5. Build semantic models and reports, then publish apps/data agents if needed with your own delivery process.
6. Test access as Finance and Sales consumers. Shortcut visibility alone does not prove authorization to underlying Silver data.

## Boundaries to preserve

Integration schedules and DQ remain with the FMD operators. Finance and Sales own their Gold refreshes and report delivery. Do not add business-specific joins into the shared Bronze/Silver loaders merely to serve one domain.

Capacity placement and Key Vault/resource-group design can vary by domain, but the diagram does not require dedicated capacity per domain. Provision Azure resources separately and document their ownership, costs and access policies.
