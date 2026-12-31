---
title: "Versions and sources"
description: "Who wrote these docs, which FMD_FRAMEWORK commits and releases they are checked against, how version-specific behavior is labeled, and how to contribute."
---

# Versions and sources

These pages document [github.com/edkreuk/FMD_FRAMEWORK](https://github.com/edkreuk/FMD_FRAMEWORK). The framework code is the source of truth: if a page and the code disagree, the code is right. The one exception is when a page notes that Microsoft Learn describes Fabric behavior differently from the code; then Learn is right about Fabric.

## Credits

- **Erwin de Kreuk** created and maintains FMD and these docs.
- **Matthias** created the first version of the documentation, generated with AI from the framework code.
- **The community** helps keep the docs accurate and current. See all contributors on [GitHub](https://github.com/edkreuk/FMD_FRAMEWORK/graphs/contributors).

## What the docs are checked against

| Reference | Upstream commit | Used for |
| --- | --- | --- |
| Baseline | `b5fb08e69b554a1df5e6eca2ba2afdf8505fcd18` | Core pages: architecture, data model, pipelines, notebooks, logging |
| Tutorial deployment | `1ba797481b5c1439b9274df86e8387e77137360f` | The first-deployment tutorial, run against a live tenant |
| Onboarding, taskflow, load modes | `2ac724670f8cbb6259c34c1edac586a5c77c67dd` | Guidance on those topics, carried over from the former wiki |
| Latest reviewed `main` | [`487e6d18e2e6535bb886bc113d723ee5c3a8bd5d`](https://github.com/edkreuk/FMD_FRAMEWORK/commit/487e6d18e2e6535bb886bc113d723ee5c3a8bd5d) | Schedule groups and related data-model and pipeline notes |

Each page ends with `Source:` lines naming the files and commit it was checked against. For that page, those lines take precedence over the table above.

### Review status

Releases `2026.11` and `2026.12` were published after `2026.07` and have not yet been reviewed against these pages. Where a page describes behavior those releases may have changed, treat it as unverified, and [let us know](https://github.com/edkreuk/FMD_FRAMEWORK/issues) if you spot a difference.

## How version-specific behavior is labeled

- **`2026.07`** is the release the docs refer to for released behavior. It was published on 2026-07-08.
- **"Up to and including `2026.07`"** marks behavior that has since changed.
- **"On `main`"** marks behavior that is not in `2026.07`, with a link to the pull request that introduced it.
- **A pull request number** links to the upstream change or fix.

To read the documentation for a specific release, check out that tag of the framework (`git checkout 2026.07`) and read `Readme.md`, or read the [release notes](https://github.com/edkreuk/FMD_FRAMEWORK/releases). The [upgrade page](../03-deployment-and-configuration/03-upgrade-the-framework.md) explains how to pin the release you deploy.

## Contributing to these docs

Contributions are welcome, from fixing a typo to adding a new page. This section covers the documentation; for changes to the framework itself, use the [FMD_FRAMEWORK repository](https://github.com/edkreuk/FMD_FRAMEWORK).

**Small fixes:** select **Edit this page** at the bottom of any page and open a pull request.

**Larger changes:**

1. **Find the page.** Pages are in `content/docs/`, in numbered section folders such as `05-pipelines-and-notebooks/`. Each page has a `title` and `description` in its front matter, one `#` heading and relative `.md` links. List a new page on its section's overview page.
2. **Check against the code.** Describe only what the code or a release shows, say whether behavior is in a release or only on `main`, and end the page with a `Source:` line. Use placeholders such as `<WORKSPACE_ID>`, never real identifiers or credentials.
3. **Preview locally.** From `public-site/`, run `npm ci`, `npm run start` to preview and `npm run validate` to lint and build. The build fails on broken links.
4. **Open a pull request against `main`**, one topic per pull request, explaining what changed and how you checked it.

The full guidelines are in [CONTRIBUTING.md](https://github.com/edkreuk/FMD_FRAMEWORK/blob/main/CONTRIBUTING.md). Do not submit credentials, customer data or content you do not have the right to share, and report security concerns privately as described there.

## Notes for contributors to FMD itself

The configuration database deploys from `src/SQL_FMD_FRAMEWORK.SQLDatabase/SQL_FMD_FRAMEWORK.dacpac`, the only file in that item folder. The `.sql` files under `src/Config_Database/` are the sources of the `.sqlproj` that builds it. A pull request that changes only a `.sql` file has no effect on a deployment until the dacpac is rebuilt.

Source: `Readme.md`, `src/`, `src/Config_Database/`, `config/lakehouse_deployment.json` @ b5fb08e
