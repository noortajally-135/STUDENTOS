import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { Bell, CheckCheck } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import {
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  openNotificationStream,
  type AppNotification,
} from '../lib/notifications';

function formatRelative(iso: string) {
  const ms = Date.now() - Date.parse(iso);
  if (!Number.isFinite(ms) || ms < 0) return 'Just now';
  const mins = Math.floor(ms / 60_000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(iso).toLocaleDateString();
}

type PanelPos = { top: number; left: number; width: number };

export function NotificationBell() {
  const { accessToken } = useAuth();
  const navigate = useNavigate();
  const panelId = useId();
  const btnRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<PanelPos | null>(null);
  const [items, setItems] = useState<AppNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!accessToken) return;
    setLoading(true);
    setError(null);
    try {
      const data = await listNotifications(accessToken);
      setItems(data.notifications);
      setUnreadCount(data.unreadCount);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load notifications');
    } finally {
      setLoading(false);
    }
  }, [accessToken]);

  const updatePosition = useCallback(() => {
    const btn = btnRef.current;
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const width = Math.min(340, window.innerWidth - 16);
    let left = rect.right - width;
    left = Math.max(8, Math.min(left, window.innerWidth - width - 8));
    const top = Math.min(rect.bottom + 8, window.innerHeight - 24);
    setPos({ top, left, width });
  }, []);

  useEffect(() => {
    if (!accessToken) {
      setItems([]);
      setUnreadCount(0);
      return;
    }

    void refresh();

    const closeStream = openNotificationStream(accessToken, {
      onNotification: (n) => {
        setItems((prev) => {
          if (prev.some((x) => x.id === n.id)) return prev;
          return [n, ...prev].slice(0, 50);
        });
        if (!n.readAt) setUnreadCount((c) => c + 1);
      },
      onRead: (payload) => {
        if (payload.all) {
          setItems((prev) =>
            prev.map((n) => (n.readAt ? n : { ...n, readAt: new Date().toISOString() })),
          );
          setUnreadCount(0);
          return;
        }
        if (payload.id) {
          setItems((prev) =>
            prev.map((n) =>
              n.id === payload.id ? { ...n, readAt: n.readAt ?? new Date().toISOString() } : n,
            ),
          );
          setUnreadCount((c) => Math.max(0, c - 1));
        }
      },
      onUnread: (count) => setUnreadCount(count),
    });

    const poll = window.setInterval(() => {
      void refresh();
    }, 60_000);

    return () => {
      closeStream();
      window.clearInterval(poll);
    };
  }, [accessToken, refresh]);

  useLayoutEffect(() => {
    if (!open) {
      setPos(null);
      return;
    }
    updatePosition();
    const onResize = () => updatePosition();
    window.addEventListener('resize', onResize);
    window.addEventListener('scroll', onResize, true);
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', onResize, true);
    };
  }, [open, updatePosition]);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node;
      if (btnRef.current?.contains(target)) return;
      if (panelRef.current?.contains(target)) return;
      setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointer);
    document.addEventListener('touchstart', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onPointer);
      document.removeEventListener('touchstart', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  async function onOpenToggle() {
    const next = !open;
    setOpen(next);
    if (next) await refresh();
  }

  async function onItemClick(item: AppNotification) {
    if (!accessToken) return;
    if (!item.readAt) {
      try {
        await markNotificationRead(accessToken, item.id);
        setItems((prev) =>
          prev.map((n) =>
            n.id === item.id ? { ...n, readAt: n.readAt ?? new Date().toISOString() } : n,
          ),
        );
        setUnreadCount((c) => Math.max(0, c - 1));
      } catch {
        /* keep unread */
      }
    }
    setOpen(false);
    if (item.href) navigate(item.href);
  }

  async function onMarkAll() {
    if (!accessToken || unreadCount === 0) return;
    try {
      await markAllNotificationsRead(accessToken);
      setItems((prev) =>
        prev.map((n) => (n.readAt ? n : { ...n, readAt: new Date().toISOString() })),
      );
      setUnreadCount(0);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not mark all read');
    }
  }

  const panel =
    open && pos && typeof document !== 'undefined'
      ? createPortal(
          <div
            ref={panelRef}
            className="notif-panel"
            id={panelId}
            role="dialog"
            aria-label="Notifications"
            style={{ top: pos.top, left: pos.left, width: pos.width }}
          >
            <div className="notif-panel-head">
              <div className="notif-panel-titles">
                <strong>Notifications</strong>
                {unreadCount > 0 ? <span>{unreadCount} new</span> : <span>Up to date</span>}
              </div>
              <button
                type="button"
                className="notif-mark-all"
                onClick={() => void onMarkAll()}
                disabled={unreadCount === 0}
              >
                <CheckCheck size={15} aria-hidden />
                Mark all
              </button>
            </div>

            {error ? <p className="notif-error">{error}</p> : null}

            <div className="notif-list">
              {loading && items.length === 0 ? (
                <p className="notif-empty">Loading…</p>
              ) : items.length === 0 ? (
                <p className="notif-empty">No notifications yet.</p>
              ) : (
                items.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={item.readAt ? 'notif-item' : 'notif-item unread'}
                    onClick={() => void onItemClick(item)}
                  >
                    {!item.readAt ? <span className="notif-dot" aria-hidden /> : null}
                    <span className="notif-item-copy">
                      <span className="notif-item-title">{item.title}</span>
                      <span className="notif-item-body">{item.body}</span>
                      <span className="notif-item-meta">{formatRelative(item.createdAt)}</span>
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>,
          document.body,
        )
      : null;

  return (
    <div className="notif-root">
      <button
        ref={btnRef}
        type="button"
        className={open ? 'top-icon-btn notif-trigger open' : 'top-icon-btn notif-trigger'}
        aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : 'Notifications'}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => void onOpenToggle()}
      >
        <Bell size={18} aria-hidden />
        {unreadCount > 0 ? (
          <span className="notif-badge" aria-hidden>
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        ) : null}
      </button>
      {panel}
    </div>
  );
}
