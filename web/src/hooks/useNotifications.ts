import { useState, useEffect, useCallback, useRef } from 'react';
import type { Notification, NotifyConfig, NotifyPosition } from '../types';
import { applyTheme } from '../applyTheme';

const DEFAULT_CONFIG: NotifyConfig = {
  maxVisible: 4,
  defaultDuration: 5000,
  defaultPosition: 'top-right',
  sounds: { enabled: true, success: '', error: '', warning: '', info: '' },
  stacking: true,
  theme: {
    text: '#ffffff',
    textMuted: 'rgba(255, 255, 255, 0.78)',
    success: { accent: '#22c55e', top: '#16a34a', bottom: '#14532d' },
    error:   { accent: '#ef4444', top: '#dc2626', bottom: '#7f1d1d' },
    warning: { accent: '#f59e0b', top: '#d97706', bottom: '#78350f' },
    info:    { accent: '#6366f1', top: '#4f46e5', bottom: '#312e81' },
    borderRadius: '8px',
    width: '340px',
  },
};

export function useNotifications() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [config, setConfig] = useState<NotifyConfig>(DEFAULT_CONFIG);
  const timersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  const dismiss = useCallback((id: string) => {
    const timer = timersRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timersRef.current.delete(id);
    }

    setNotifications(prev =>
      prev.map(n => n.id === id ? { ...n, exiting: true } as Notification & { exiting: boolean } : n)
    );

    // Remove after animation
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 300);
  }, []);

  const dismissAll = useCallback(() => {
    for (const timer of timersRef.current.values()) {
      clearTimeout(timer);
    }
    timersRef.current.clear();
    setNotifications([]);
  }, []);

  const addNotification = useCallback((notification: Notification) => {
    setNotifications(prev => {
      // Stacking: if same message + type exists, increment count
      if (config.stacking) {
        const existing = prev.find(
          n => n.message === notification.message && n.type === notification.type && !('exiting' in n && (n as Notification & { exiting?: boolean }).exiting)
        );
        if (existing) {
          // Reset timer
          const timer = timersRef.current.get(existing.id);
          if (timer) clearTimeout(timer);

          timersRef.current.set(existing.id, setTimeout(() => dismiss(existing.id), notification.duration));

          return prev.map(n =>
            n.id === existing.id ? { ...n, count: (n.count ?? 1) + 1, createdAt: Date.now() } : n
          );
        }
      }

      // Enforce max visible — remove oldest if over limit
      let updated = [...prev, { ...notification, createdAt: Date.now() }];
      while (updated.filter(n => !('exiting' in n && (n as Notification & { exiting?: boolean }).exiting)).length > config.maxVisible) {
        const oldest = updated.find(n => !('exiting' in n && (n as Notification & { exiting?: boolean }).exiting));
        if (oldest) {
          const timer = timersRef.current.get(oldest.id);
          if (timer) clearTimeout(timer);
          timersRef.current.delete(oldest.id);
          updated = updated.filter(n => n.id !== oldest.id);
        } else break;
      }

      return updated;
    });

    // Auto-dismiss timer
    timersRef.current.set(notification.id, setTimeout(() => dismiss(notification.id), notification.duration));
  }, [config.stacking, config.maxVisible, dismiss]);

  useEffect(() => {
    const handler = (event: MessageEvent) => {
      const data = event.data;
      if (!data || typeof data !== 'object') return;

      if (data.action === 'notify' && data.notification) {
        addNotification(data.notification as Notification);
      } else if (data.action === 'setConfig' && data.config) {
        const next = data.config as NotifyConfig;
        setConfig(next);
        if (next.theme) applyTheme(next.theme);
      } else if (data.action === 'dismissAll') {
        dismissAll();
      }
    };

    window.addEventListener('message', handler);

    // ESC key to dismiss all
    const keyHandler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        dismissAll();
        fetch(`https://${getResourceName()}/dismissAll`, { method: 'POST', body: '{}' }).catch(() => {});
      }
    };
    window.addEventListener('keydown', keyHandler);

    return () => {
      window.removeEventListener('message', handler);
      window.removeEventListener('keydown', keyHandler);
    };
  }, [addNotification, dismissAll]);

  // Group by position
  const grouped = new Map<NotifyPosition, (Notification & { exiting?: boolean })[]>();
  for (const n of notifications) {
    const pos = n.position;
    if (!grouped.has(pos)) grouped.set(pos, []);
    grouped.get(pos)!.push(n as Notification & { exiting?: boolean });
  }

  return { grouped, dismiss, dismissAll, config };
}

function getResourceName(): string {
  return ((window as unknown as Record<string, unknown>).__cfx_nui_resource as string) ?? 'juns-notify';
}
