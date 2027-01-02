# Architectures

## API

To be implemented later.

## Apps

All code lives under `/`. Import direction: `tinker-chest` → `ui` → `apparatus` → `gears` → `app`.

- `tinker-chest/` — foundational utilities (single package, no internal deps)
- `ui/{common,web,mobile}/` — reusable UI and design tokens;
- `apparatus/{common,web,mobile}/` — shared logic (common split from platform)
- `gears/*/{common,web,mobile}/` — pluggable features
- `app-{web,mobile}/` — application shells

Platform packages import only matching platform and common packages. Common packages never import platform implementations.

The diagram and package responsibilities are also available in Storybook under **Application → App Architecture**.

### Platform service composition

The web and mobile applications supply a `platform` configuration at startup. It groups service implementations, storage, media subscriptions, and platform capabilities. `MachineWard` constructs services with any shared dependencies they need, then passes the configured services to gears. Gears use shared APIs; they do not choose platform implementations.

Platform services bind their adapters at construction and own their lifecycle. Cartomancer binds platform editor and toolbar renderers; ChronoLens provides a platform recording implementation that uses shared settings and interface visibility state.

For new services, prefer passing a configured instance when it can be created independently. Pass a constructor when `MachineWard` needs to supply dependencies it creates. In either case, configure the service before making it available to gears.

### Import sequence diagram

This diagram was created in [draw.io](https://app.diagrams.net).

![Diagram](/docs/assets/architecture.svg)

[Edit source](/docs/assets/architecture.drawio)

### UI layering diagram

The UI library is split into ordered layers; a layer may only import from the layers below it.

![UI layering diagram](/docs/assets/ui-architecture.svg)

[Edit source](/docs/assets/ui-architecture.drawio)

## Scripts

This space is for scripts to run ad-hoc.
