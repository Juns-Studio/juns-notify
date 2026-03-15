import type { NotifyOptions, NotifyConfig } from '../shared/types';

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
