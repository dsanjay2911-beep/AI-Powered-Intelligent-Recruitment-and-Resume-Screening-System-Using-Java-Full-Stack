import { useEffect, useState } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import {
  fetchNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '../../services/notificationService';
import { NotificationItem } from '../../types/portal';

export function NotificationsPage() {
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    fetchNotifications().then(setItems).catch(() => setItems([])).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const unread = items.filter((n) => !n.read).length;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="premium-banner relative overflow-hidden rounded-3xl p-7 text-white shadow-lg">
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-blue-100">
              <Bell className="h-3.5 w-3.5" /> {unread} Unread
            </span>
            <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight sm:text-3xl">Notifications</h1>
            <p className="mt-1 text-sm text-slate-200">
              Real-time alerts for applications, status updates, shortlists, interviews, and announcements.
            </p>
          </div>
          {unread > 0 && (
            <Button variant="secondary" size="sm" onClick={() => void markAllNotificationsRead().then(load)}>
              <CheckCheck className="h-4 w-4" /> Mark All Read
            </Button>
          )}
        </div>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading notifications..." />
      ) : items.length === 0 ? (
        <EmptyState title="No notifications" description="You are all caught up." />
      ) : (
        <div className="space-y-3">
          {items.map((n) => (
            <div
              key={n.id}
              className={`flex items-start justify-between gap-4 rounded-2xl border p-4 shadow-sm transition ${
                n.read
                  ? 'border-slate-200/80 bg-white opacity-80'
                  : 'border-blue-200 border-l-4 border-l-enterprise-blue bg-blue-50/35'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${n.read ? 'bg-slate-100 text-slate-400' : 'bg-blue-100 text-enterprise-blue'}`}>
                  <Bell className="h-4 w-4" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-bold text-ink">{n.title}</h3>
                    {!n.read && <Badge variant="indigo">New</Badge>}
                  </div>
                  <p className="mt-0.5 text-sm text-slate-600">{n.message}</p>
                  <p className="mt-1 text-[11px] text-muted">{new Date(n.createdAt).toLocaleString()}</p>
                </div>
              </div>
              {!n.read && (
                <Button variant="secondary" size="sm" onClick={() => void markNotificationRead(n.id).then(load)}>
                  Mark Read
                </Button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
