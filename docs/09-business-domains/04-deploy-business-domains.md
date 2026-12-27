---
title: "Deploy FMD Business Domains"
description: "Configure NB_SETUP_BUSINESS_DOMAINS to create Finance and Sales workspaces, Gold lakehouses, domain code and shortcut variables above shared FMD Silver."
---

# Deploy Business Domains

Use `setup/NB_SETUP_BUSINESS_DOMAINS.ipynb` for domain provisioning. `NB_SETUP_FMD.ipynb` deploys the integration foundation; this separate notebook deploys the business-facing workspaces above it.

This guide follows [FMD_BUSINESS_DOMAIN_DEPLOYMENT.md](https://github.com/edkreuk/FMD_FRAMEWORK/blob/main/FMD_BUSINESS_DOMAIN_DEPLOYMENT.md) and the reviewed domain setup notebook at `2ac7246`. Configuration names and available environments should be checked in the notebook revision you actually import.

## Prerequisites

- Deploy FMD integration and load the Silver tables your domains will consume.
- Have the required target-capacity permissions and tenant settings for creating Fabric items/workspaces and calling Fabric APIs.
- Use Fabric Administrator only when creating tenant-level Fabric domains; otherwise set `create_domains = False` and coordinate governance assignment with an administrator.
- Give the execution identity the necessary workspace roles and access to the source Silver data. Use Enterprise application object IDs for service principals, not app-registration object IDs.
- Identify the existing configuration workspace/database. Do not create another integration metadata database merely to add a domain.

Import the domain setup notebook into a configuration/bootstrap workspace and set its Spark session timeout appropriately; the upstream guide recommends at least one hour.

## Deployment workflow

```mermaid
flowchart TD
    A["FMD integration deployed<br/>Silver data ready"] --> B["Import NB_SETUP_BUSINESS_DOMAINS"]
    B --> C["Set Finance and Sales names<br/>capacities, roles and configuration database"]
    C --> D["Run domain provisioning"]
    D --> E["Create domain Data, Code,<br/>Semantic and Reporting workspaces"]
    E --> F["Deploy Gold lakehouse<br/>domain notebooks and variable libraries"]
    F --> G["Configure each domain's Silver shortcuts"]
    G --> H["Build and refresh business facts/dimensions"]
    H --> I["Deploy semantic models, reports and apps<br/>through your domain delivery process"]
```

## 1. Configure Finance and Sales

In the existing settings cells, set:

```python
business_domain_names = ["FINANCE", "SALES"]
create_domains = False  # use True only with the required Fabric Administrator role
configuration_database_workspace = "INTEGRATION CONFIG"
configuration_database_name = "SQL_INTEGRATION_FRAMEWORK"
lakehouse_schema_enabled = True
overwrite_variable_library = False  # preserve existing domain values on a rerun
```

Replace workspace/database names with your actual integration configuration. Set capacity values using the names present in your notebook. The upstream deployment article illustrates `capacity_name_dvlm`; the reviewed notebook's environment configuration uses `capacity_name_business_domain_dvlm` and `capacity_name_business_domain_prod`. Do not paste a capacity variable name without checking where your notebook reads it.

Review `business_domain_deployment` and its environment list. The reviewed notebook creates development and production sets; reduce or extend them deliberately rather than assuming one domain equals only four workspaces.

## 2. Set workspace roles

Configure `workspace_roles_data_business_domain`, `workspace_roles_code_business_domain` and `workspace_roles_reporting_business_domain` with your Entra groups/identities. Semantic and Reporting reuse the reporting role list in the reviewed setup.

Separate Finance and Sales authoring/access responsibilities. Shared Silver access still needs explicit authorization; a shortcut is not an independent security grant. See [domain architecture](./03-domain-architecture.md).

## 3. Run and inspect the deployment

For each domain/environment, expect a Data workspace containing `LH_GOLD_LAYER`, a Code workspace with the domain notebook templates and `VAR_GOLD_*` libraries, and Semantic/Reporting workspaces for your domain artifacts.

The reviewed Code manifest includes `NB_CREATE_SHORTCUTS`, `NB_MLV_EXAMPLE`, `NB_MLV_DEMO_GOLD`, `NB_CREATE_DIMDATE` and `NB_LOAD_GOLD`. It is not the core `PL_FMD_*` ingestion manifest.

Rerunning setup can replace manifest-managed domain code and, when enabled, variable values. Export/version domain customizations and compare manifests before rerunning. Store user-owned transformations/pipelines under separate names outside the shipped manifest.

## 4. Bind domain Gold to integration Silver

Configure `VAR_GOLD_SHORTCUTS_FMD` separately in each domain Code workspace:

| Variable | Meaning |
| --- | --- |
| `SourceWorkspaceId`, `SourceLakehouseId` | Domain Gold workspace/lakehouse where the shortcut is created |
| `SourceSchema` | Schema inside domain Gold |
| `Shortcut_TargetWorkspaceId`, `Shortcut_TargetLakehouseId` | Shared integration Silver workspace/lakehouse being referenced |
| `Shortcut_TargetSchema` | Silver schema holding the selected tables |

The naming is counterintuitive: `Source*` means shortcut location in Gold, and `Shortcut_Target*` points to Silver. Do not set both domains to the same Gold item ID.

Then [create the shortcuts](./01-onelake-shortcuts.md) and [materialized lake views](./02-materialized-lake-views.md). Choose only the tables each domain needs.

## 5. Verify and deliver domain artifacts

Confirm workspace roles, Gold item IDs, readable shortcut data and refresh results before building semantic models/reports. Validate Finance and Sales independently and check that one team's refresh does not modify the other's Gold tables.

The wider architecture can include data agents, Power BI apps and domain-specific Azure resources. Creating workspaces/templates does not deploy all those components. Their configuration, security and delivery belong to your domain implementation.

See [the Finance and Sales overview](./05-finance-and-sales.md) for the resulting architecture.
