# Chrome Extension Template

A minimal template for building Chrome extensions (Manifest V3).
Start from this repository, replace the placeholder content, and ship your own extension.

[![Release](https://github.com/AI-Team-26/template.chrome-extension/actions/workflows/main.yml/badge.svg)](https://github.com/AI-Team-26/template.chrome-extension/actions/workflows/main.yml)

## Features

- Manifest V3 service worker architecture
- Popup UI
- Local storage usage example
- Test suite

## Install the extension

### Zip file

1. Download the [chrome-extension.zip](https://github.com/AI-Team-26/template.chrome-extension/releases)
2. Extract it in `chrome-extension` folder (or any other name)
3. Open `chrome://extensions` in Chrome.
4. Enable **Developer mode** (top right).
5. Click **Load unpacked** and select the `chrome-extension` folder.

### From source

1. Download or clone this repository.
2. Run `pnpm build`, if it works you will have a `dist` folder.
3. Open `chrome://extensions` in Chrome.
4. Enable **Developer mode** (top right).
5. Click **Load unpacked** and select the `dist` folder.

## How to use it

The extension provides:

- A **popup UI** that displays a greeting message when you click the extension icon.
- A **background service worker** (Manifest V3) that logs on load.

No user data is collected or sent externally.

## Privacy

This extension does not collect, store, or transmit any personal data. It uses Chrome's [local storage API](https://developer.mozilla.org/en-US/docs/Mozilla/Using_JSON_in_WebExtensions) for optional client-side state if needed in the future. No network requests are made by default.

## Development

```bash
pnpm install          # Install dependencies
pnpm build            # Build to dist/
pnpm test             # Run the test suite
pnpm lint             # Lint with ESLint
pnpm format           # Format with Prettier
```

**Project layout:**

| Path                    | Description                    |
| ----------------------- | ------------------------------ |
| `src/manifest.json`     | Manifest V3 config             |
| `src/popup.html`        | Popup entry point              |
| `src/popup-main.ts`     | Popup logic                    |
| `src/service-worker.ts` | Background service worker      |
| `tests/smoke.test.ts`   | Smoke tests (manifest + popup) |
| `vite.config.ts`        | Vite bundler config            |

Build artifacts land in `dist/`, which you can load as an unpacked extension via `chrome://extensions`.

[MIT](LICENSE)

## Publish on Chrome Extensions portal

To publish the extension those images are required:

**Store icon**  
128 x 128 pixels  
Please ensure that the icon follows

**YouTube promo video**

**Screenshots**  
Up to a maximum of 5  
1,280 x 800 or 640 x 400  
JPEG or 24-bit PNG (no alpha)  
**At least one is required.**

**Small promo tile**  
440 x 280 Canvas  
JPEG or 24-bit PNG (no alpha)  
Optional.

**Marquee promo tile**  
1400 x 560 Canvas  
JPEG or 24-bit PNG (no alpha)  
Optional.
