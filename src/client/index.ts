import type { NotifyOptions, NotifyConfig } from '../shared/types';

let config: NotifyConfig = {
  maxVisible: 4,
  defaultDuration: 5000,
  defaultPosition: 'top-right',
  sounds: { enabled: true, success: '', error: '', warning: '', info: '' },
  stacking: true,
};

// Request config from server
emitNet('juns-notify:requestConfig');

onNet('juns-notify:config', (serverConfig: NotifyConfig) => {
  config = serverConfig;
  SendNUIMessage({ action: 'setConfig', config });
});

// Receive notification from server
onNet('juns-notify:show', (opts: NotifyOptions) => {
  showNotification(opts);
});

function showNotification(opts: NotifyOptions): void {
  SendNUIMessage({
    action: 'notify',
    notification: {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      message: opts.message,
      type: opts.type ?? 'info',
      title: opts.title,
      duration: opts.duration ?? config.defaultDuration,
      position: opts.position ?? config.defaultPosition,
      icon: opts.icon,
      sound: opts.sound ?? config.sounds.enabled,
      progress: opts.progress ?? false,
    },
  });

  // Play sound if enabled
  if ((opts.sound ?? config.sounds.enabled) && config.sounds.enabled) {
    const soundName = config.sounds[opts.type ?? 'info'];
    if (soundName) {
      PlaySoundFrontend(-1, 'SELECT', 'HUD_FRONTEND_DEFAULT_SOUNDSET', false);
    }
  }
}

// Client-side export
exports('Notify', (opts: NotifyOptions) => showNotification(opts));

// ESC to dismiss all
RegisterNuiCallbackType('dismissAll');
on('__cfx_nui:dismissAll', (_data: unknown, cb: (result: unknown) => void) => {
  cb({});
});

// Handle dismiss callback from NUI
RegisterNuiCallbackType('dismiss');
on('__cfx_nui:dismiss', (_data: unknown, cb: (result: unknown) => void) => {
  cb({});
});
