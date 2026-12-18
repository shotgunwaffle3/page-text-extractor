# Page Text Extractor (Firefox)

A local Firefox extension that extracts the main readable text from the active webpage and downloads it as a UTF-8 text file.

- Includes the page title and original URL.
- Uses the page title as the filename.
- Runs locally; it does not send page content to a server.
- Uses a general article heuristic with a JJWXC-specific chapter extraction branch.

Install temporarily for development from `about:debugging` by selecting this folder's `manifest.json`. For permanent installation and automatic updates, use the signed XPI published through this repository's GitHub Pages site.

The extension requires Firefox 109 or newer and requests only `activeTab` and `scripting`.
