# Fragment Userscript

Userscript for [fragment.com](https://fragment.com): shows NFT preview images on username and collectible number pages, and in catalog tables.

Item pages use Fragment's native gift thumbnail slot (`.tm-section-auction-thumb-column`). Catalog rows use the native list thumbnail (`.tm-cell-thumb`).

## Install Userscript

Run `pnpm build` and install `dist/fragment-userscript.user.js` in Tampermonkey, Greasemonkey, or Violentmonkey.

For local development:

```bash
pnpm dev
```
