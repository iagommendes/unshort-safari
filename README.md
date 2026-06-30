# unshort-safari

An open-source **Safari Web Extension** (iOS & macOS) that completely hides YouTube Shorts from `m.youtube.com` — the bottom navigation tab, home feed shelves, search results, and channel tabs.

Built with TypeScript and esbuild. No heavy frameworks. Zero dependencies at runtime.

---

## How it works

The extension injects a CSS file at `document_start` (before first paint) that targets YouTube's custom Web Components using their `ytm-` prefixed element names. A lightweight MutationObserver script handles elements that arrive via infinite scroll or SPA navigation, and patches `history.pushState` to re-run hiding after in-app page transitions.

## What gets hidden

| Surface | Element hidden |
|---|---|
| Bottom navigation | Shorts tab (`ytm-pivot-bar-item-renderer:has(.pivot-shorts)`) |
| Home feed | Reel/Shorts shelves (`ytm-reel-shelf-renderer`) |
| Home feed | Shorts lockup cards (`ytm-shorts-lockup-view-model`) |
| Search results | Shorts video cards (via `[data-style="SHORTS"]` badge) |
| Channel page | Shorts tab (`yt-tab-shape[tab-title="Shorts"]`) |
| Search grid | Shorts grid shelf (`grid-shelf-view-model:has(ytm-shorts-lockup-view-model)`) |

---

## Development

### Prerequisites

- **Node.js** 18+
- **macOS** with Xcode 15+ (for iOS simulator / real device testing)
- **Safari 26+** (for folder-based loading on macOS without Xcode)

### Install

```bash
npm install
```

### Build

```bash
npm run build          # one-shot build → extension/
npm run build:watch    # watch mode, rebuilds in ~100ms on save
npm run typecheck      # TypeScript type checking only
```

### Project structure

```
src/                        TypeScript source
├── background.ts           Service worker (install defaults, relay messages)
├── content/
│   ├── content.ts          Content script entry point
│   ├── selectors.ts        All DOM selectors in one place
│   └── observer.ts         MutationObserver + throttle safety
├── popup/
│   └── popup.ts            Popup toggle logic
└── types/
    └── global.d.ts         Declares browser global for WebExtension API

extension/                  Extension resources (loaded by Safari)
├── manifest.json
├── content.css             Static CSS rules (injected at document_start)
├── content.js              Bundled content script
├── background.js           Bundled service worker
├── popup/
│   ├── popup.html
│   ├── popup.css
│   └── popup.js
└── icons/
    ├── icon-16.png
    ├── icon-48.png
    └── icon-128.png
```

---

## Testing

### macOS — Safari 26 (fastest loop, no Xcode needed)

Safari 26 supports loading extensions directly from a folder:

1. **Safari → Settings → Advanced → Show features for web developers**
2. **Develop → Developer Settings → Allow unsigned extensions** (requires Touch ID)
3. **File → Open Extension Folder…** → select the `extension/` directory
4. **Safari → Settings → Extensions → unshort-safari** → toggle on
5. Run `npm run build:watch` in a terminal — each save rebuilds automatically
6. Reload the extension folder in Safari to pick up changes

> The extension is unloaded when Safari quits (developer-only behaviour).

### iOS Simulator — Xcode (no Apple Developer account required)

1. Generate the Xcode project (one-time):

```bash
xcrun safari-web-extension-packager extension/ \
  --app-name "unshort-safari" \
  --bundle-identifier "com.yourname.unshort-safari" \
  --platforms iOS \
  --swift \
  --out Xcode/
```

2. Open `Xcode/unshort-safari.xcodeproj`
3. Select an iPhone Simulator target → **Product → Run** (`Cmd+R`)
4. In the Simulator: **Settings → Safari → Extensions → unshort-safari** → on
5. Open Safari → navigate to `m.youtube.com`
6. Debug via macOS Safari: **Develop → Simulator → m.youtube.com**

After changing source files: `npm run build` then run again from Xcode.

### Real iPhone — Free Apple Developer Account (7-day certificate)

1. Sign in to Xcode: **Xcode → Settings → Accounts** → add your Apple ID
2. Select the app target → **Signing & Capabilities** → set Team to your Personal Team
3. Connect iPhone via USB and trust the Mac
4. Select the iPhone as run destination → **Product → Run**
5. On iPhone: **Settings → General → VPN & Device Management** → trust your certificate
6. **Settings → Safari → Extensions → unshort-safari** → toggle on

> Free developer certificates expire every 7 days. Re-sign by running from Xcode again.

**Debugging on device:**
- Enable **Settings → Safari → Advanced → Web Inspector** on the iPhone
- In macOS Safari: **Develop → [Device Name] → m.youtube.com**
- Console: `document.querySelectorAll("ytm-pivot-bar-item-renderer")` to verify selectors

---

## Popup

The toolbar popup provides an on/off toggle. The preference is stored in `browser.storage.local` and takes effect immediately in any open `m.youtube.com` tab without a page reload.

---

## Contributing

1. Fork and clone the repo
2. `npm install && npm run build:watch`
3. Load the `extension/` folder in Safari
4. Make changes in `src/`, verify with `npm run typecheck`
5. Open a PR — CI runs typecheck + build on every push

---

## License

MIT
