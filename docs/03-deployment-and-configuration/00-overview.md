---
title: "Deployment and configuration overview"
description: "The FMD deployment model and the order of work: prerequisites, setup notebook, variable libraries, upgrades and version differences."
---

# Deployment and configuration

This section covers installing FMD, configuring it per environment and keeping it current. Its pages:

1. **Overview** (this page): the deployment model and the order to read the pages in.
2. [Deploy FMD from nothing](./01-deploy.md): prerequisites, connections, workspaces and the setup notebook.
3. [Variable libraries](./02-variable-libraries.md): `VAR_FMD` and `VAR_CONFIG_FMD`, the environment-specific values.
4. [Upgrade the framework](./03-upgrade-the-framework.md): re-running the setup is the upgrade.
5. [Version differences](./04-version-differences.md): behaviour that differs between `2026.07` and `main`.

## Deployment model

`NB_SETUP_FMD` deploys the framework into your own workspaces. Running it again reuses workspaces/lakehouses, replaces enabled framework-managed definitions and upserts framework metadata. It does not intentionally clear lakehouse history or pending work, but it can change database objects and existing framework metadata. See [the upgrade runbook](./03-upgrade-the-framework.md) and [customization FAQ](../12-faq/01-customizations-and-upgrades.md) before rerunning it.

Environment-specific values (workspace GUIDs, database names, connection strings) are resolved through two Fabric Variable Libraries. No GUID is hard-coded in a notebook, so the same item definitions deploy to Test, Acceptance and Production unchanged.

## Order of work

1. Check the prerequisites (roles, tenant settings, capacity, workspace settings) in [Deploy FMD](./01-deploy.md).
2. Create the connections, import and configure the setup notebook, and run it.
3. Review the values in the [variable libraries](./02-variable-libraries.md).
4. Check the [version differences](./04-version-differences.md) for the release you deployed.
5. Plan how you will [upgrade](./03-upgrade-the-framework.md).

:::warning
Never delete the configuration SQL database. It holds the metadata and the audit trail. See the pitfalls in [Deploy FMD](./01-deploy.md).
:::
