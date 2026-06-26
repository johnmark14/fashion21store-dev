# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A Shopify theme based on **Dawn v15.5.0** (Shopify's reference/system theme), customized for the "fashion21store" storefront. There is no build step, package manager, or bundler — this is plain Liquid, vanilla JS (native Web Components), and CSS served directly by Shopify's theme engine. Do not introduce npm/webpack/build tooling; none exists and none is expected.

## Commands

Development happens through the Shopify CLI against a connected store/theme (no local dev server, no test suite, no linter config exists in this repo):

- `shopify theme dev` — serve the theme locally with hot reload against the connected store.
- `shopify theme push` — push local changes to a theme on the connected store.
- `shopify theme pull` — pull the live/connected theme's current state down.
- `shopify theme check` — run Shopify's official Liquid/theme linter (Theme Check). There's no local config file, so it runs with defaults.

There is no `package.json`, no JS/CSS build pipeline, and no automated test suite in this repo. Verify changes via `shopify theme dev` and manual browser testing.

## Architecture

Standard Shopify theme directory structure:

- `layout/theme.liquid` — the single global HTML shell. All pages render through this. It builds CSS custom properties (`--color-*`, `--font-*`, `--*-radius`, etc.) at the top from `settings_data.json` theme settings, then renders `{% sections 'header-group' %}`, `{{ content_for_layout }}`, and `{% sections 'footer-group' %}`.
- `templates/*.json` — most page templates are JSON that declare an ordered list of sections (and which `*-group.json` to use). A few legacy templates (`gift_card.liquid`, `templates/customers/*.json`) remain.
- `sections/` — top-level, theme-editor-configurable blocks (each with a Liquid `{% schema %}` block defining settings/blocks). `header-group.json` / `footer-group.json` define the persistent header/footer composed of sections.
- `snippets/` — reusable Liquid partials rendered via `{% render %}` from sections/templates. Includes Dawn's stock snippets (`card-product.liquid`, `price.liquid`, `buy-buttons.liquid`, etc.) plus custom additions prefixed `app-*` (e.g. `app-popup-story-mode.liquid`, `app-product-stories-script.liquid`, `app-styles-popup-story-mode.liquid`) and `product-stories.liquid` — a custom Instagram-Stories-style product video showcase built on `product.metafields.custom.product_video_showcase*` metafields. Treat these `app-*`/`product-stories` files as the main non-Dawn customization in this codebase.
- `assets/` — all CSS and JS, flat (no subfolders). JS is vanilla, organized as native Web Components (`customElements.define(...)`) — see `global.js` for the bulk of them (`QuantityInput`, `MenuDrawer`, `ModalDialog`, `SliderComponent`, `VariantSelects`, etc.) and `constants.js` for shared constants like `PUB_SUB_EVENTS`. CSS is one file per component (`component-*.css`), loaded individually per-section/feature via `asset_url | stylesheet_tag` rather than bundled, often with `media="print" onload="this.media='all'"` for async loading.
- `config/settings_schema.json` / `settings_data.json` — theme-editor global settings schema and the currently saved values.
- `locales/` — translation files; `*.json` is storefront copy, `*.schema.json` is theme-editor setting labels. `en.default.json` / `en.default.schema.json` are the source-of-truth defaults.

### Conventions to follow

- New interactive UI should be a native Web Component (`class extends HTMLElement`, `customElements.define`), matching the existing pattern in `global.js` and the per-feature JS files in `assets/`, rather than introducing a framework.
- New cross-component events should go through `PUB_SUB_EVENTS` in `constants.js` + `pubsub.js`, not ad hoc custom events.
- Section/block settings go in a Liquid `{% schema %}` JSON block at the bottom of the section file; add corresponding `t:` translation keys to `locales/en.default.schema.json` (and mirror into other locale `.schema.json` files where practical).
- Visible storefront strings use `{{ 'key.path' | t }}`, sourced from `locales/en.default.json`.
- Since CSS/JS ship unbundled straight to the browser, **Safari compatibility must be considered explicitly** for any new CSS/JS (per user's global instructions) — avoid features without Safari support or add fallbacks.
