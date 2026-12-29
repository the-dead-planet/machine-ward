# Machine Ward

Offline-first map and route toolkit for creators. Preserve account-free device persistence. Never commit secrets or `.env` files. Run Yarn from the repository root.

## Context

Start with the affected code and callers. Before editing or reviewing, read only the applicable files in `docs/agents/rules/` once per task:

| Scope | Rule |
|---|---|
| Abstraction design, shared behavior, code placement, imports, gears, hooks or dependencies | [architecture](docs/agents/rules/architecture.mdc) |
| TypeScript, JavaScript, CSS or JSON | [code style](docs/agents/rules/code-style.mdc) |
| State, subscriptions or derived values | [state management](docs/agents/rules/state-management.mdc) |
| UI, styling, design system or Storybook | [UI conventions](docs/agents/rules/ui-conventions.mdc) |
| Test additions, changes or reviews | [testing](docs/agents/rules/testing.mdc) |
| Noun Project icons | [icon generation](docs/agents/rules/noun-project-icons.mdc) |

Use existing helpers. Keep changes focused and documentation concise; link to the authoritative rule instead of repeating it. Ask only about genuine behavioral ambiguity.

## Delegation

Handle quick questions, single searches and routine checks directly. For substantial independent work, delegate once to `explore` for research or `general` for bounded implementation using the user's configured models. Give scope, goal and checks; request brief findings with file references. Reuse the child for follow-ups. Keep architectural decisions, risky changes and final verification with the primary agent.

## Verification

- Batch related edits, review the final diff once and run `git diff --check`. For docs/config, validate relevant syntax and links.
- For code, run affected `yarn typecheck:web`, `yarn typecheck:mobile:once` or `yarn typecheck:scripts`, plus `yarn lint:cache` (`yarn lint` after tooling changes). For behavior changes, run focused tests and relevant browser/device checks.
- `yarn check:all` covers lint, typechecks and unit tests. `yarn check:mobile` covers mobile typechecks and common/mobile unit tests. Skip overlapping checks; repeat only failures or checks invalidated by edits.
- Before calling a web PR ready, run all affected [browser suites](docs/CONTRIBUTING.md#web-checks-and-ci-parity) without `--spec`. Shared layout affects app and gear suites. `yarn check:web` requires app and Storybook servers on 3000 and 6006.
- Avoid long Android builds in agent sessions. Ask the user to run `yarn build:mobile` and share the first error block if it fails.

## Output budget

Run verbose commands via `yarn agent:check <command> [args...]`, e.g. `yarn agent:check yarn lint:cache`. It returns the exit code and a temporary log path, reused for identical invocations.

For CI, identify failed jobs/steps first. Save only the relevant job's failures with `yarn agent:check gh run view --job <job> --log-failed`. Never stream full logs, passing test lists or generated bundles.

On success, leave logs unread. Warnings are non-blocking; inspect only on request. On failure, limit search matches and line lengths, then read only the relevant error block. Report material findings, blockers and verification gaps briefly.
