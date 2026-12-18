# Page Text Extractor — automatic Firefox updates

This repository contains the Firefox extension source and a GitHub Actions workflow that signs each tagged release with Mozilla for unlisted distribution and publishes the signed XPI plus Firefox update manifest to GitHub Pages.

## One-time setup

1. In repository **Settings → Secrets and variables → Actions**, add:
   - `WEB_EXT_API_KEY`: Mozilla Add-ons JWT issuer
   - `WEB_EXT_API_SECRET`: Mozilla Add-ons JWT secret
2. In **Settings → Pages**, set the build and deployment source to **GitHub Actions**.
3. Keep the repository public if your GitHub plan requires a public repository for Pages.
4. The extension update URL is fixed to `https://shotgunwaffle3.github.io/page-text-extractor/updates.json`. Do not change it after installing the signed extension.

## First release

The manifest version is `1.1.0`. After adding the two secrets and enabling Pages, create and push tag `v1.1.0` on the commit containing this source. The workflow checks that the tag matches the manifest version, signs with Mozilla using the unlisted channel, and deploys the XPI and `updates.json`.

## Future releases

Update the version in `extension/manifest.json`, commit the changes, then push a matching tag (for example `v1.1.1`). Firefox periodically checks the update manifest.

Never commit or share Mozilla API credentials. The repository and published signed XPI are public.
