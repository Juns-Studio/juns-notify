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
}
