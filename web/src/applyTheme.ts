import type { NotifyTheme } from './types';

/**
 * Apply the theme block (received from the server config) as CSS custom
 * properties on :root. Anything the user didn't override stays at the
 * fallback value baked into tokens.css.
 */
export function applyTheme(theme: NotifyTheme): void {
  const root = document.documentElement;
  const set = (name: string, value: string | undefined) => {
    if (value !== undefined) root.style.setProperty(name, value);
  };

  set('--jn-text',       theme.text);
  set('--jn-text-muted', theme.textMuted);

  set('--jn-success',     theme.success?.accent);
  set('--jn-success-top', theme.success?.top);
  set('--jn-success-bot', theme.success?.bottom);

  set('--jn-error',       theme.error?.accent);
  set('--jn-error-top',   theme.error?.top);
  set('--jn-error-bot',   theme.error?.bottom);

  set('--jn-warning',     theme.warning?.accent);
  set('--jn-warning-top', theme.warning?.top);
  set('--jn-warning-bot', theme.warning?.bottom);

  set('--jn-info',     theme.info?.accent);
  set('--jn-info-top', theme.info?.top);
  set('--jn-info-bot', theme.info?.bottom);

  set('--jn-radius', theme.borderRadius);
  set('--jn-width',  theme.width);
}
