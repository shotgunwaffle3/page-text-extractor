# Page Text Extractor (Firefox)

A local Firefox extension that extracts readable webpage text and downloads it as a UTF-8 `.txt` file.

## Output

- **JJWXC chapter pages:** the text file contains the novel title, a blank line, and the chapter body. It omits the chapter heading and source URL. The filename is the novel title.
- **Other websites:** the text file contains the page title, original URL, and extracted article text. The filename is the page title.

The extension runs locally and does not send page content to a server.

## Installation and updates

For permanent installation, use the signed XPI published through this repository's GitHub Pages site. Firefox checks the update manifest at the stable URL embedded in `manifest.json`.

For development, the extension can be loaded temporarily from `about:debugging` by selecting this folder's `manifest.json`.

## Permissions

The extension requires Firefox 109 or newer and requests only `activeTab` and `scripting`.
