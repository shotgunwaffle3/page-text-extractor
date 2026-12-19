# Page Text Extractor 1.3.1

Windows 11 / Firefox 109+ / Python 3 / DeepL Desktop.

## Installation
Extract the release ZIP into a permanent folder. Open PowerShell in that folder and run `powershell -ExecutionPolicy Bypass -File .\native\install.ps1`. Keep the registered helper folder intact. Install the signed XPI from GitHub Pages once the signing workflow succeeds. For development, load `extension/manifest.json` through `about:debugging`.

Open DeepL Desktop in Text mode with English selected, then click **Download Page Text**. Only uncached book/page titles are sent to DeepL (which may use its online service). Chapter headings and body remain in their original language. JJWXC omits the source URL; other pages retain it. Errors appear in red when reopening the popup. No untranslated download is started on translation failure. Avoid keyboard and clipboard interaction during translation; clipboard restoration is best effort.

Fanqie decoding uses known font mappings from https://github.com/naiyQAQ/fanqie-assistant; unknown mappings may remain encoded.

Run regression tests with `node --test tests/*.test.js`. See the repository PROJECT_DOCUMENTATION.md for packaging rules.
