import type { Notification, NotifyPosition } from '../types';
import { NotificationCard } from './Notification';

interface Props {
  position: NotifyPosition;
  notifications: (Notification & { exiting?: boolean })[];
  onDismiss: (id: string) => void;
}

export function NotifyContainer({ position, notifications, onDismiss }: Props) {
  if (notifications.length === 0) return null;

  return (
    <div className={`notify-container notify-container--${position}`}>
      {notifications.map(n => (
        <NotificationCard key={n.id} notification={n} onDismiss={onDismiss} />
      ))}
    </div>
  );
}
