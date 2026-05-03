# juns-notify

Notification system for FiveM. Framework-agnostic, fully themable via JSON, sub-millisecond resmon.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![FiveM](https://img.shields.io/badge/FiveM-cerulean-orange)](https://fivem.net)

> **Status:** v1.0.0 — production-ready. Free and open-source under the MIT license.

---

## Features

- **4 types** — success, error, warning, info, each with type-specific gradient colors and an accent rail.
- **6 positions** — `top-right`, `top-left`, `top-center`, `bottom-right`, `bottom-left`, `bottom-center`.
- **Queue management** — `maxVisible` cap with FIFO overflow.
- **Stacking** — identical messages collapse into one toast with a count badge instead of duplicating.
- **Animations** — slide in/out with fade. Direction matches anchor.
- **Optional progress bar** — countdown bar inside the toast.
- **Sound effects** — per-type configurable, can disable globally.
- **Click-to-dismiss** + ESC clears all.
- **Fully config-driven theming** — colors, gradients, border radius, width all in `config.json`. No NUI rebuild required.
- **ox_lib compatibility** — server-side `ox_lib:notify` listener catches one common pattern. See [Limitations](#limitations) for the full coverage matrix.

---

## Installation

1. Download the latest release from [GitHub Releases](https://github.com/Juns-Studio/juns-notify/releases) (the `juns-notify-v{version}.zip`).
2. Extract into your server's `resources/[juns]/` directory (the bracketed folder is conventional grouping; juns-notify itself loads as `juns-notify`).
3. Add to your `server.cfg`:
   ```cfg
   ensure juns-notify
   ```
4. (Optional) Customise — copy `config/config.default.json` to `config/config.json` and edit. The loader prefers `config.json` and falls back to the default, so your overrides survive resource updates.
5. Restart the server.

### Dependencies

None. Works on QBCore, QBX, ESX, juns-core, or no framework at all.

---

## Configuration

Edit `config/config.json` (copy `config.default.json` first). All keys are optional — anything you omit falls back to the shipped default.

```json
{
  "maxVisible": 4,
  "defaultDuration": 5000,
  "defaultPosition": "top-right",
  "sounds": {
    "enabled": true,
    "success": "notification_success",
    "error":   "notification_error",
    "warning": "notification_warning",
    "info":    "notification_info"
  },
  "stacking": true,

  "theme": {
    "text":         "#ffffff",
    "textMuted":    "rgba(255, 255, 255, 0.78)",

    "success": { "accent": "#22c55e", "top": "#16a34a", "bottom": "#14532d" },
    "error":   { "accent": "#ef4444", "top": "#dc2626", "bottom": "#7f1d1d" },
    "warning": { "accent": "#f59e0b", "top": "#d97706", "bottom": "#78350f" },
    "info":    { "accent": "#6366f1", "top": "#4f46e5", "bottom": "#312e81" },

    "borderRadius": "8px",
    "width":        "340px"
  }
}
```

| Option | Type | Default | Purpose |
|---|---|---|---|
| `maxVisible` | number | `4` | Max concurrent toasts per position. |
| `defaultDuration` | number | `5000` | Display time in ms. |
| `defaultPosition` | string | `"top-right"` | Anchor when not specified per call. |
| `sounds.enabled` | boolean | `true` | Global sound toggle. |
| `stacking` | boolean | `true` | Collapse identical messages. |
| `theme.text` / `textMuted` | CSS color | white / 78% white | Title and message colors. |
| `theme.{type}.accent` | CSS color | type-specific | Left rail accent + progress bar. |
| `theme.{type}.top` / `bottom` | CSS color | type-specific | Vertical gradient stops on the toast. |
| `theme.borderRadius` | CSS length | `"8px"` | Corner radius. |
| `theme.width` | CSS length | `"340px"` | Toast width. |

### Restart to apply

After editing `config/config.json`, run `restart juns-notify` in the server console — the new theme is pushed to all connected clients automatically. No NUI bundle rebuild needed.

---

## Server API

```ts
interface NotifyOptions {
  message:   string;
  type?:     'success' | 'error' | 'warning' | 'info';   // default: 'info'
  title?:    string;
  duration?: number;       // ms; default: config.defaultDuration
  position?: NotifyPosition;
  icon?:     string;       // any text/emoji
  sound?:    boolean;      // default: config.sounds.enabled
  progress?: boolean;      // countdown bar; default: false
}

exports['juns-notify'].Notify(source: number, opts: NotifyOptions): void
exports['juns-notify'].NotifyAll(opts: NotifyOptions): void
exports['juns-notify'].GetConfig(): NotifyConfig
```

### Examples

```lua
-- Lua
exports['juns-notify']:Notify(source, {
    message  = 'You received $500',
    type     = 'success',
    title    = 'Bank',
    duration = 5000,
})

exports['juns-notify']:NotifyAll({
    message  = 'Server restart in 5 minutes',
    type     = 'warning',
    duration = 10000,
    position = 'top-center',
})
```

```ts
// TypeScript / JavaScript
exports['juns-notify'].Notify(source, {
  title: 'Fishing',
  message: 'Reeling in...',
  type: 'info',
  duration: 8000,
  progress: true,
});
```

---

## Client API

```ts
exports['juns-notify'].Notify(opts: NotifyOptions): void
```

Skips the server roundtrip — useful for purely local feedback (e.g. inventory-full prompts in client UI).

```lua
exports['juns-notify']:Notify({
    message = 'Lockpick broke',
    type    = 'error',
    icon    = '🔧',
})
```

---

## Events

| Event | Direction | Payload | Description |
|---|---|---|---|
| `juns-notify:show` | Server → Client | `NotifyOptions` | Internal — fired by server `Notify()`. |
| `juns-notify:requestConfig` | Client → Server | — | Client requests config on resource start. |
| `juns-notify:config` | Server → Client | `NotifyConfig` | Server pushes config (including theme) to client. |

---

## Limitations

`lib.notify({...})` and `TriggerClientEvent('ox_lib:notify', src, opts)` are **not fully intercepted** in v1.0.0. The current coverage:

| Caller pattern | Covered? |
|---|---|
| `exports['juns-notify']:Notify(...)` | ✅ Direct path. |
| `onNet('ox_lib:notify')` — server receives client-fired event | ✅ Server-side listener. |
| `TriggerClientEvent('ox_lib:notify', src, opts)` — server-to-client | ❌ ox_lib's client handler fires, not ours. |
| `lib.notify({...})` — pure client call | ❌ Each FiveM resource gets its own `lib` table; we can't reach across resources. |

For frameworks that wrap notifications through `exports.<framework>:Notify(...)` (QBX, QBCore via custom adapter), patch that wrapper to call `exports['juns-notify']:Notify(...)` for full coverage. A non-fork strategy for ox_lib is on the v1.1 roadmap.

---

## Building from source

You only need this section if you're modifying juns-notify itself. End users should download a release zip.

### Requirements

- Node.js ≥ 20
- pnpm ≥ 9 (`npm i -g pnpm`)

### Setup

```bash
pnpm install
cd web && pnpm install && cd ..
```

### Develop

```bash
pnpm build          # esbuild server + client
pnpm build:web      # vite build NUI
pnpm build:all      # both
pnpm typecheck:all  # tsc --noEmit on both projects
```

After a build, copy the resource folder into your test server's `resources/[juns]/juns-notify/`.

### Release a new version

```bash
# Bump version in package.json first, then:
pnpm release
```

Outputs:
- `release/juns-notify/` — clean folder, no source/build infra
- `release/juns-notify-v{version}.zip` — ready to attach to a GitHub Release

The script runs a fresh production build, stages only the files FiveM needs, and (on Windows) zips via PowerShell. Use `pnpm release --no-zip` if you'd rather zip manually, or `pnpm release --skip-build` if you only want to re-stage.

---

## Contributing

PRs and issues welcome. Before opening a PR:

- Run `pnpm typecheck:all` and make sure both projects pass.
- Run `pnpm build:all` and verify the resource still works end-to-end on a test server.
- Match the existing code style (ESBuild + Vite, React 19, no extra runtime deps).

For larger changes (new features, behavior changes), open an issue first so we can talk through the approach before you spend time coding.

## License

MIT — Copyright (c) 2026 Juns Studio. See [LICENSE](LICENSE).

You may freely use, modify, redistribute, and sell juns-notify as part of your own work, including in commercial server packages. The only obligation is to keep the copyright notice with substantial portions of the source. We'd also appreciate a credit somewhere visible if you use it.

Built and maintained by [Juns Studio](https://junsstudio.net) — [juns@junsstudio.net](mailto:juns@junsstudio.net)
