---
name: audit-dependabot
description: Audit a Dependabot PR, fix confirmed regressions, and flag relevant upstream changes.
---

Audit the Dependabot update named in the user's request.

1. Use the supplied PR number or URL, or find the PR for the current branch. Confirm the checkout before editing. Preserve existing work; do not commit, push, or merge.
2. Review the PR diff and the relevant failing CI blocks using the output limits in `AGENTS.md`. Check manifest and lockfile changes across workspaces, including transitive churn, duplicate versions, peer dependencies, patches and overrides, and runtime, browser, or native toolchain requirements. Compare with the base branch when a failure may predate the update.
3. Read upstream release notes for the full version range, including notes omitted from the PR. Trace relevant changes to actual app usage. Separate fixes we get automatically, behavior or security changes we need to verify, and optional features. Check advisories for affected dependencies and flag unexpected sources or install scripts before running them.
4. Fix confirmed regressions with the smallest scoped change. Use the repo's package manager to update the lockfile. Do not mask failures with casts, skipped tests, or broad overrides. Recommend splitting or deferring a bump if it cannot be verified independently.
5. Verify an immutable install where supported, then run affected typechecks, lint, tests, and builds. For runtime, bundler, or native updates, check affected browser or device flows and production builds; follow repository limits on local builds. Do not treat skipped CI jobs as passing.
6. Report blockers, fixes, upstream links, checks actually run, and what still needs verification before merge. Include a **Worth adopting** section: rank the new features or APIs that would improve a real app workflow or replace an existing workaround. For each, cite the release note, name the affected app area, and explain the benefit, smallest useful change, and any platform or offline trade-offs. Say if nothing is worth adopting. Keep optional adoption out of the dependency PR unless asked.
