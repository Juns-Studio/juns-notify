import type { NotifyOptions, NotifyConfig, NotifyTheme, NotifyTypeColors } from '../shared/types';

const DEFAULT_THEME: NotifyTheme = {
  text: '#ffffff',
  textMuted: 'rgba(255, 255, 255, 0.78)',
  success: { accent: '#22c55e', top: '#16a34a', bottom: '#14532d' },
  error:   { accent: '#ef4444', top: '#dc2626', bottom: '#7f1d1d' },
  warning: { accent: '#f59e0b', top: '#d97706', bottom: '#78350f' },
  info:    { accent: '#6366f1', top: '#4f46e5', bottom: '#312e81' },
  borderRadius: '8px',
  width: '340px',
};

function mergeTypeColors(raw: Partial<NotifyTypeColors> | undefined, fallback: NotifyTypeColors): NotifyTypeColors {
  return {
    accent: raw?.accent ?? fallback.accent,
    top:    raw?.top    ?? fallback.top,
    bottom: raw?.bottom ?? fallback.bottom,
  };
}

function loadTheme(raw: Record<string, unknown> | undefined): NotifyTheme {
  const t = (raw ?? {}) as Partial<NotifyTheme>;
  return {
    text:         t.text         ?? DEFAULT_THEME.text,
    textMuted:    t.textMuted    ?? DEFAULT_THEME.textMuted,
    success:      mergeTypeColors(t.success, DEFAULT_THEME.success),
    error:        mergeTypeColors(t.error,   DEFAULT_THEME.error),
    warning:      mergeTypeColors(t.warning, DEFAULT_THEME.warning),
    info:         mergeTypeColors(t.info,    DEFAULT_THEME.info),
    borderRadius: t.borderRadius ?? DEFAULT_THEME.borderRadius,
    width:        t.width        ?? DEFAULT_THEME.width,
  };
}

function loadConfig(): NotifyConfig {
  const raw = JSON.parse(
    LoadResourceFile(GetCurrentResourceName(), 'config/config.json') ||
    LoadResourceFile(GetCurrentResourceName(), 'config/config.default.json') || '{}'
  );
  return {
    maxVisible: raw.maxVisible ?? 4,
    defaultDuration: raw.defaultDuration ?? 5000,
    defaultPosition: raw.defaultPosition ?? 'top-right',
    sounds: {
      enabled: raw.sounds?.enabled ?? true,
      success: raw.sounds?.success ?? 'notification_success',
      error: raw.sounds?.error ?? 'notification_error',
      warning: raw.sounds?.warning ?? 'notification_warning',
      info: raw.sounds?.info ?? 'notification_info',
    },
    stacking: raw.stacking ?? true,
    theme: loadTheme(raw.theme),
  };
}

const config = loadConfig();

function notify(source: number, opts: NotifyOptions): void {
  TriggerClientEvent('juns-notify:show', source, {
    message: opts.message,
    type: opts.type ?? 'info',
    title: opts.title,
    duration: opts.duration ?? config.defaultDuration,
    position: opts.position ?? config.defaultPosition,
    icon: opts.icon,
    sound: opts.sound ?? config.sounds.enabled,
    progress: opts.progress ?? false,
  });
}

function notifyAll(opts: NotifyOptions): void {
  TriggerClientEvent('juns-notify:show', -1, {
    message: opts.message,
    type: opts.type ?? 'info',
    title: opts.title,
    duration: opts.duration ?? config.defaultDuration,
    position: opts.position ?? config.defaultPosition,
    icon: opts.icon,
    sound: opts.sound ?? config.sounds.enabled,
    progress: opts.progress ?? false,
  });
}

// Register exports
exports('Notify', (source: number, opts: NotifyOptions) => notify(source, opts));
exports('NotifyAll', (opts: NotifyOptions) => notifyAll(opts));
exports('GetConfig', () => ({ ...config }));

// ox_lib compatibility — listen for ox_lib:notify events
onNet('__cfx_internal:httpResponse', () => {}); // noop to ensure net handler exists

// Listen for ox_lib notify format
onNet('ox_lib:notify', (opts: Record<string, unknown>) => {
  const src = (source as unknown) as number;
  notify(src, {
    message: (opts.description ?? opts.message ?? '') as string,
    type: (opts.type ?? 'info') as NotifyOptions['type'],
    title: opts.title as string | undefined,
    duration: opts.duration as number | undefined,
    position: opts.position as NotifyOptions['position'],
    icon: opts.icon as string | undefined,
  });
});

// Send config to client on request
onNet('juns-notify:requestConfig', () => {
  const src = (source as unknown) as number;
  TriggerClientEvent('juns-notify:config', src, config);
});

const version = GetResourceMetadata(GetCurrentResourceName(), 'version', 0) ?? '1.0.0';
console.log(`[juns-notify] v${version} loaded`);
