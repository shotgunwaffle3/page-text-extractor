# Changelog

## 1.3.1 — 2026-12-18 (source and approved test build)

As of 2026-12-18, main contains manifest version 1.3.1. The user approved the 1.3.1 temporary Firefox test build after testing chapter-heading preservation. Development build reports recorded 21 passing automated tests (14 filename, 2 mock native messaging, 5 output formatting); these were not rerun during this documentation handoff. The stable ZIP and release notes were prepared. Creation of the v1.3.1 release/tag, Mozilla signing, Pages deployment and installed Firefox update verification remain unconfirmed; verify these before publishing or claiming release completion. The last previously documented successful published version is v1.1.2.

- Preserve original chapter headings separately from translated book titles on JJWXC and Fanqie, with a generic heading fallback.
- Avoid duplicating a matching opening heading and preserve heading numbers during counter cleanup.
- Standardize ZIP packaging with a single root folder matching the archive basename.

## 1.3.0 — 2026-12-18 (development)

- Replace Google Cloud Translation with automatic DeepL Desktop title translation and local caching.
- Simplify the popup to one download button; run downloads in the background with error feedback.
- Improve novel title and chapter number detection.

## 1.2.0

### Added
- Optional Google Cloud Translation API integration for page titles on all supported websites. Only the title is sent; extracted page text remains local.
- A popup field to save or clear the user's Google Translation API key in Firefox local extension storage.
- JJWXC chapter-number detection from the chapter heading and a `CHn` suffix in the downloaded filename and text-file title.
- Translation fallback to the original Chinese title when no API key is configured or the request fails.

### Technical notes
- The extension requires the user to provide and restrict their own Google Cloud Translation API key. The key is stored in `browser.storage.local`; it is not embedded in source code.
- Added the `storage` permission and a host permission for `translation.googleapis.com`.
- Remove short numeric counters appended to sentence-ending punctuation at the end of text lines, matching the JJWXC sample supplied by the user.

Not every early prototype change had a formal release number. This file records the significant features and technical decisions known from the project history.

## [1.1.2] — 2026-12-18

### Added
- Fanqie Novel-specific chapter extraction.
- Custom-font decoding for two known Fanqie font identifiers.
- Mapping for private-use Unicode characters in the U+E3E8–U+E55B range.
- Warning when encoded characters remain after decoding.

### Technical notes
- The extractor reads paragraphs under `.muye-reader-content`.
- It detects recognized font identifiers from `font-` CSS classes on the text node's ancestors.
- It clones paragraph elements and rewrites text nodes, leaving the original webpage untouched.
- Unknown or unresolved characters are preserved rather than guessed.
- The v1.1.2 GitHub Actions signing/publishing run completed successfully.

## [1.1.1] — 2026-12-18

### Changed
- JJWXC output was adjusted to contain only the novel title and chapter body.
- Chapter heading and original page URL are omitted from JJWXC text files.
- The novel-level title is derived from available page metadata/title links rather than using the chapter heading.

## [1.1.0] — 2026-12-18

### Added / changed
- Automated unlisted Firefox signing and publishing pipeline using GitHub Actions.
- GitHub Pages-hosted update manifest and versioned XPI.
- Stable update URL configured in the Firefox manifest.
- JJWXC-specific extraction logic was part of the site-specific extraction work.

## Earlier implementation decisions

- Use a local Firefox extension; no application backend is required.
- Extract the main article rather than the entire page body for ordinary websites.
- Use UTF-8 text files.
- Use a hidden `<a download>` element with a Blob URL to start downloads reliably from the popup.
- Delay Blob URL revocation to avoid interrupting downloads after the popup closes.
- Keep site-specific extraction branches separate from the general article heuristic.

