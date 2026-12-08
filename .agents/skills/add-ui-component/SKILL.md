---
name: add-ui-component
description: Create a UI component following existing design system patterns
metadata:
    audience: developers
    workflow: ui-creation
---

## When to use

Use when creating a new reusable UI component.

## Before creating

Search existing UI components with similar purpose.

Match existing patterns for:

- component API
- variants
- colors
- sizes
- states
- accessibility behaviour

Prefer extending an existing component over creating a parallel one.

Read `ui/web/src/design-system/Overview.mdx` and the relevant foundations: `Appearance.mdx` for states and defaults, `Theming.mdx` and `colors/Colors.mdx` for palettes and elevation, and `Sizing.mdx` for geometry. Use Button as the default reference on both platforms; consult Checkbox, NumberInput, or Dropdown for form fields. Find callers before changing a public API and update all affected callers.

## Placement

Choose the lowest-level package that fits:

Identify the owning UI layer using `docs/agents/rules/architecture.mdc`. If a new layer is necessary, explain why and update the rule, Draw.io source, and generated SVG.

- `ui/common`: shared props/types (e.g. `ui/common/src/<component>/model.ts`) and shared components
- `ui/web`: web-specific components
- `ui/mobile`: mobile-specific components

Do not put platform-specific behaviour in `ui/common`.

Components used on both platforms ship as a pair: a `model.ts` (or component folder) in `ui/common` plus an implementation in both `ui/web/src/<component>` and `ui/mobile/src/<component>`. After creating one platform's implementation, mirror it in the other, reusing the shared props/types.

Props that differ between platforms stay out of the shared model. For example `icon` is a string path on web but a `ComponentType<SvgProps>` on mobile — define it in each platform component's own `interface Props` instead.

Reuse theme sizing for controls with the same geometry: `theme.sizes.control[size]` on mobile and generated `--size-control-*` variables on web. Keep component-specific geometry only when it has a different visual purpose.

## Appearance and interaction

- Check default, hover/focus, pressed or highlighted, and disabled states. Disabled wins; pressed or highlighted wins over hover/focus. Use `highlightColor ?? color` for interactive states, preserve visible focus when highlighted, and keep form labels independent of transient field state.
- Use shared appearance policy: web consumes `--appearance-*` variables; mobile uses `Theme.color()` and `Theme.resolveAppearance()`. Support palette and status `ColorVariant` values without local appearance matrices. Route runtime shade overrides through the shared appearance overrides.
- Use shared elevation policies: `raised` for persistent panels or toolbars, `floating` for transient widgets, and `overlay` for popups, menus, or dialogs. Globally stacked surfaces follow the combined layer policy.
- Give interaction state one owner. Keep geometry in visual primitives and platform-specific rendering in the renderer. Preserve semantics, keyboard access, and disabled behavior. Remove obsolete or conflicting code in the paths you replace.

## Interactive stories

Public components require `Playground with Live code editor` and `Gallery`. Web Playground uses `makeLiveEditStory`. Both views must support direct interaction and drawer controls against the same story args; one value shared by every Gallery example is fine.

- **Web:** load `write-stories` if available; this repo's story conventions take precedence. Use a `useArgs()` decorator to update controlled args from callbacks. The live editor renders the controlled component directly.
- **Mobile:** use the second `updateArgs` argument supplied to `renderPlayground` and `renderGallery`, wiring callbacks explicitly (for example, `onChange={(value) => updateArgs({ value })}`).
- Avoid private per-example state that leaves the drawer stale or overrides its values. Gallery owns only the dimensions it fixes; keep value controls available when values are interactive.
- Compose the platform gallery primitives, start at shared defaults, and follow the selected size. Cover supported variants, palette/status colors, and shapes without looping over sizes. Arbitrary color values are not a palette appearance API.
- Avoid separate disabled, size, shape, or interaction stories that duplicate the Playground or Gallery.

## After creating

Verify:

- API matches similar components
- existing variants/conventions are reused
- component contains presentation logic only
- both web and mobile implementations exist (unless the component is single-platform by design)
- the mobile story default-exports one `MobileStoryDefinition` from `ui/mobile/src/storybook/model.ts`; do not repeat its path-derived group or component name
- shared story defaults and Storybook-compatible controls live in the common component's `tinkers.ts`; platform component references, platform-only props and mappings, callbacks, and renderers stay in their platform stories
- mobile controls match the web story, with `renderPlayground` and `renderGallery` as the only required views
- direct interaction updates the drawer's value, drawer changes update the preview, and Gallery examples remain interactive

Cover representative behavior without repeating shared policy matrices. Prefer extending a focused test over adding another suite. Review affected states, run applicable `yarn typecheck:web` and `yarn typecheck:mobile:once`, focused tests, `yarn lint`, and `git diff --check`; check browser or device behavior when relevant. Report tooling failures separately.
