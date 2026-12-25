'use client';

import { useEffect, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import type { LocaleCode } from '@/i18n/locales';

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  category: string;
  severity: string;
  is_read: boolean;
  created_at: string | null;
}

export default function AlertsPage() {
  const t = useTranslations();
  const locale = useLocale() as LocaleCode;

  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/v1/notifications');
      if (res.ok) {
        const data = await res.json();
        setNotifications(data.notifications || []);
        setUnreadCount(data.unread_count || 0);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (id: string) => {
    try {
      const res = await fetch(`/api/v1/notifications/${id}/read`, { method: 'PUT' });
      if (res.ok) {
        setNotifications((prev) =>
          prev.map((n) => (n.id === id ? { ...n, is_read: true } : n))
        );
        setUnreadCount((prev) => Math.max(0, prev - 1));
      }
    } catch {
      // ignore
    }
  };

  const markAllRead = async () => {
    try {
      const res = await fetch('/api/v1/notifications/mark-all-read', { method: 'POST' });
      if (res.ok) {
        setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
        setUnreadCount(0);
      }
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {t('alerts.title')}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {t('alerts.subtitle')}
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            onClick={markAllRead}
            className="rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 shadow-sm hover:bg-slate-50"
          >
            {t('alerts.markAllRead')}
          </button>
        )}
      </div>

      {loading ? (
        <div className="py-16 text-center text-sm text-slate-500">{t('common.loading')}</div>
      ) : notifications.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm">
          <p className="text-sm font-semibold text-slate-700">{t('alerts.empty')}</p>
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm divide-y divide-slate-100">
          {notifications.map((n) => (
            <div
              key={n.id}
              className={`py-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between transition ${
                !n.is_read ? 'bg-amber-50/30 -mx-6 px-6' : ''
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  {!n.is_read && (
                    <span className="h-2 w-2 rounded-full bg-amber-500 shrink-0" />
                  )}
                  <span className="font-bold text-slate-900 text-sm">{n.title}</span>
                  <span className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
                    n.severity === 'high' ? 'bg-red-100 text-red-800' :
                    n.severity === 'medium' ? 'bg-amber-100 text-amber-800' :
                    'bg-blue-100 text-blue-800'
                  }`}>
                    {n.severity}
                  </span>
                  <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] text-slate-600 uppercase">
                    {n.category}
                  </span>
                </div>
                <p className="text-xs text-slate-600 max-w-xl">{n.message}</p>
                {n.created_at && (
                  <span className="text-[10px] text-slate-400 block">{new Date(n.created_at).toLocaleDateString()}</span>
                )}
              </div>

              {!n.is_read && (
                <button
                  onClick={() => markAsRead(n.id)}
                  className="shrink-0 rounded-lg border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50"
                >
                  वाचले म्हणून चिन्हांकित करा
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
