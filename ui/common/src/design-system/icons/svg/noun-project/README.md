# Noun project

## Attribution

See [LICENSES.md](LICENSES.md) for per-icon license information. The Storybook icons page lists creators from the registry; the applications should link to it from their legal section.

## Icon processing

SVG icons from the free tier include `<text>` elements with `Created by <name>` and `from Noun Project`. 
The width, height and viewbox are not set to standard `24x24px`. 
After adding new icons in the [raw folder](/ui/common/src/design-system/icons/svg/noun-project/raw/) run the [process-icons](/ui/common/src/design-system/icons/svg/noun-project/process-icons.ts) script to generate processed icons and the registry with creator names to use on the storybook page. Icons to use in the app will end up in the [output folder](/ui/common/src/design-system/icons/svg/noun-project/output/)

Never manually edit `output/` or `icon-registry.json`. Replace SVGs in `raw/` and use the command below to record their metadata. Exports without embedded attribution are centered in a square viewBox with padding scaled to the artwork.

Mark a top-level decorative element with `data-icon-decoration="true"` to keep the base icon's framing when adding a slash or similar overlay. Decorations must fit within the base icon's existing padding.

Set `data-icon-preserve-viewbox="true"` on the raw `<svg>` to keep its `viewBox` when the artwork has intentional whitespace.

From the [root](/) folder run:

```bash
yarn icons
```

To process only `raw/foo-bar.svg`, preserving other processed icons and registry entries:

```bash
yarn icons foo-bar
```

Register a download by reading the creator and license label from its public Noun Project page. No login or API key is needed:

```bash
yarn icons upload-image https://thenounproject.com/icon/upload-image-3751126/
```

If the page cannot be read, does not show a recognized license, or your SVG was obtained under different terms, supply the verified creator and license explicitly:

```bash
yarn icons upload-image https://thenounproject.com/icon/upload-image-3751126/ "shashank singh" "Royalty-Free"
```

Only the URL-only command fetches the page and refreshes the recorded metadata. Other runs reuse the registry offline, even if a raw SVG is missing. The exact icon page is stored in `url`. You do not need to download the SVG again just to add a verified link for the same asset.
