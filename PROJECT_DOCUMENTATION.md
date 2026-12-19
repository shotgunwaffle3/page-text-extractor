# Page Text Extractor — Project Documentation

Last updated: 2026-12-18  
Current source version: **1.3.1**  
Repository: https://github.com/shotgunwaffle3/page-text-extractor

## 1. Project purpose

Page Text Extractor is a Firefox extension that extracts the main readable text from the active webpage and saves it as a UTF-8 `.txt` file. It runs in the browser. Chapter/page text stays local; only uncached book/page titles are sent to DeepL Desktop.

The extension has site-specific extraction paths for JJWXC and Fanqie Novel, plus a general article-extraction path for other websites.

## 2. Current behavior

| Website | Extraction behavior | Text-file contents |
|---|---|---|
| General websites | Scores likely article/main-content containers and extracts headings, paragraphs, quotes, preformatted text, and list items. | Translated page title, source URL, original chapter heading when detected, article text. |
| JJWXC (`jjwxc.net`) | Uses the chapter heading and page layout to locate chapter content; attempts to stop before page controls. Finds the novel-level title separately and detects common `第n章/节/回` headings. | Translated novel title, optional `CHn` suffix, original chapter heading, chapter body. Source URL is omitted. |
| Fanqie (`fanqienovel.com`) | Extracts paragraphs from `.muye-reader-content`, then decodes characters for two recognized custom font IDs. | Translated book title, source URL, original chapter heading, decoded chapter text. |

Filenames use the translated book/page title, Windows-safe sanitization and a CHn suffix when detected. Only uncached titles are sent to DeepL Desktop; chapter headings and body remain local. Numeric counter cleanup applies to body lines, not the separate chapter heading.

Downloads are UTF-8 text and include a UTF-8 BOM to improve compatibility with text editors.

## 3. Repository structure

```text
page-text-extractor/
├── .github/
│   └── workflows/
│       └── publish.yml       # Signs and publishes tagged releases
├── extension/
│   ├── manifest.json         # Firefox manifest, version, permissions, update URL
│   ├── popup.html            # Popup interface
│   ├── popup.css             # Popup styling
│   ├── popup.js              # Popup controller
│   ├── background.js         # Download orchestration and error state
│   ├── extract.js            # Site extraction and decoding
│   ├── filename.js           # Title and chapter parsing
│   ├── deepl.js              # Native translation and cache
│   ├── output.js             # Text formatting and heading preservation
│   └── README.md             # User-facing extension notes
├── PROJECT_DOCUMENTATION.md  # This architecture and maintenance guide
├── DEVELOPMENT_ROADMAP.md    # Known limitations and future work
├── CHANGELOG.md              # Version history and technical decisions
└── README.md                 # Repository starting point and release instructions
```

## 4. Architecture and execution flow

1. The user clicks **Download Page Text**; popup.js sends the active tab ID to background.js.
2. The background runs extractMainArticle() from extract.js in the active tab.
3. filename.js separates book title and chapter number; deepl.js translates uncached titles through the registered native helper.
4. output.js preserves the original chapter heading, removes duplicate opening headings and cleans body counters.
5. background.js downloads the UTF-8 Blob and reports errors through the popup and toolbar badge.

The extraction function is serialized into the active tab by Firefox. Keep it self-contained: do not assume helper functions defined outside `extractMainArticle()` are available inside the page context.

## 5. Fanqie custom-font decoding

Some Fanqie chapter text uses private-use Unicode code points that are rendered as Chinese characters by a custom webfont. The extension maps those code points back to readable characters.

Relevant implementation in `extension/extract.js`:
- `fanqieFontMaps`: lookup strings for two known font identifiers.
- `fanqieMapArrays`: converts each lookup string to an indexable array.
- `fanqieCodeStart` and `fanqieCodeEnd`: define the supported private-use code-point interval, U+E3E8 through U+E55B.
- `fanqieFontIdFor(element)`: walks up the DOM to find a recognized `font-` class.
- `decodeFanqieElement(element)`: clones a paragraph and replaces mapped characters in its text nodes.
- The Fanqie extraction branch counts remaining private-use characters and displays a warning if some remain encoded.

Important limitations:
- Only the two font IDs currently in the lookup table are recognized.
- Some table positions contain `?`, which are deliberately not substituted.
- Fanqie may rotate font identifiers, change mappings, or change its page DOM.
- A successful download does not prove every character was decoded. Review the extension warning and compare a sample against the browser-rendered page when validating a new font.
- The lookup-table approach is character substitution, not machine translation; it aims to preserve the original Chinese wording.

Trailing counters are removed only when a 1–3 digit number follows sentence-ending punctuation at the end of a text line; numbers elsewhere are preserved. The extension README credits the public reference mapping source: https://github.com/naiyQAQ/fanqie-assistant. Re-check source licensing and attribution requirements before redistributing copied mapping data or substantially expanding the tables.

## 6. Permissions and privacy

The manifest currently requests:
- `activeTab`
- `scripting`
- `storage`
- `nativeMessaging`
- `downloads`

No Google API host permission is required.

Minimum Firefox version: 109. The extension's Gecko ID is `page-text-extractor@example.local`.

The extension processes chapter/page content locally. Only uncached titles are sent to DeepL Desktop, which may use its online service. Translations are cached in Firefox local storage. The publishing workflow communicates with Mozilla Add-ons and GitHub Pages to sign and distribute the extension.

