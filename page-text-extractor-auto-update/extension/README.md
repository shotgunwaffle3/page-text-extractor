# Page Text Extractor (Firefox)

A small Firefox extension that extracts the main readable text from the active webpage and downloads it as a UTF-8 `.txt` file.

## Features

- Article-focused extraction using semantic article/main containers and a text-density heuristic.
- Includes the page title and original URL at the top of the text file.
- Uses the page title as the filename, sanitized for common filesystem restrictions.
- Starts a direct file download using an extension-page Blob URL and an `<a download>` link. The destination follows Firefox download preferences.
- Runs locally; it does not send page content to a server.

## Extraction implementation

This first version uses a self-contained article-extraction heuristic rather than Mozilla Readability. It works on many conventional article layouts, but unusual markup, infinite-scroll pages, and heavily scripted sites may need tuning. It has no runtime dependencies and does not fetch code from the internet.

## Install temporarily in Firefox

1. Extract `page-text-extractor.zip` to a folder.
2. In Firefox, open `about:debugging`.
3. Choose **This Firefox**.
4. Click **Load Temporary Add-on…**.
5. Select `manifest.json` inside the extracted `page-text-extractor` folder.
6. Open a normal HTTP or HTTPS article page.
7. Click the extension toolbar icon, then **Extract & Download**.
8. Find the `.txt` file in Firefox Downloads. Its save location follows Firefox Settings → General → Files and Applications. Enable “Always ask you where to save files” if you want Firefox to prompt for a location.

Temporary add-ons are removed when Firefox restarts. Load it again from `about:debugging` after a restart.

## Development

- Edit `popup.html`, `popup.css`, or `popup.js`.
- Return to `about:debugging` and click **Reload** for the extension.
- Refresh the webpage before testing extraction changes if needed.

## Permissions

- `activeTab`: access the current tab after the user invokes the extension.
- `scripting`: run the extractor in the active tab.
- No `downloads` permission is needed; the extension uses a normal download link created in its own popup page.

The extension does not request broad persistent access to all websites.

## Limitations

- Firefox internal pages (`about:*`), the Add-ons website, PDF viewer pages, and other browser-protected pages cannot be extracted.
- Extraction is best-effort; the selected article container varies by website.
- Only content currently present in the page DOM can be extracted.
