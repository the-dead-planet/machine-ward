# Contributing guidelines

## Create issues

At this moment feel free to add any kind of issues in this repository. The rules might be scoped out later.

## Create pull requests

Contributions will be welcome at later stages.

Work in progress.

## Development

### TypeScript and linting

`yarn tsc --version` reports the TypeScript 7 compiler used by builds and checks. The root `@typescript/native` alias supplies `tsc`; the `typescript` alias supplies the [TypeScript 6 compatibility API](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/#running-side-by-side-with-typescript-6.0) until [typescript-eslint supports the new API](https://github.com/typescript-eslint/typescript-eslint/issues/10940). Use `yarn run -T` for root binaries in workspace scripts so direct runs keep the workspace's working directory.

Run `yarn lint` for a full check, `yarn lint:cache` for repeated checks, or `yarn lint:fix` to apply automatic fixes. Warnings are visible but only errors block the check.

`yarn typecheck:all` checks scripts, web (including Cypress), and mobile. `yarn check:all` adds lint and all unit tests. Neither starts servers, runs browser or device tests, or builds Android.

### Languages and frameworks of choice

#### Web frontend

[React](https://react.dev) with strict [TypeScript](https://www.typescriptlang.org), state management by [RxJS](https://rxjs.dev), bundled with [Rspack](https://rspack.dev/guide/tech/react), containerized by [Docker](https://docs.docker.com) and served using [NGINX](https://nginx.org).

[Svelte](https://svelte.dev) can also be used for static server rendered public pages, for example for an SEO optimized home page or blog articles.

#### Mobile frontend

[React Native](https://reactnative.dev) with strict [TypeScript](https://www.typescriptlang.org) and [without a framework](https://reactnative.dev/docs/getting-started-without-a-framework).

#### Backend

[GoLang](https://go.dev) for the main application REST API and proxy gateway. 

Other languages can be considered case by case, if it is decided that GoLang is not the right choice for a new service.

### Infrastructure

Images stored in [GitHub container registry](https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-container-registry). All deployed on a self managed machine and automated using [GitHub Actions](https://github.com/features/actions).

### Development rules

Keep it fun.

#### Design principles

Mix of object oriented and functional programming. Try to separate modules and abstract the logic wherever it makes sense.

#### Web & mobile alignment

Web and mobile applications should follow the same structure which is defined by [Machine Ward](/apparatus/common/src/machine-ward/machine-ward.tsx). Both apps should implement specifics using the DOM (for web) and native components (for mobile).

#### State management

The main application state is provided via the [Machine Ward](/apparatus/common/src/machine-ward/machine-ward.ts) object accessible using the [useMachineWard](/apparatus/common/src/machine-ward/useMachineWard.tsx) hook.

#### Separation of features

All features should be opt-in, easily plugged in and out of the app. You can find them stored in the [Engine](/apparatus/common/src/engine/engine.ts) and they should implement a [Gear interface](/apparatus/common/src/engine/model.ts).

More info: TBD

#### Import paths

Follow the [architectures](/docs/ARCHITECTURES.md) flow when importing from other workspaces. Do not import in the wrong direction.

Import paths are setup as `@package-name` in the `tsconfig.json` files in each workspace, in [Rspack config](/app-web/app/rspack.config.ts) and in [mobile babel config](/app-mobile/app/babel.config.js). 

The import sequence is: `tinker-chest` → `apparatus/{common,web,mobile}` → `gears/*/{common,web,mobile}` → `app-{web,mobile}`.

If suddenly something is imported, for example, from `../../apparatus/common/src` instead of `@the-dead-planet/machine-ward-apparatus-common` when importing to a file in `tinker-chest` workspace, and importing from the alias is not possible... it's a sign of a forbidden import. Consider moving stuff around or creating another package to assure correct import flow.

Remember about updating the [architectures chart](/docs/assets/architecture.drawio) and [svg](/docs/assets/architecture.svg) using [Draw.io](https://app.diagrams.net), if needed. The [UI layering diagram](/docs/assets/ui-architecture.drawio) is maintained the same way.

#### Code splitting

Code splitting is set up for web in [Rspack config](/app-web/app/rspack.config.production.ts) per larger dependencies and per application workspace to enable better caching for faster startup.

#### Preferred environment

[VS Code](https://code.visualstudio.com) but use whatever.

#### Linting

Default TypeScript formatter.

#### Time formatting

Use [Luxon](https://github.com/moment/luxon#readme).

#### Documentation

Add [JSDocs](https://jsdoc.app) with minimal information which is handy to read when writing the code (for example describe the meaning of parameters and the returned value). 

The code should be as much as possible self explanatory. If it's not clear what the code is supposed to do just from reading it - refactor it so that it is. 

Writing successful and failing unit tests for complex functions is also a good way to document how a function should work.

Avoid bloated comments which just take space and which nobody will read anyway.

#### `TODO:`s

At the moment, the architecture of this application is being structured and there are many `TODO:`s. Once a basic version of the API and the web and mobile app is structured, those will be handled and removed. Going forward from that moment, instead of adding a `TODO:` add an issue in the [GitHub repository](https://github.com/the-dead-planet/machine-ward).

#### Dependencies

The less the better. If you can write something yourself - do it. 

This project aims to only include essential packages, which are trusted and well maintained. A package should be installed only if it's really necessary or helpful and only when it's needed. Examples of such packages: React, RxJS, MapLibre, Turf, D3, Three.

The aim is to be:
- As much as possible aware of how things work
- Decrease the floor size for hidden security vulnerabilities
- Prevent from the need to refactor in the future when dependencies do not catch up with updates of their peer dependencies.

#### Persisted data

Use device storage to store non-sensitive settings. Implement options to export and import settings from one device to another.

The application should not require an account creation but it can offer it as a complimentary feature.

#### Testing

Follow [test ownership and value rules](.agents/rules/testing.mdc) when adding or reducing coverage.

##### Testing environments:

- Unit tests in `/**/test/*.test.ts` using [Mocha](https://mochajs.org) and [Chai](https://www.chaijs.com).
- Application browser tests in [`/app-web/cypress/e2e/*.cy.ts`](/app-web/cypress/e2e) using [Cypress](https://docs.cypress.io).
- Gear browser tests live in `/gears/*/web/cypress/e2e/*.cy.ts` with their own Cypress configuration and TypeScript project. Run the route-story suite with `yarn test:e2e:route-story:web`.
- Shared UI browser tests in [`/ui/web/cypress/e2e/*.cy.ts`](/ui/web/cypress/e2e), using Storybook as their test target. UI tests must not depend on application routes or elements.
- Mobile UI component tests in [`/ui/mobile/__tests__/*.test.tsx`](/ui/mobile/__tests__) and app-level tests in [`/app-mobile/__tests__/*.test.tsx`](/app-mobile/__tests__) use [Jest](https://jestjs.io/docs/tutorial-react-native) with the React Native preset.
- Gear and apparatus native tests live in their owning mobile workspace's `__tests__/` directory. Each workspace's `test:native` runs only its own tests, using shared configuration from `scripts/testing/jest.native.config.cjs`; `test` includes those checks alongside any Mocha tests.
- Backend tests in [TBD](/api/)

`yarn test:all` runs common tests once, then the web and mobile platform suites. Each standalone `yarn test:web` or `yarn test:mobile` still includes common tests. Mobile Jest is not device E2E coverage; CI runs mobile platform suites and a separate Android instrumentation job.

`yarn test:ui:mobile` runs the UI workspace's Mocha unit tests and native Jest component tests. For a focused native suite, use `yarn workspace @the-dead-planet/machine-ward-ui-mobile test:native --runTestsByPath __tests__/forms/Fieldset.test.tsx`.

`yarn typecheck:mobile` watches the app and UI. `yarn typecheck:mobile:once` checks those plus apparatus and every mobile gear. `yarn check:mobile` adds common and mobile unit tests.

##### CI change detection

Both workflows use [the same path rules](../.github/actions/detect-changes/action.yaml). Documentation-only changes skip builds and tests. Web and mobile changes run their platform checks, plus repository lint and script checks. Shared or unknown paths, release tags and unavailable comparison bases run both platforms. A move across platforms counts for both.

##### Web checks and CI parity

Run commands from the workspace root. With the application on port 3000 and Storybook on port 6006, `yarn check:web` runs the source/type checks, unit tests, application and Route Story Chrome tests, and UI Chrome/Firefox tests. `yarn test:web` runs unit tests only.

| Check | Local and CI command | Target |
|-------|----------------------|--------|
| Sources and Cypress suites | `yarn typecheck:web` | Separate app, UI, and gear Cypress TypeScript projects |
| Web unit tests | `yarn test:web` | Common, apparatus, gears, and UI |
| Application browser tests | `yarn test:e2e:web:dev --browser chrome` | `http://localhost:3000` |
| Route-story browser tests | `yarn test:e2e:route-story:web --browser chrome` | Dev app on port 3000, including debug recording controls |
| UI browser tests | `yarn test:e2e:ui:web --browser chrome` and `--browser firefox` | `http://localhost:6006` |

Start `yarn dev:web` and `yarn dev:ui:web` in separate terminals for `yarn check:web`. To reproduce a CI failure, stop the relevant dev server and serve the same bundle as that job:

- Application: `yarn build:web`, then `yarn preview:web`.
- Route Story: `yarn build:web:dev`, then `yarn preview:web`. The development build includes debug recording controls.
- UI: `yarn build:ui:web`, then `yarn preview:ui:web`.

Standalone Cypress commands typecheck their suite. `yarn check:web` typechecks once, then uses `yarn test:e2e:local` for browser execution only. CI also typechecks once and shares one Storybook build between Chrome and Firefox. `yarn test:e2e:web:prod` targets the live deployment. Keep Cypress globals isolated in each workspace's `cypress/tsconfig.json`. Use a focused `--spec` for debugging, not as the final pre-PR check: app layout changes can also break gear specs.

Storybook tests that inspect theme paints must wait for a non-empty resolved appearance variable. A mounted control can appear before theme effects initialize; comparing two unresolved colors can otherwise produce a false pass.

##### Web releases and rollback

The [release workflow](../.github/workflows/publish-and-deploy.yaml) runs after web validation. `v*` tags publish versioned images only. On `main`, each site deploys a candidate digest to its existing host port. The SSH host needs Docker, access to pull from GHCR, and `curl`.

The host checks HTTP readiness; the application also runs Cypress against production. A failed check restores the stopped container when one exists. After verification, `latest` points to the new digest and `previous` to the prior running digest. The host retains that stopped container for rollback.

Weekly and manual [registry cleanup](../.github/workflows/cleanup-images.yaml) waits for two distinct deployment tags, then deletes other versions, including old release and candidate tags. Referenced platform manifests and attestations are retained. Cleanup and publication share a queue per package.

#### UI library

Own UI library is created with focus on semantics, accessibility and minimalism. Reusable components should be developed without including any business logic. 

Styling should be steampunk inspired.

Variables used repeatedly and those which which depend on the theme should be added to [theme specifications](/ui/common/src/theme/specifications.ts) in the common [UI package](/).

The web library with component docs is deployed using [storybook with rsbuild](https://storybook.js.org/addons/storybook-react-rsbuild) app at the `/storybook` path. 
The mobile library is accessible from the top bar menu in dev mode.

#### Theme

Own light & dark themes are created and applied to the wrappers for native components which should be used across the app.

#### Use of AI

Use AI as an aid for search, autocomplete, and similar tasks, not as a substitute for your own judgment.

If you use an AI coding assistant, see [AGENTS.md](/AGENTS.md) for project guidance and [.agents/skills/](/.agents/skills/) for reusable workflows. The repository also includes an [OpenCode](https://opencode.ai) configuration in [opencode.json](/opencode.json).

The same standards apply whether or not you use AI: make deliberate architectural choices, consider how changes will scale, work in small steps, and keep each pull request focused (must be comprehensible by humans). Submit only changes you understand and can explain to a reviewer.
