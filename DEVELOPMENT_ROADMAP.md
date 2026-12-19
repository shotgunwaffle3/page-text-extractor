# Development Roadmap

Last updated: 2026-12-18  
Current source version: **1.3.1**

## Completed
- [x] Replace historical Google translation with DeepL Desktop, local title cache and one-button background download.
- [x] Remove short trailing annotation counters following sentence-ending punctuation, based on the supplied JJWXC sample.
- [x] Detect JJWXC chapter number from the chapter heading and append `CHn` to the filename/title.

- [x] Firefox Manifest V3 extension with popup interface.
- [x] Extract main article text from general webpages rather than blindly saving the entire page.
- [x] Save extracted content as a UTF-8 `.txt` file named from the page/novel title.
- [x] Fix download behavior by using a hidden download link and Blob URL, with delayed object-URL revocation.
- [x] JJWXC-specific chapter extraction.
- [x] JJWXC output preserves original chapter heading and body; omits source URL.
- [x] General-page output includes title, original URL, and extracted article body.
- [x] Fanqie-specific reader extraction from `.muye-reader-content`.
- [x] Fanqie custom-font decoding for two known font identifiers and the U+E3E8–U+E55B code-point range.
- [x] Warn when encoded Fanqie characters remain after decoding.
- [x] GitHub Actions workflow to sign unlisted Firefox releases with Mozilla and publish the XPI/update manifest to GitHub Pages.
- [x] Stable Firefox update URL configured in the manifest.
- [x] Version 1.1.2 release workflow completed successfully.

## Known limitations and risks
- **DeepL setup:** Windows native helper, Python 3 and DeepL Desktop with English selected are required for uncached titles; UI changes and clipboard interaction may affect reliability.
- **JJWXC chapter heading formats:** chapter-number detection currently recognizes headings using `第...章`, `第...节`, or `第...回` with Arabic or common Chinese numerals. Other heading formats may not produce a suffix.
- **Trailing-counter cleanup heuristic:** removes only 1–3 digit numbers immediately following sentence-ending punctuation at the end of a text line. Other numeric text is preserved; review pages with legitimate sentence-final numeric references.

1. **Fanqie font rotation:** only two known font identifiers are mapped. New font IDs or changed mappings require new lookup data.
2. **Partial decoding:** unknown mappings and table positions represented by `?` remain unchanged. Check the extension warning and compare output with the rendered webpage.
3. **Fanqie DOM changes:** the extractor relies on `.muye-reader-content` and paragraph elements. A website redesign may require selector changes.
4. **JJWXC DOM changes:** extraction relies on specific page structure, including `.novelbody`, `.noveltext`, heading/divider relationships, and control selectors. Different chapter layouts may need adjustments.
5. **General article heuristics:** websites with unusual layouts, dynamically rendered content, or limited semantic markup may extract incomplete or noisy text.
6. **Test coverage:** filename, mocked native messaging and output formatting tests exist; live Windows/Firefox and DOM coverage remains limited.
7. **Browser verification:** never infer successful Firefox behavior solely from a successful GitHub Actions build. Signing and publishing verifies packaging/distribution, not page extraction quality.

## Suggested next improvements

### Priority 1 — Reliability
- [x] Add filename, mock native messaging and heading formatting regression tests.
- [ ] Expand automated DOM extraction, counter cleanup and Unicode mapping coverage.
- [ ] Add a diagnostic mode or clearer warning that reports the number of remaining private-use characters without sending page content anywhere.
- [ ] Test Fanqie chapters that use each recognized font ID and record the results.
- [ ] Test at least two JJWXC chapter layouts, including the layout that previously omitted some text.
- [ ] Test general extraction on representative article pages with long text, lists, quotations, and embedded links.

### Priority 2 — Maintainability
- [ ] Move large Fanqie mapping tables into a clearly documented data module if the injection model can still load them safely; otherwise keep them self-contained and document why.
- [ ] Add comments describing the source/version of each font mapping and how its index aligns with the private-use code-point range.
- [ ] Keep root README release instructions aligned with the actual current workflow and manifest version.
- [ ] Add a release checklist to each future change request.

### Priority 3 — User experience
- [ ] Consider an optional output-format setting for general websites (include/exclude source URL).
- [ ] Improve status messages for unsupported pages and incomplete extraction.
- [ ] Consider an option to copy extracted text before downloading, if it can be implemented without expanding permissions unnecessarily.

## Regression checklist for every extraction change

- [ ] General article page: title, URL, and body appear in the file.
- [ ] JJWXC page: novel title, original chapter heading and body; no URL.
- [ ] Fanqie page: original chapter heading and readable chapter text; no unrelated navigation/control text.
- [ ] Fanqie page with unknown font: warning appears and unknown characters are not silently replaced with guessed text.
- [ ] Filename is valid and ends in `.txt`.
- [ ] Download opens correctly in a UTF-8-aware text editor.
- [ ] No page content is transmitted to an external server.
- [ ] Manifest version is incremented before a new tagged release.
- [ ] Git tag matches manifest version and GitHub Actions completes successfully.

## Current handoff and release priority

As of 2026-12-18, main contains manifest version 1.3.1. The user approved the 1.3.1 temporary Firefox test build after testing chapter-heading preservation. Development build reports recorded 21 passing automated tests (14 filename, 2 mock native messaging, 5 output formatting); these were not rerun during this documentation handoff. The stable ZIP and release notes were prepared. Creation of the v1.3.1 release/tag, Mozilla signing, Pages deployment and installed Firefox update verification remain unconfirmed; verify these before publishing or claiming release completion. The last previously documented successful published version is v1.1.2.

- [x] User-approved v1.3.1 test build; original headings retained on supported sites.
- [x] Document matching ZIP root folder convention.
- [ ] Verify current release/tag status; publish v1.3.1 if absent and confirm signing and Pages deployment.
- [ ] Verify installed Firefox update and native helper setup on Windows.
- [ ] Expand live regression coverage for DeepL closed/wrong language, cache hits, clipboard restoration and duplicate headings.

Preserve the minimal one-button UI; do not add optional settings without user approval.
