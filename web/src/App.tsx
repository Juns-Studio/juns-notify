import { useNotifications } from './hooks/useNotifications';
import { NotifyContainer } from './components/NotifyContainer';
import type { NotifyPosition } from './types';

const POSITIONS: NotifyPosition[] = [
  'top-right',
  'top-left',
  'top-center',
  'bottom-right',
  'bottom-left',
  'bottom-center',
];

export function App() {
  const { grouped, dismiss } = useNotifications();

  return (
    <>
      {POSITIONS.map(pos => {
        const notifications = grouped.get(pos);
        if (!notifications || notifications.length === 0) return null;
        return (
          <NotifyContainer
            key={pos}
            position={pos}
            notifications={notifications}
            onDismiss={dismiss}
          />
        );
      })}
    </>
  );
}
