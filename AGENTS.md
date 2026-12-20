# Agent Instructions

## Project

The Dead Planet's Machine Ward is an offline-first and no-account-first map and route toolkit for content creators.

The workspace root is `/`; `package.json` and Yarn commands live there.

## Commands

| Command | Description |
|---------|-------------|
| `yarn dev:web` | Start web dev server (port 3000, HMR) |
| `yarn build:web` | TypeScript check + production Rspack build |
| `yarn test:all` | Run all unit tests (Mocha + Jest) |
| `yarn check:all` | Lint, all typechecks and unit tests; excludes browser/device tests |
| `yarn check:mobile` | All mobile typechecks plus common and mobile unit tests |
| `yarn test:web` | Run web unit tests |
| `yarn test:mobile` | Run mobile unit tests |
| `yarn test:gear` | Test a specific gear (pass name) |
| `yarn test:e2e:web:dev` | Cypress E2E against localhost |
| `yarn test:e2e:ui:web --browser chrome` | UI Cypress suite against Storybook on port 6006; also run with `--browser firefox` |
| `yarn check:web` | CI-equivalent web checks; app on port 3000 and Storybook on port 6006 must be running |
| `yarn dev:mobile` | Start mobile dev (Android) |
| `yarn typecheck:web` | TypeScript check for web packages (exits) |
| `yarn typecheck:mobile` | Mobile TypeScript check in watch mode; stop after it reports zero errors |
| `yarn typecheck:mobile:once` | One-shot app, UI, apparatus and gear mobile checks |
| `yarn typecheck:scripts` | Typecheck repository scripts, including CommonJS test helpers |
| `yarn lint:cache` | Local ESLint check; errors block, warnings do not |
| `yarn dev:ui:web` | Start Storybook for web UI |
| `yarn generate:gear <name>` | Scaffold a new gear from `.templates/` |
| `yarn add:gear <name> <platform> <pkg>` | Add a dependency to a gear package |

## Architecture

Yarn workspace monorepo. See [the architecture rules](docs/agents/rules/architecture.mdc) for package responsibilities and import direction.

### Gears (features)
Each feature is a pluggable Gear with `common/`, `web/`, and/or `mobile/` packages. Gears implement `Gear` from `@the-dead-planet/machine-ward-apparatus-common`.

Generate with `yarn generate:gear <name>` from `/`.

### Machine Ward hooks
- **Web** (`app-web`, `gears/*/web`): use `useWebMachineWard()` from `@web-apparatus`
- **Mobile** (`app-mobile`, `gears/*/mobile`): use `useMobileMachineWard()` from `@mobile-apparatus`
- **Common** (`apparatus/common`): use `useMachineWard()`; platform hooks are forbidden

## Documentation

The authoritative UI design and implementation guidance lives in Storybook MDX under `ui/web/src/design-system/`; start with `Overview.mdx` and its linked foundation pages.

Keep documentation concise and scannable: one authoritative home per rule, links instead of repetition, and tables for specifications.

- For UI components, styles, or stories, follow the [UI conventions](docs/agents/rules/ui-conventions.mdc).
- For state ownership or derived state, follow the [state management rules](docs/agents/rules/state-management.mdc).
- Before changing Noun Project icons, follow the [icon generation rules](docs/agents/rules/noun-project-icons.mdc).

## Check output and agent context

- Run verbose commands through `yarn agent:check <command> [args...]`, e.g. `yarn agent:check yarn lint:cache` or `yarn agent:check yarn test:mobile`. It prints the temporary log path and returns the command's exit code. Repeating the same invocation overwrites the log.
- On success, stop. Do not read the log or investigate warnings unless requested. On failure, search the saved log for the first relevant error, limiting matches and line length. Read only the failing block. Never load a full log, passing test list, or generated bundle.
- For GitHub Actions, list failed job and step names first. Save only the relevant job's failed steps with `yarn agent:check gh run view <run> --job <job> --log-failed`. Do not stream `--log` or download all artifacts.
- Run each necessary check once after related edits. Use the narrowest script that covers the change; skip checks already covered by an aggregate. Repeat only failed or newly affected checks. Report failures and missing verification briefly.

## Workflow and verification

- Read relevant code and guidance; reuse context instead of rereading unchanged files or revisiting settled decisions. Ask only about genuine behavioral ambiguity.
- Batch cohesive changes and review the final diff once. Adjacent cleanup is worthwhile only when it materially improves consistency.
- For test additions, reviews, and reductions, follow [the testing rules](docs/agents/rules/testing.mdc); preserve meaningful regression coverage rather than targeting a test count.
- Verify proportionally to the change:

| Change | Checks |
|--------|--------|
| Runtime behavior or rendering | Affected typechecks, focused tests, `yarn lint`, and `git diff --check`; browser/device checks when relevant |
| Types or mechanical renames | Affected typechecks, `yarn lint`, and `git diff --check`; tests when runtime behavior may be affected |
| Documentation or agent instructions | Relevant parsing/compilation and `git diff --check` |

- Use `yarn lint:cache` for local lint checks, or `yarn lint` after changing lint rules, plugins or dependencies.
- Before calling a web PR ready, run every affected browser suite without a `--spec` filter. Shared app layout changes affect both the app and gear suites; see [CI build modes](docs/CONTRIBUTING.md#web-checks-and-ci-parity) when reproducing failures.
- Report discoveries, blockers, and major phase changes; stop when the task and checks are complete.
- Follow the VS Code formatting guidance in [the code style rules](docs/agents/rules/code-style.mdc); avoid reformatting untouched lines.

## Delegation

Handle quick questions, single searches, and routine checks directly. When a self-contained task would otherwise require substantial context, delegate it once to `explore` for read-only investigation or `general` for bounded implementation. Use the models in `opencode.json`. Give the goal, scope and checks; request a brief result with file references, not logs. Reuse the same child for follow-ups. Keep architectural decisions, risky changes and final verification with the primary agent.

## Other

- Never commit secrets or `.env` files.
- Preserve offline, account-free device persistence by default.
- Use the `@react-native` preset for mobile tests.
- Native mobile dependencies used by another workspace must be runtime dependencies of `app-mobile` for autolinking, and peer plus dev dependencies of each workspace that imports them.
- Do not run long Android builds in the agent session. Ask the user to run `yarn build:mobile` and provide the first error block if it fails.
- See `docs/CONTRIBUTING.md` and `docs/ARCHITECTURES.md` for details.

## Web UI Storybook

Storybook lives only in `ui/web`. Use its skills in [.agents/skills/storybook](.agents/skills/storybook) for web UI stories and shared changes that affect those stories, not for mobile-only or app-only work. Read the component source when Storybook docs are incomplete.

- From the repo root, run Storybook CLI commands with `yarn workspace @the-dead-planet/machine-ward-ui-web exec storybook <command>`, including commands printed by the skills. Do not initialize Storybook in other workspaces.
- Use `component-docs` to look up existing web components and `write-stories` when adding or updating their stories. This repo's Playground, Gallery, and `useArgs()` conventions take precedence over generic guidance.
- For browser verification, use `yarn test:e2e:ui:web --browser chrome` against `yarn dev:ui:web` on port 6006. Use `ui-review` when asked to show web stories. Do not add a Vitest story runner for the skills.
