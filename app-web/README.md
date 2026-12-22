# Web application

Web version of the application.

## Import sequence

See [ARCHITECTURES](/docs/ARCHITECTURES.md).

## Dependencies

- [TypeScript v5](https://www.typescriptlang.org/)
- [Node v24](https://nodejs.org/en/download)
- [React v19](https://react.dev)
- [RxJS v7](https://rxjs.dev)
- [Mocha v11](https://mochajs.org) for unit tests
- [Cypress](https://www.cypress.io) for E2E tests
- [MapLibreGL v5](https://maplibre.org/maplibre-gl-js/docs)

### React compiler

[React compiler](https://react.dev/learn/react-compiler) is enabled for the whole project and set up according to [Rspack's documentation](https://rspack.dev/guide/tech/react#react-compiler).

## Development

### CSS Module type checking in VS Code

`yarn typecheck:web` catches typos in `.module.css` class names. To see the same errors in VS Code, install Microsoft's [TypeScript 7 extension](https://marketplace.visualstudio.com/items?itemName=TypeScriptTeam.native-preview):

```shell
code --install-extension TypeScriptTeam.native-preview
```

Open the repository root in VS Code. In the Command Palette, open **Preferences: Open Workspace Settings (JSON)** and add:

```json
{
    "js/ts.experimental.useTsgo": true,
    "js/ts.tsdk.path": "./app-web/node_modules/typescript",
    "js/ts.contentMappers.enabled": true
}
```

Use the web workspace's TypeScript 7 package at that path; the root `node_modules/typescript` is TypeScript 6. Run **Developer: Reload Window**, then allow the CSS content mapper if VS Code prompts you in this trusted workspace.

### Start development build

From [root](/) folder in the repository run:

```
yarn dev:web
```

### Preview production build

From [root](/) folder in the repository run:

```
yarn build:web
yarn preview:web
```

### Preview localhost on a mobile device

Start `yarn dev:web`. With USB debugging authorized, run in another terminal:

```
yarn devices:mobile
adb -s <serial> reverse tcp:3000 tcp:3000
```

Open `http://localhost:3000` in the phone's browser.

### Production build and deployment

- [Dockerfile](/app-web/app/Dockerfile)
- [nginx.conf](/app-web/app/conf/conf.d/nginx.conf)
- [build-and-push workflow](/.github/workflows/build-and-push.yaml)

To run docker image locally from root of the repository:

```
docker build . --file /web/app/Dockerfile -t machine-ward
docker run -p 8080:8080 machine-ward
```

Visit [http://localhost:8080](http://localhost:8080).

### Web UI

At the moment a separate deployment of UI library does not exist. It might be added later.

## Tests

### Unit tests

Run `yarn test:web` from the repository root for common and web workspace unit tests. This composition-only app currently has browser tests below, not a separate unit suite. Add a workspace Mocha command when introducing real tests in `test/**/*.test.ts`.

### E2E tests

Write application flow tests using Cypress in `cypress/e2e/**/*.cy.ts`. Shared UI tests belong in `ui/web/cypress/e2e`; see [web checks and CI parity](../docs/CONTRIBUTING.md#web-checks-and-ci-parity).

Using localhost from the repository root:

```
yarn test:e2e:web:dev --browser chrome
```

Using current production deployment:

```
yarn test:e2e:web:prod --browser chrome
```
