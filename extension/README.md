# Page Text Extractor (Firefox)

A local Firefox extension that extracts readable webpage text and downloads it as a UTF-8 `.txt` file.

## Output

- **JJWXC chapter pages:** the text file contains the novel title, a blank line, and the chapter body. It omits the chapter heading and source URL. The filename is the novel title.
- **Fanqie Novel chapter pages:** the extractor reads the chapter reader and decodes two known custom-font maps before saving. The file contains the page title, original URL, and chapter text. If Fanqie changes to an unrecognized font map, the extension warns that some characters remain encoded.
- **Other websites:** the text file contains the page title, original URL, and extracted article text. The filename is the page title.

The extension runs locally and does not send page content to a server.

## Installation and updates

For permanent installation, use the signed XPI published through this repository's GitHub Pages site. Firefox checks the update manifest at the stable URL embedded in `manifest.json`.

For development, the extension can be loaded temporarily from `about:debugging` by selecting this folder's `manifest.json`.

## Permissions

The extension requires Firefox 109 or newer and requests only `activeTab` and `scripting`.


Fanqie font decoding uses known private-use Unicode mappings. Reference mapping tables: [naiyQAQ/fanqie-assistant](https://github.com/naiyQAQ/fanqie-assistant). The site may rotate or replace its font maps, so complete decoding is not guaranteed for every chapter.
