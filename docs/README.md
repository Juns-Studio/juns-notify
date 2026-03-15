# juns-notify

Notification system for FiveM with queue management, stacking, animations, and the Juns dark theme.

## Installation

1. Place `juns-notify` in your resources folder
2. Add `ensure juns-notify` to your server.cfg
3. Copy `config/config.default.json` to `config/config.json` and customize

### Dependencies

None required. Works standalone on any framework.

### Optional Integration

- **juns-bridge**: When juns-bridge is present, `Bridge.Notify()` automatically uses juns-notify
- **ox_lib compatibility**: Listens for `ox_lib:notify` events and renders them with Juns styling

## Configuration

`config/config.default.json`:

```json
{
  "maxVisible": 4,
  "defaultDuration": 5000,
  "defaultPosition": "top-right",
  "sounds": {
    "enabled": true,
    "success": "notification_success",
    "error": "notification_error",
    "warning": "notification_warning",
    "info": "notification_info"
  },
  "stacking": true
}
```

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `maxVisible` | number | 4 | Max notifications visible at once. Overflow removes oldest. |
| `defaultDuration` | number | 5000 | Default display time in ms |
| `defaultPosition` | string | `"top-right"` | Default position. See positions below. |
| `sounds.enabled` | boolean | true | Play sound on notification |
| `stacking` | boolean | true | Stack identical notifications with count badge |

### Positions

`top-right` | `top-left` | `top-center` | `bottom-right` | `bottom-left` | `bottom-center`

## Features

1. **4 types**: success (green), error (red), warning (amber), info (indigo)
2. **6 positions**: All corners + top/bottom center
3. **Queue system**: Max visible limit with FIFO overflow
4. **Stacking**: Identical messages show count badge instead of duplicating
5. **Animation**: Slide in/out with fade. Direction matches position.
6. **Progress bar**: Optional countdown bar inside notification
7. **Dismissable**: Click to dismiss individual. ESC dismisses all.
8. **Sounds**: Audio cue per type (configurable, can disable)

## Server-Side API

### Exports

#### `Notify`

Send a notification to a specific player.

```typescript
exports['juns-notify'].Notify(source: number, opts: NotifyOptions): void
```

```typescript
exports['juns-notify'].Notify(source, {
  message: 'Payment received: $500',
  type: 'success',
  title: 'Bank',
  duration: 5000,
  position: 'top-right',
  icon: '💰',
  sound: true,
  progress: true,
});
```

#### `NotifyAll`

Send a notification to all connected players.

```typescript
exports['juns-notify'].NotifyAll(opts: NotifyOptions): void
```

```typescript
exports['juns-notify'].NotifyAll({
  message: 'Server restart in 5 minutes',
  type: 'warning',
  title: 'System',
  duration: 10000,
});
```

### NotifyOptions

```typescript
interface NotifyOptions {
  message: string;                    // Required. The notification text.
  type?: 'success' | 'error' | 'warning' | 'info';  // Default: 'info'
  title?: string;                     // Optional title above message
  duration?: number;                  // ms. Default: config.defaultDuration (5000)
  position?: NotifyPosition;         // Default: config.defaultPosition ('top-right')
  icon?: string;                      // Custom icon (emoji or text). Default: type icon
  sound?: boolean;                    // Play sound. Default: config.sounds.enabled
  progress?: boolean;                 // Show countdown progress bar. Default: false
}
```

## Client-Side API

### Exports

#### `Notify`

Show a notification on the local client.

```typescript
exports['juns-notify'].Notify(opts: NotifyOptions): void
```

```typescript
// From client-side code
exports['juns-notify'].Notify({
  message: 'Inventory full',
  type: 'error',
  duration: 3000,
});
```

## Events

### Server Events

| Event | Direction | Payload | Description |
|-------|-----------|---------|-------------|
| `juns-notify:show` | Server → Client | `NotifyOptions` | Triggers notification on client |
| `juns-notify:requestConfig` | Client → Server | — | Client requests config |
| `juns-notify:config` | Server → Client | `NotifyConfig` | Server sends config to client |

### ox_lib Compatibility

juns-notify listens for `ox_lib:notify` events and converts them to Juns format:

```typescript
// This ox_lib call will be intercepted and rendered by juns-notify
TriggerEvent('ox_lib:notify', {
  description: 'Something happened',
  type: 'success',
  duration: 5000,
});
```

## Usage Examples

### Basic notification

```typescript
// Server
exports['juns-notify'].Notify(source, {
  message: 'You received $500',
  type: 'success',
});
```

### With title and progress

```typescript
exports['juns-notify'].Notify(source, {
  title: 'Fishing',
  message: 'Reeling in...',
  type: 'info',
  duration: 8000,
  progress: true,
});
```

### Error with custom position

```typescript
exports['juns-notify'].Notify(source, {
  message: 'You do not have permission',
  type: 'error',
  position: 'top-center',
  duration: 3000,
});
```

### Server-wide announcement

```typescript
exports['juns-notify'].NotifyAll({
  title: 'Event',
  message: 'Race starting at the airport in 2 minutes!',
  type: 'warning',
  duration: 15000,
  position: 'top-center',
});
```

### Client-side usage

```typescript
// client/index.ts
exports['juns-notify'].Notify({
  message: 'Lockpick broke!',
  type: 'error',
  icon: '🔧',
});
```

## Customization

### CSS Theming

Override CSS custom properties to match your server's style. The NUI uses CSS tokens defined in `web/src/theme/tokens.css`:

```css
:root {
  --jn-bg: rgba(17, 17, 27, 0.95);
  --jn-success: #22c55e;
  --jn-error: #ef4444;
  --jn-warning: #f59e0b;
  --jn-info: #6366f1;
  --jn-width: 340px;
  --jn-radius: 8px;
  --jn-font: 'Inter', system-ui, sans-serif;
}
```

### Stacking Behavior

When `stacking: true`, identical notifications (same message + type) show a count badge instead of creating duplicates. The timer resets on each duplicate.

## Troubleshooting

| Issue | Solution |
|-------|----------|
| Notifications not appearing | Check `ensure juns-notify` is in server.cfg |
| No sound | Set `sounds.enabled: true` in config |
| Too many notifications | Lower `maxVisible` in config |
| Wrong position | Set `defaultPosition` or pass `position` per notification |
| ox_lib notifications not caught | Ensure juns-notify starts before scripts using ox_lib |
