# Device Preview — Chrome extension

This is the **same preview as the web app**: a centered phone on a light canvas.

It does **not** attach Chrome’s debugger to the site you are browsing. That was what squashed the page to the left and resized the window.

## Chrome Web Store package

**Never** zip the whole `Mobile_preview` repo. That puts `manifest.json` under a folder and Chrome rejects it.

From the project root:

```bash
npm run pack:extension
```

Upload only:

```text
dist/Mobile_preview.zip
```

or the copy on your Desktop with the same name.

Required layout (verified by the packer):

```text
Mobile_preview.zip
├── manifest.json          ← must be at the ZIP root
├── background.js
├── preview.html
├── icons/
└── …
```

Wrong (will fail upload):

```text
Mobile_preview.zip
└── Mobile_preview/
    └── extension/
        └── manifest.json
```

## Update from a broken install

1. If a green bar says “Device Preview started debugging this browser”, click **Cancel**
2. `chrome://extensions` → Device Preview → **Reload**
3. Open any website → click the extension

A **new tab** opens with the phone in the **middle** of the page. Your original tab stays full size.

Sites that normally block iframes (Reddit, X, Google) are allowed inside this preview by stripping frame headers. Reload the extension after updating so Chrome grants the new permission.
