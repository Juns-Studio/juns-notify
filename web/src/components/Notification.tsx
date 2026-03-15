import { useEffect, useState } from 'react';
import type { Notification as NotificationType } from '../types';

interface Props {
  notification: NotificationType & { exiting?: boolean };
  onDismiss: (id: string) => void;
}

const TYPE_ICONS: Record<string, string> = {
  success: '✓',
  error: '✕',
  warning: '⚠',
  info: 'ℹ',
};

export function NotificationCard({ notification, onDismiss }: Props) {
  const [progress, setProgress] = useState(100);

  useEffect(() => {
    if (!notification.progress) return;

    const start = Date.now();
    const duration = notification.duration;

    const frame = () => {
      const elapsed = Date.now() - start;
      const remaining = Math.max(0, 100 - (elapsed / duration) * 100);
      setProgress(remaining);
      if (remaining > 0) requestAnimationFrame(frame);
    };

    const id = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(id);
  }, [notification.progress, notification.duration]);

  const className = [
    'notification',
    `notification--${notification.type}`,
    notification.exiting ? 'notification--exiting' : '',
  ].filter(Boolean).join(' ');

  return (
    <div className={className} onClick={() => onDismiss(notification.id)}>
      <div className="notification__icon">
        {notification.icon ?? TYPE_ICONS[notification.type]}
      </div>

      <div className="notification__content">
        {notification.title && (
          <div className="notification__title">{notification.title}</div>
        )}
        <div className="notification__message">{notification.message}</div>
      </div>

      {(notification.count ?? 1) > 1 && (
        <div className="notification__count">{notification.count}</div>
      )}

      {notification.progress && (
        <div
          className="notification__progress"
          style={{ width: `${progress}%`, transition: 'none' }}
        />
      )}
    </div>
  );
}