## 7. Local development and installation

### Temporary development install
1. Clone or download this repository.
2. In Firefox, open `about:debugging#/runtime/this-firefox`.
3. Choose **Load Temporary Add-on**.
4. Select `extension/manifest.json`.

Temporary add-ons are removed when Firefox restarts.

### Permanent installation
Use the signed XPI published by the repository's GitHub Pages update pipeline. The stable update manifest URL embedded in the extension is:

https://shotgunwaffle3.github.io/page-text-extractor/updates.json

Firefox periodically checks this URL for updates. In `about:addons`, use the gear menu and **Check for Updates** to request a manual check.

## 8. Release and automatic-update pipeline

Workflow: `.github/workflows/publish.yml`

Trigger: pushing a Git tag matching `v*`.

The workflow:
1. Checks out the tagged source.
2. Installs Node.js 22 and `web-ext`.
3. Verifies that the tag version (without the leading `v`) matches `extension/manifest.json`.
4. Signs the extension with Mozilla using the unlisted distribution channel.
5. Creates a versioned XPI and `updates.json`.
6. Deploys those files to GitHub Pages.

Required GitHub Actions secrets:
- `WEB_EXT_API_KEY`
- `WEB_EXT_API_SECRET`

Never put these values in source files, documentation, commits, screenshots, or chat messages. If they need to be replaced, update them in repository Settings → Secrets and variables → Actions.

For a new release:
1. Make and review source changes.
2. Increase `version` in `extension/manifest.json`.
3. Commit the changes to `main`.
4. Create and publish a GitHub release with a matching tag, e.g. manifest version `1.2.0` → tag `v1.2.0`.
5. Confirm the GitHub Actions run completes successfully.
6. Confirm the Pages update manifest and XPI are published.
7. Test a manual update in Firefox and test the changed behavior.

The tag and manifest version must match exactly. Do not reuse an existing version number or tag.

## 9. Current verified state

As of 2026-12-18, main contains manifest version 1.3.1. The user approved the 1.3.1 temporary Firefox test build after testing chapter-heading preservation. Development build reports recorded 21 passing automated tests (14 filename, 2 mock native messaging, 5 output formatting); these were not rerun during this documentation handoff. The stable ZIP and release notes were prepared. Creation of the v1.3.1 release/tag, Mozilla signing, Pages deployment and installed Firefox update verification remain unconfirmed; verify these before publishing or claiming release completion. The last previously documented successful published version is v1.1.2.

## 10. Guidance for future ChatGPT sessions

Before changing code:
1. Read this file, `DEVELOPMENT_ROADMAP.md`, and `CHANGELOG.md`.
2. Fetch the current repository files from the default branch; do not assume an old chat summary reflects the latest code.
3. Check the current manifest version, latest release, and latest Actions run.
4. Preserve existing working behavior for general websites, JJWXC, and Fanqie unless the requested change specifically alters it.
5. Do not claim live browser testing unless the extension was actually tested in Firefox.
6. Explain the change in plain language and give the user a short, step-by-step test plan.

Repository state is the source of truth for code. These documents are a maintenance handoff, not a substitute for inspecting current source before edits.

## 11. Documentation maintenance rule

For every future code or behavior update, update the relevant project documentation in the same change set whenever applicable:
- Add a `CHANGELOG.md` entry for each user-visible change, bug fix, release, or important technical decision.
- Update `PROJECT_DOCUMENTATION.md` when architecture, extraction behavior, mappings, permissions, dependencies, installation, or release procedures change.
- Update `DEVELOPMENT_ROADMAP.md` when tasks are completed, new limitations are discovered, or priorities/future work change.
- Update the root or extension README when user-facing instructions or the project entry point changes.

Before finishing an update, check that the documentation matches the actual source and release state. Commit related documentation alongside the code change where possible. Do not document an unverified test as successful; distinguish automated checks, workflow success, and user-reported browser testing. If a change is documentation-only, do not create a new extension release unless the user requests one or the workflow requires it.

## Release packaging convention

Every distributed ZIP (release, test, prototype or development build) must contain a single root folder exactly matching the ZIP filename without `.zip`, including version and suffix. Verify the archive root before distribution.

## Chapter heading preservation

Translate only the book title. Preserve the original chapter heading before the body, separately from filename parsing and numeric counter cleanup. Avoid duplicating an identical opening heading. Retain existing source URL behavior.

## Windows DeepL handoff

Use Windows 11, Python 3, Firefox 109+ and DeepL Desktop in Text mode with English selected. Run `powershell -ExecutionPolicy Bypass -File .\native\install.ps1` from the extracted permanent folder; retain that folder for the registered native helper. No Google or DeepL API key is needed. The helper uses Windows UI Automation and clipboard interaction; restoration is best effort. Cached titles bypass DeepL. Uncached translation failures must show red errors, not silently download untranslated titles. Preserve the one-button popup and background execution. Avoid overlapping requests. JJWXC chapterid takes precedence; Fanqie reader IDs are not chapter numbers. Regression examples: JJWXC novelid=2575714&chapterid=1 (犯罪心理, heading 一沙 01); Fanqie reader/6985746826926227975 (北派盗墓笔记, heading 第8章 水缸). Preserve heading numbers and original Chinese body. Run `node --test tests/*.test.js` before releases. Keep ZIP root exactly equal to archive basename. Future sessions must inspect live repository state first.
