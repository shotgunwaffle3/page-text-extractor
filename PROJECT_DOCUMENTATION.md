# Page Text Extractor — Project Documentation

Last updated: 2026-12-18  
Current source version: **1.1.2**  
Repository: https://github.com/shotgunwaffle3/page-text-extractor

## 1. Project purpose

Page Text Extractor is a Firefox extension that extracts the main readable text from the active webpage and saves it as a UTF-8 `.txt` file. It runs in the browser. Chapter/page text stays local; when configured, only the page title is sent to Google Cloud Translation.

The extension has site-specific extraction paths for JJWXC and Fanqie Novel, plus a general article-extraction path for other websites.

## 2. Current behavior

| Website | Extraction behavior | Text-file contents |
|---|---|---|
| General websites | Scores likely article/main-content containers and extracts headings, paragraphs, quotes, preformatted text, and list items. | Page title, source URL, blank line, article text. |
| JJWXC (`jjwxc.net`) | Uses the chapter heading and page layout to locate chapter content; attempts to stop before page controls. Finds the novel-level title separately and detects common `第n章/节/回` headings. | Translated novel title when configured (otherwise original title), optional `CHn` suffix, blank line, chapter body. Source URL is omitted. |
| Fanqie (`fanqienovel.com`) | Extracts paragraphs from `.muye-reader-content`, then decodes characters for two recognized custom font IDs. | Page title, source URL, blank line, decoded chapter text. |

The filename is derived from the selected title, sanitized for filesystem compatibility, and limited to 150 characters before the `.txt` extension. For all supported websites, the page title is optionally translated to English through Google Cloud Translation. Only the title is sent to Google; extracted page text remains local. Users save their own API key in Firefox extension storage. For JJWXC, the detected chapter number is appended as `CHn`. Trailing 1–3 digit counters appended after sentence-ending punctuation at the end of text lines are removed from extracted text.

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
│   ├── popup.js              # Extraction, decoding, and download logic
│   └── README.md             # User-facing extension notes
├── PROJECT_DOCUMENTATION.md  # This architecture and maintenance guide
├── DEVELOPMENT_ROADMAP.md    # Known limitations and future work
├── CHANGELOG.md              # Version history and technical decisions
└── README.md                 # Repository starting point and release instructions
```

## 4. Architecture and execution flow

1. The user opens the extension popup and clicks **Extract & Download**.
2. `popup.js` queries the active tab.
3. The extension calls `browser.scripting.executeScript` to run the self-contained `extractMainArticle()` function in that tab.
4. The extractor chooses a site-specific branch:
   - Fanqie: locate reader paragraphs, identify known font classes, and replace mapped private-use Unicode characters.
   - JJWXC: locate chapter body and novel title using the site's page structure.
   - Other pages: score likely article containers and extract their readable blocks.
5. The popup receives the extracted title, URL, text, and optional warning.
6. It creates a UTF-8 Blob, creates a temporary object URL, and clicks a hidden download link.
7. The object URL is revoked after a delay so the download has time to begin.

The extraction function is serialized into the active tab by Firefox. Keep it self-contained: do not assume helper functions defined outside `extractMainArticle()` are available inside the page context.

## 5. Fanqie custom-font decoding

Some Fanqie chapter text uses private-use Unicode code points that are rendered as Chinese characters by a custom webfont. The extension maps those code points back to readable characters.

Relevant implementation in `extension/popup.js`:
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

The extension also declares a host permission for `https://translation.googleapis.com/*` so the popup can request title translation. No chapter text is sent to that service.

Minimum Firefox version: 109. The extension's Gecko ID is `page-text-extractor@example.local`.

The extension processes chapter/page content locally. If a user configures Google Cloud Translation, only the page title is sent to Google for translation; extracted page text is not transmitted. The user's API key is stored in Firefox extension local storage. The publishing workflow communicates with Mozilla Add-ons and GitHub Pages to sign and distribute the extension.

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

As of 2026-12-18:
- Repository source manifest version: **1.1.2**.
- GitHub release/tag `v1.1.2` exists.
- The `v1.1.2` GitHub Actions signing-and-publishing workflow run completed successfully.
- The user reported that Fanqie extraction/decoding works on the tested page and subsequently said it also works on other pages.
- This is user-reported functional testing, not an automated test suite or independent testing across every Fanqie font variant.
- No formal automated unit/integration tests are currently present in the repository.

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
