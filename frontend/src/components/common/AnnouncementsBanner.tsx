import { useEffect, useState } from 'react';
import { Megaphone, X } from 'lucide-react';
import { fetchActiveAnnouncements } from '../../services/adminService';

export function AnnouncementsBanner() {
  const [items, setItems] = useState<Array<{ id: string; title: string; message: string; priority: string }>>([]);
  const [dismissed, setDismissed] = useState<Record<string, boolean>>({});

  useEffect(() => {
    fetchActiveAnnouncements().then(setItems).catch(() => {});
  }, []);

  const visible = items.filter((a) => !dismissed[a.id]).slice(0, 1);
  if (visible.length === 0) return null;

  const a = visible[0];
  return (
    <div
      className={`mb-4 flex items-start justify-between gap-3 rounded-xl border px-4 py-2.5 text-sm ${
        a.priority === 'URGENT'
          ? 'border-red-200 bg-red-50 text-red-900'
          : a.priority === 'HIGH'
          ? 'border-amber-200 bg-amber-50 text-amber-900'
          : 'border-blue-200 bg-blue-50 text-blue-900'
      }`}
    >
      <div className="flex items-start gap-2.5">
        <Megaphone className="mt-0.5 h-4 w-4 shrink-0" />
        <div>
          <span className="font-semibold">{a.title}:</span>{' '}
          <span className="opacity-90">{a.message}</span>
        </div>
      </div>
      <button
        type="button"
        onClick={() => setDismissed((prev) => ({ ...prev, [a.id]: true }))}
        className="shrink-0 opacity-70 hover:opacity-100"
        aria-label="Dismiss announcement"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
