import { isDemoAccessToken } from '../demo/sampleAuth';
import { apiBase, apiFetch } from './api';

export type AppNotification = {
  id: string;
  type: string;
  title: string;
  body: string;
  href: string | null;
  readAt: string | null;
  createdAt: string;
};

export async function listNotifications(accessToken: string) {
  if (isDemoAccessToken(accessToken)) {
    return { notifications: [] as AppNotification[], unreadCount: 0 };
  }
  return apiFetch<{ notifications: AppNotification[]; unreadCount: number }>('/notifications', {
    accessToken,
  });
}

export async function fetchUnreadCount(accessToken: string) {
  if (isDemoAccessToken(accessToken)) {
    return { unreadCount: 0 };
  }
  return apiFetch<{ unreadCount: number }>('/notifications/unread-count', { accessToken });
}

export async function markNotificationRead(accessToken: string, id: string) {
  if (isDemoAccessToken(accessToken)) {
    return {
      notification: {
        id,
        type: 'demo',
        title: '',
        body: '',
        href: null,
        readAt: new Date().toISOString(),
        createdAt: new Date().toISOString(),
      } satisfies AppNotification,
    };
  }
  return apiFetch<{ notification: AppNotification }>(`/notifications/${id}/read`, {
    method: 'POST',
    accessToken,
  });
}

export async function markAllNotificationsRead(accessToken: string) {
  if (isDemoAccessToken(accessToken)) {
    return { count: 0 };
  }
  return apiFetch<{ count: number }>('/notifications/read-all', {
    method: 'POST',
    accessToken,
  });
}

export function openNotificationStream(
  accessToken: string,
  handlers: {
    onNotification?: (n: AppNotification) => void;
    onRead?: (payload: { id?: string; all?: boolean }) => void;
    onUnread?: (count: number) => void;
    onError?: () => void;
  },
) {
  if (isDemoAccessToken(accessToken)) {
    handlers.onUnread?.(0);
    return () => undefined;
  }

  const url = `${apiBase}/notifications/stream?accessToken=${encodeURIComponent(accessToken)}`;
  const source = new EventSource(url);

  source.addEventListener('notification', (event) => {
    try {
      const data = JSON.parse((event as MessageEvent).data) as { notification: AppNotification };
      handlers.onNotification?.(data.notification);
    } catch {
      /* ignore malformed */
    }
  });

  source.addEventListener('read', (event) => {
    try {
      const data = JSON.parse((event as MessageEvent).data) as { id?: string; all?: boolean };
      handlers.onRead?.(data);
    } catch {
      /* ignore */
    }
  });

  source.addEventListener('unread', (event) => {
    try {
      const data = JSON.parse((event as MessageEvent).data) as { unreadCount: number };
      handlers.onUnread?.(data.unreadCount);
    } catch {
      /* ignore */
    }
  });

  source.onerror = () => {
    handlers.onError?.();
  };

  return () => source.close();
}
