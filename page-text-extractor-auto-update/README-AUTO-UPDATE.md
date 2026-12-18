# Page Text Extractor — automatic Firefox updates

This starter repository is configured to sign the extension with Mozilla for **unlisted self-distribution** and publish a Firefox update manifest plus the signed `.xpi` on GitHub Pages whenever a `v*` Git tag is pushed.

## Before you start

- Create/sign in to a GitHub account.
- Create/sign in to an AMO (addons.mozilla.org) developer account.
- Use a **public** GitHub repository if your GitHub plan does not include Pages for private repositories.
- Never commit Mozilla API credentials to this repository.

## One-time configuration

1. Create a repository named `page-text-extractor` on GitHub. Upload the contents of this folder to its default branch (`main`). Keep the `extension` and `.github` folders at the repository root.
2. Open `extension/manifest.json`. Replace `YOUR_GITHUB_USERNAME` in `browser_specific_settings.gecko.update_url` with your GitHub username. Keep the repository portion `/page-text-extractor/updates.json` unchanged unless you chose a different repository name.
3. On AMO, generate API credentials for signing extensions. In GitHub, open **Settings → Secrets and variables → Actions → New repository secret**. Add:
   - `WEB_EXT_API_KEY` = the AMO API key / JWT issuer
   - `WEB_EXT_API_SECRET` = the AMO API secret / JWT secret
4. In GitHub, open **Settings → Pages** and set **Source** to **GitHub Actions**.
5. Commit the manifest change to `main`.

## First signed install

1. Confirm `extension/manifest.json` has version `1.1.0` (or the version you intend to release).
2. Create and push a matching tag, for example `v1.1.0`, from the commit containing the extension:

   ```bash
   git tag v1.1.0
   git push origin v1.1.0
   ```

3. In GitHub, open **Actions** and wait for **Sign and publish Firefox extension** to finish successfully.
4. Download the signed XPI from:
   `https://YOUR_GITHUB_USERNAME.github.io/page-text-extractor/page-text-extractor-1.1.0.xpi`
5. In Firefox, open `about:addons`, click the gear menu, choose **Install Add-on From File…**, and select the downloaded XPI. Remove the old temporary add-on first if it is still loaded from `about:debugging`.

## Publishing future updates

1. Make the code changes under `extension/`.
2. Increase `extension/manifest.json`'s `version` (for example `1.1.0` → `1.1.1`).
3. Commit and push to `main`.
4. Create and push a matching tag such as `v1.1.1`:

   ```bash
   git tag v1.1.1
   git push origin v1.1.1
   ```

GitHub Actions signs the extension with Mozilla, regenerates `updates.json`, and deploys the signed XPI to GitHub Pages. Firefox periodically checks the update URL embedded in the installed extension. The `update_url` must remain stable; Firefox keeps using the URL from the installed copy.

## Security notes

- Keep `WEB_EXT_API_SECRET` only in GitHub Actions Secrets. Never paste it into chat, a source file, or a public issue.
- The repository source and published XPI/update manifest are public when using GitHub Pages on a public repository.
- A tag alone does not change the installed extension. The extension version in `manifest.json` must be higher than the installed version, and the pushed tag must match it.
