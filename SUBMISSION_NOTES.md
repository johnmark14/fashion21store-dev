# Submission Notes — Custom Homepage

## Section structure

The homepage (`templates/index.json`) is built from six dedicated section files, plus the
site-wide footer:

| Brief section | File | Notes |
|---|---|---|
| Hero | `sections/custom-homepage-hero.liquid` | |
| Benefits | `sections/custom-homepage-benefits.liquid` | Adds an "Icon" field (select from 44 built-in icons, reusing the theme's existing icon set) as an alternative to uploading an image per benefit. |
| Featured Products | `sections/custom-homepage-featured-products.liquid` | Pulls products from one merchant-selected Collection rather than a manual per-product picker (see Limitations). |
| Collections | `sections/custom-homepage-collections.liquid` | |
| Reviews | `sections/custom-homepage-reviews.liquid` | New section type — Dawn has no built-in equivalent. |
| Footer | `sections/custom-homepage-footer.liquid` | Wired through `sections/footer-group.json`, so it appears on **every** page, not just the homepage — this is intentional (a footer is global by definition in this theme architecture). |

Each of the first five files started as a renamed copy of a stock Dawn section
(`image-banner.liquid`, `multicolumn.liquid`, `featured-collection.liquid`, `collection-list.liquid`,
`footer.liquid` respectively), since those sections already covered the brief's requirements
end-to-end. The originals are left in place, unmodified, and remain available in the Theme
Editor's "Add section" menu for use on *other* pages (about page, blog, etc.) — they are not
orphaned, just no longer used by the homepage/footer specifically.

## Where the editable settings are

Open the Theme Editor on the preview theme (`Fashion21-jmworks`) and select **Home page** from
the template dropdown. Each homepage section appears in the left sidebar in this order:

1. **Hero** (`Home: Hero`) — click it to edit heading, subheading, primary/secondary button
   text+link, and the image (Image field). Layout direction, background color/image, text color,
   and section padding are all under the section's Settings panel (not a block).
2. **Benefits** (`Home: Benefits`) — section-level: heading, optional CTA button, columns,
   spacing. Each benefit is its own block (click "Free Shipping" / "Secure Checkout" /
   "Easy Returns" in the sidebar) with: Icon (dropdown) or Image (upload), Heading, Text,
   optional Link. Blocks can be added, removed, and reordered via the block list.
3. **Featured Products** (`Home: Featured Products`) — section-level: title, subtitle,
   source Collection, number of products, columns, View All button text/style. No per-product
   blocks; products are whatever is in the selected Collection (add/remove products there).
4. **Collections** (`Home: Collections`) — section-level: title, columns, View All toggle.
   Each card is a block with a Collection picker; the card's image/title/description come from
   that Collection's own Admin page.
5. **Reviews** (`Home: Reviews`) — section-level: title, subheading, columns, card color scheme,
   show/hide rating, mobile swipe, desktop carousel toggle. Each review is a block with: Rating
   (half-star steps), Review text, Reviewer name + subtext, optional Reviewer image, optional
   linked Product, optional Button text/link. Blocks can be added/removed/reordered freely.
6. **Footer** (`Home: Footer`, appears at the bottom of every page, not in the homepage's own
   section list — select **Footer** at the bottom of the sidebar instead) — section-level:
   color scheme, newsletter on/off, social icons on/off, country/language selectors, payment
   icons, policy links, spacing. Blocks: two link-list columns ("Quick links" → main menu,
   "Customer care" → footer menu) and one text block ("Contact us" with placeholder address/
   email/phone). Social link URLs themselves are set once, globally, under
   **Theme settings → Social media**, not per-block.

Every section above can be shown/hidden/reordered using the Theme Editor's native section
controls (the eye icon and drag handle in the sidebar) — no extra "show/hide" setting was
needed for that.

## Assumptions / limitations / not completed

- **Featured Products is collection-based, not a manual product picker.** The brief allows
  either "selected products or configurable product cards"; we used Dawn's stock
  collection-driven pattern rather than building a one-off manual product-block section. A
  merchant curates the homepage's featured products by adding/removing them from whichever
  Collection is selected in the section settings.
- **Collection card content (image/title/description) is not independently editable per
  block.** It's pulled from the actual Shopify Collection's own Admin page. Still entirely
  no-code, just one level removed from the section itself.
- **Hero/Benefit images use Shopify's native image picker**, so alt text comes from the image
  asset itself (set in the picker or in Admin → Content → Files), not a separate "alt text"
  schema field — this matches how every image field in this theme already works.
- **No hero photo has been uploaded** — the Hero currently falls back to Shopify's built-in
  placeholder illustration. Someone needs to upload a real image via the Theme Editor (Hero →
  Image).
- **Footer link menus** ("Quick links" → `main-menu`, "Customer care" → `footer`) point at
  Shopify's two default navigation menu handles. If those menus are empty in this store's
  Admin → Navigation, the columns will render empty until populated — that's store content,
  not a code gap.
- Locale/translation strings for the new Reviews section (and the new "Icon" field on
  Benefits) are literal English strings or reused existing translation keys rather than new
  entries across all ~50 locale files — reasonable for a single-store customization, not a
  distributed theme.
