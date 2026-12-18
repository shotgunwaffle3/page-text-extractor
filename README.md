# Page Text Extractor — Firefox extension

A local Firefox extension that extracts readable article or chapter text and saves it as a UTF-8 `.txt` file. Current source version: **1.1.2**.

## Start here

- [Project documentation](PROJECT_DOCUMENTATION.md) — architecture, source layout, extraction behavior, privacy, development, and release process.
- [Development roadmap](DEVELOPMENT_ROADMAP.md) — completed work, known limitations, suggested improvements, and regression checklist.
- [Changelog](CHANGELOG.md) — release history and important technical decisions.
- [Extension usage notes](extension/README.md) — output formats, installation, and permissions.

## Current extraction behavior

- **General websites:** page title, source URL, and extracted main article.
- **JJWXC:** novel title and chapter body only.
- **Fanqie Novel:** page title, source URL, and chapter text, with decoding for two known custom-font maps.

The extension processes page content locally in Firefox; it does not upload page text to a server.

## Releases and automatic updates

The repository's GitHub Actions workflow signs tagged releases with Mozilla for unlisted distribution and publishes the XPI plus update manifest to GitHub Pages.

- Firefox update manifest: https://shotgunwaffle3.github.io/page-text-extractor/updates.json
- Releases: https://github.com/shotgunwaffle3/page-text-extractor/releases

For the exact release procedure, required Actions secrets, and troubleshooting notes, read [PROJECT_DOCUMENTATION.md](PROJECT_DOCUMENTATION.md). Never commit Mozilla signing credentials.
