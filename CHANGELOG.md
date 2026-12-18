# Changelog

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
