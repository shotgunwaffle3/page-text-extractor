# DeepL Desktop native helper

Requires Windows 11, Python 3, Firefox and DeepL Desktop. From the repository root run `powershell -ExecutionPolicy Bypass -File .\native\install.ps1`. Keep the registered folder in place. Open DeepL in Text mode with English selected and click Download Page Text in Firefox. Existing DeepL source text is replaced; avoid keyboard and clipboard interaction. Clipboard restoration is best effort. No API key required. Failed translations stop the download. Uninstall registration with `Remove-Item HKCU:\Software\Mozilla\NativeMessagingHosts\page_text_extractor_deepl`.
