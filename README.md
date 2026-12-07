# Chrome Extension - LinkedIn Cleanup

[![Release](https://github.com/AI-Team-26/chrome-extension.linkedin-cleanup/actions/workflows/main.yml/badge.svg)](https://github.com/AI-Team-26/chrome-extension.linkedin-cleanup/actions/workflows/main.yml)

Chrome extension to show the full job description and remove annoying stuff from the page.

Tool for edit the SVG: https://svg.design/editor

## Features

- Expand the job description section on every job that is clicked
- Highlight the job description
- Hide the "See how you compare to ... applicants" section behind a tiny red text naming the section, like "(Compare to other applicants)"; click it to show the section again
- Hide the "Unlock hiring insights ..." section the same way
- Hide the "See recent hiring trends for ..." section the same way
- Choose which sections get hidden (the "Your profile and resume" section too). Click the extension icon to open the settings in a side panel.

## Install the extension

### Zip file

1. Download the [chrome-extension.zip](https://github.com/AI-Team-26/template.chrome-extension/releases)
2. Extract it in `chrome-extension` folder (or any other name)
3. Open `chrome://extensions` in Chrome.
4. Enable **Developer mode** (top right).
5. Click **Load unpacked** and select the `chrome-extension` folder.

### From source

1. Download or clone this repository.
2. Run `pnpm build:local`, if it works you will have a `dist` folder.
3. Open `chrome://extensions` in Chrome.
4. Enable **Developer mode** (top right).
5. Click **Load unpacked** and select the `dist` folder.

## Privacy

This extension does not collect, store, or transmit any personal data. It uses Chrome's [local storage API](https://developer.mozilla.org/en-US/docs/Mozilla/Using_JSON_in_WebExtensions) for optional client-side state if needed in the future. No network requests are made by default.

## Development

```bash
pnpm install          # Install dependencies
pnpm build:local      # Build to dist/ with a local date/time version, for testing unpacked in Chrome
pnpm test             # Run the test suite
pnpm lint             # Lint with ESLint
pnpm format           # Format with Prettier
```

The tests also run against a real LinkedIn job page, anonymized and committed as
`tests/fixtures/job-page.html`. To refresh it, see
[tests/fixtures/README.md](tests/fixtures/README.md).

**Project layout:**

| Path                  | Description            |
| --------------------- | ---------------------- |
| `src/manifest.json`   | Manifest V3 config     |
| `tests/smoke.test.ts` | Smoke tests (manifest) |
| `vite.config.ts`      | Vite bundler config    |

Build artifacts land in `dist/`, which you can load as an unpacked extension via `chrome://extensions`.

## License

[MIT](LICENSE)

## Publish on Chrome Extensions portal

See [Chrome%20;web%20;store/extension_data.md].

Title: (from package.json)  
Summary: (rom package.json)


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

**Marquee promo tile** (optional)  
1400 x 560 Canvas  
JPEG or 24-bit PNG (no alpha)  

