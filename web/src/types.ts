export type NotifyType = 'success' | 'error' | 'warning' | 'info';

export type NotifyPosition =
  | 'top-right'
  | 'top-left'
  | 'top-center'
  | 'bottom-right'
  | 'bottom-left'
  | 'bottom-center';

export interface Notification {
  id: string;
  message: string;
  type: NotifyType;
  title?: string;
  duration: number;
  position: NotifyPosition;
  icon?: string;
  sound: boolean;
  progress: boolean;
  count?: number;
  createdAt: number;
}

export interface NotifyTypeColors {
  accent: string;
  top: string;
  bottom: string;
}

export interface NotifyTheme {
  text: string;
  textMuted: string;
  success: NotifyTypeColors;
  error: NotifyTypeColors;
  warning: NotifyTypeColors;
  info: NotifyTypeColors;
  borderRadius: string;
  width: string;
}

export interface NotifyConfig {
  maxVisible: number;
  defaultDuration: number;
  defaultPosition: NotifyPosition;
  sounds: {
    enabled: boolean;
    success: string;
    error: string;
    warning: string;
    info: string;
  };
  stacking: boolean;
  theme: NotifyTheme;
}
