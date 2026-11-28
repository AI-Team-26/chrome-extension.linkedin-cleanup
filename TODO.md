# TODO

## Backlog

- Feature 9 - [feat/09_content-script] Add a minimal content script example that injects a banner on a sample page. Document the match pattern in README.
- Feature 10 - [feat/10_options-page] Add options.html + options.ts with a simple form using chrome.storage.local. Wire `options_ui` in manifest.json.
- Feature 11 - [feat/11_dev-watch] Add a `dev` script using `vite build --watch` for fast reload during development.
- Feature 12 - [feat/12_changelog] Add CHANGELOG.md in Keep a Changelog format. Prerequisite for Feature 6 release workflow.

## Done

- Feature 8 - [feat/08_icons] Add extension icons (16/48/128px PNGs), wire `icons` + `action.default_icon` in manifest.json.
- Feature 7.1 - [feat/07_1_husky] Add husky to activate a GIT hook that runs pnpm format
- Feature 7 - [feat/07b_eslint, feat/07c_prettier] Add ESLint (typescript-eslint) + Prettier with `lint`/`format` scripts; enforce lint on CI
- Feature 6.1 - [feat/06_1_cws-publish] Extend release.yml to auto-upload to Chrome Web Store via service account API (depends on feat/06)
- Feature 6 - [feat/06_release-workflow] Add CI + Release workflows: ci.yml (tests+build on PR) and release.yml (on push to main → CalVer tag, build, package zip, GitHub Release, keep last 3)
- Feature 5 - [feat/05_tests] Extend the test suite beyond the smoke test (popup logic, service worker)
