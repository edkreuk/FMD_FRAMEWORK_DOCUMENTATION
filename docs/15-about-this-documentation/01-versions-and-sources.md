---
title: "Versions and sources"
description: "Which FMD_FRAMEWORK commits and releases these docs are checked against, how version-specific behavior is labeled, and notes for contributors."
---

# Versions and sources

These pages document [github.com/edkreuk/FMD_FRAMEWORK](https://github.com/edkreuk/FMD_FRAMEWORK). The framework code is the source of truth. If a page and the code disagree, the code wins, unless the page says Microsoft Learn disagrees with the code about what Fabric does, in which case Learn wins.

## What the docs are checked against

| Reference | Upstream commit | Used for |
| --- | --- | --- |
| Baseline | `b5fb08e69b554a1df5e6eca2ba2afdf8505fcd18` | Core pages: architecture, data model, pipelines, notebooks, logging |
| Walkthrough run | `1ba797481b5c1439b9274df86e8387e77137360f` | The deployment tutorial, executed against a live tenant |
| Onboarding, taskflow, load modes | `2ac724670f8cbb6259c34c1edac586a5c77c67dd` | Wiki-derived guidance on those topics |
| Latest reviewed `main` | [`487e6d18e2e6535bb886bc113d723ee5c3a8bd5d`](https://github.com/edkreuk/FMD_FRAMEWORK/commit/487e6d18e2e6535bb886bc113d723ee5c3a8bd5d) | Schedule groups and related data-model and pipeline notes |

The newest commit any page is checked against is `487e6d1`. At the time of writing upstream `main` was at `6cd6fee0c1babee8d2b29b67fa872003820e8dce`, six commits ahead of it, and upstream had published releases `2026.11` and `2026.12` after `2026.07`. Those later changes have not been reviewed against these pages, so treat any behavior they touch as unverified.

Each page ends with `Source:` lines that name the files and commit it was checked against. Those lines override the table above for that page.

## How version-specific behavior is labeled

- `2026.07` is the release the docs name when they describe released behavior. It was published on 2026-07-08.
- "Up to and including `2026.07`" marks behavior that later upstream changes have since replaced.
- "On `main`" marks behavior that is not in `2026.07`. It links the upstream pull request that introduced it.
- A pull request number marks a defect or change and links to its upstream record.

To find the documentation that matches a release, check out that tag of the framework (`git checkout 2026.07`) and read `Readme.md` and the source it names, or read the release notes under [Releases](https://github.com/edkreuk/FMD_FRAMEWORK/releases). The [upgrade page](../03-deployment-and-configuration/03-upgrade-the-framework.md) explains how to pin the release you deploy from.

## Contributing to these docs

This section is about the documentation, not the framework code. For code changes, use the [FMD_FRAMEWORK repository](https://github.com/edkreuk/FMD_FRAMEWORK).

The full rules are in `public-site/CONTRIBUTING.md` of the tooling repository, which is published as `CONTRIBUTING.md` in the public documentation repository. In short:

1. **Find the source.** Pages live in `content/docs/`, in numbered section folders such as `05-pipelines-and-notebooks/`. A page has a `title` and `description` in its front matter, one `#` heading, and relative `.md` links to other pages. Put a new page in the section that fits and list it from that section's overview page.
2. **Check the claim against the framework.** State only what the code or a release shows. Name the file, commit or pull request, say whether behavior is in `2026.07` or only on `main` (see above), and end the page with a `Source:` line. Put placeholders such as `<WORKSPACE_ID>` in examples, never real identifiers or credentials.
3. **Branch and keep it focused.** Branch from the latest `main` (the contributing guide suggests `docs/<topic>` or `fix/<issue>`), and keep one topic per pull request.
4. **Check it locally.** From `public-site/`, run `npm ci`, then `npm run start` to preview, and `npm run validate` (markdownlint, then `npm run build`). The build throws on broken links. Existing pages already trip some markdownlint rules (line length, multiple `#` headings), so judge a failure by whether your own change added it. To regenerate the public output from the repository root, run `npm run generate:docs`.
5. **Open a pull request against `main`** that says what changed, why, and how you checked it. A maintainer reviews it and may ask for technical corrections, move the content to another section or decline it. Merged changes are published to the public site through an automation pull request, which a maintainer reviews and merges (see `FMD_PRIVATE_PUBLIC_REPOSITORY_TUTORIAL.md`).

Do not submit credentials, customer data, private roadmap items or content you have no right to contribute. Report security concerns privately, as the contributing guide describes.

## Notes for contributors to FMD itself

The former wiki's implementation guidance is incorporated into these version-controlled pages. The onboarding, taskflow and load-mode additions were reviewed against framework commit `2ac7246`; older baseline pages retain their own version-specific citations.

The configuration database deploys from `src/SQL_FMD_FRAMEWORK.SQLDatabase/SQL_FMD_FRAMEWORK.dacpac`, which is the only file in that item folder. The `.sql` files under `src/Config_Database/` are the sources of the `.sqlproj` that builds it. A pull request that changes only a `.sql` file changes nothing in a deployment until the dacpac is rebuilt.

Source: `Readme.md`, `src/`, `src/Config_Database/`, `config/lakehouse_deployment.json` @ b5fb08e
