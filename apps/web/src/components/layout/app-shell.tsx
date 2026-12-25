'use client';

import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';

import { Link, usePathname, useRouter } from '@/i18n/navigation';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { LanguageSwitcher } from '../ui/language-switcher';
import { ThemeSwitcher } from '../ui/theme-switcher';
import { api } from '@/lib/api-client';

type AppShellProps = { children: React.ReactNode; title: string };

type NavKey =
  | 'dashboard'
  | 'bills'
  | 'analysis'
  | 'savings'
  | 'simulator'
  | 'audit'
  | 'chat'
  | 'reports'
  | 'settings';

type NavItem = { key: NavKey; href: string; icon: string };

const primaryNavItems: NavItem[] = [
  { key: 'dashboard', href: '/dashboard', icon: '⌂' },
  { key: 'bills', href: '/bills', icon: '▤' },
  { key: 'analysis', href: '/analysis', icon: '◫' },
  { key: 'savings', href: '/savings', icon: '↗' },
  { key: 'simulator', href: '/simulator', icon: '◇' },
  { key: 'audit', href: '/audit', icon: '✓' },
  { key: 'chat', href: '/chat', icon: '✦' },
  { key: 'reports', href: '/reports', icon: '▥' },
  { key: 'settings', href: '/settings', icon: '⚙' },
];

export function AppShell({ children, title }: AppShellProps) {
  const t = useTranslations();
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [sites, setSites] = useState<any[]>([]);
  const [activeSite, setActiveSite] = useState<string>('Demo Industrial Site');
  const [unreadAlerts, setUnreadAlerts] = useState<number>(1);
  const [userName, setUserName] = useState<string>('Demo Customer');
  const [userInitials, setUserInitials] = useState<string>('RS');

  useEffect(() => {
    // Load persisted user if available
    try {
      const stored = localStorage.getItem('urjasutra_user');
      if (stored) {
        const u = JSON.parse(stored);
        if (u.full_name) {
          setUserName(u.full_name);
          const parts = u.full_name.trim().split(' ');
          setUserInitials(parts.map((p: string) => p[0]).join('').slice(0, 2).toUpperCase() || 'U');
        }
      }
    } catch {
      // safe fallback
    }

    api.getSites().then((res) => {
      if (res && res.sites && res.sites.length > 0) {
        setSites(res.sites);
        setActiveSite(res.sites[0].name);
      }
    }).catch(() => {
      // safe fallback
    });

    api.getNotifications().then((res) => {
      if (res && typeof res.unread_count === 'number') {
        setUnreadAlerts(res.unread_count);
      }
    }).catch(() => {
      // safe fallback
    });
  }, []);

  const handleLogout = () => {
    try {
      localStorage.removeItem('urjasutra_token');
      localStorage.removeItem('urjasutra_user');
    } catch {}
    router.push('/auth');
  };

  const mobileItems = primaryNavItems.filter((item) =>
    ['dashboard', 'bills', 'savings', 'chat'].includes(item.key)
  );

  return (
    <div className="app-shell flex min-h-screen bg-[var(--page-bg)]">
      {/* Desktop / Tablet Sidebar */}
      <aside
        className={`hidden border-e border-[var(--border)] bg-[var(--surface)] transition-[width] duration-200 md:flex md:flex-col ${
          collapsed ? 'w-[72px]' : 'w-[264px] md:max-lg:w-[72px]'
        }`}
      >
        <div className="flex min-h-16 items-center justify-between border-b border-[var(--border)] p-3">
          <Link href="/dashboard" className="flex min-w-0 items-center gap-2 font-bold text-[var(--green-900)]">
            <span
              className="grid size-9 shrink-0 place-items-center rounded-[var(--radius-sm)] bg-[var(--green-700)] font-extrabold text-white shadow-sm"
              aria-hidden="true"
            >
              U
            </span>
            {collapsed ? null : (
              <div className="truncate md:max-lg:hidden">
                <span className="text-base font-bold text-[var(--navy-900)]">UrjaSutra</span>
                <span className="block text-[10px] font-normal text-muted-foreground uppercase tracking-wider">
                  Energy Intelligence
                </span>
              </div>
            )}
          </Link>
          <Button
            variant="ghost"
            size="sm"
            aria-label={collapsed ? t('common.expandSidebar') : t('common.collapseSidebar')}
            onClick={() => setCollapsed((current) => !current)}
          >
            {collapsed ? '→' : '←'}
          </Button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1 overflow-y-auto p-3" aria-label="Main Navigation">
          {primaryNavItems.map((item) => {
            const active = pathname === item.href;
            const label = t(`nav.${item.key}`);
            return (
              <Link
                key={item.key}
                href={item.href}
                className={`flex min-h-10 items-center gap-3 rounded-[var(--radius-sm)] px-3 text-sm font-medium nav-link-interactive ${
                  active
                    ? 'bg-[var(--green-50)] text-[var(--green-900)] font-semibold border-l-2 border-[var(--green-700)] shadow-xs'
                    : 'text-[var(--text-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--text)]'
                }`}
                aria-current={active ? 'page' : undefined}
              >
                <span className="grid size-5 place-items-center text-sm" aria-hidden="true">
                  {item.icon}
                </span>
                {collapsed ? null : (
                  <span className="truncate md:max-lg:hidden">{label}</span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Bottom Upload CTA */}
        <div className="border-t border-[var(--border)] p-3">
          <Button asChild className="w-full justify-center gap-2" size="sm">
            <Link href="/upload">
              <span>+</span>
              {collapsed ? null : <span className="md:max-lg:hidden">{t('nav.uploadBill')}</span>}
            </Link>
          </Button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Persistent App Header */}
        <header className="sticky top-0 z-20 border-b border-[var(--border)] bg-[var(--surface)]/95 backdrop-blur shadow-xs">
          <div className="flex min-h-16 flex-wrap items-center justify-between gap-3 px-4 py-2.5 md:px-6">
            <div className="flex items-center gap-4">
              <h1 className="text-xl font-bold tracking-tight text-[var(--navy-900)]">{title}</h1>

              {/* Site Selector Dropdown */}
              <div className="hidden sm:flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-muted)] px-2.5 py-1 text-xs font-medium">
                <span className="text-muted-foreground">{t('common.site')}:</span>
                <span className="font-semibold text-[var(--navy-900)]">{activeSite}</span>
                <span className="text-muted-foreground text-[10px]">▼</span>
              </div>
            </div>

            {/* Right Action Controls */}
            <div className="flex items-center gap-2.5">
              {/* Quick Upload Button */}
              <Button asChild size="sm" variant="secondary" className="hidden sm:inline-flex gap-1.5 text-xs font-semibold">
                <Link href="/upload">
                  <span>+</span> {t('nav.uploadBill')}
                </Link>
              </Button>

              {/* Alerts Bell */}
              <Link
                href="/alerts"
                className="relative grid size-9 place-items-center rounded-md border border-[var(--border)] bg-[var(--surface)] text-sm hover:bg-[var(--surface-muted)]"
                title={t('nav.alerts')}
                aria-label={t('nav.alerts')}
              >
                <span>🔔</span>
                {unreadAlerts > 0 ? (
                  <span className="absolute -top-1 -right-1 flex size-4 items-center justify-center rounded-full bg-[var(--rose-600)] text-[10px] font-bold text-white">
                    {unreadAlerts}
                  </span>
                ) : null}
              </Link>

              <LanguageSwitcher />
              <ThemeSwitcher />

              {/* User Profile Avatar & Logout */}
              <div className="flex items-center gap-2 pl-2 border-s border-[var(--border)]">
                <div className="grid size-8 place-items-center rounded-full bg-[var(--navy-900)] text-xs font-semibold text-white shadow-xs">
                  {userInitials}
                </div>
                <div className="hidden xl:block text-left text-xs leading-tight">
                  <p className="font-semibold text-[var(--navy-900)]">{userName}</p>
                  <button
                    onClick={handleLogout}
                    className="text-[10px] text-muted-foreground hover:text-[var(--danger)] underline cursor-pointer"
                  >
                    {t('common.logout')}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Workspace Body */}
        <main id="content" className="container w-full flex-1 py-6 pb-24 md:py-8 md:pb-8">
          {children}
        </main>

        {/* Mobile Bottom Navigation */}
        <nav
          className="fixed inset-inline-0 bottom-0 z-30 border-t border-[var(--border)] bg-[var(--surface)] md:hidden shadow-lg"
          aria-label={t('common.mobileNav')}
        >
          <div className="grid grid-cols-5">
            {mobileItems.slice(0, 2).map((item) => (
              <Link
                key={item.key}
                href={item.href}
                className="flex min-h-16 flex-col items-center justify-center gap-1 px-1 text-[10px] text-muted-foreground hover:text-[var(--text)]"
              >
                <span className="text-base" aria-hidden="true">{item.icon}</span>
                <span className="truncate">{t(`nav.${item.key}`)}</span>
              </Link>
            ))}
            <Link
              href="/upload"
              className="flex min-h-16 flex-col items-center justify-center gap-1 px-1 text-[10px] font-semibold text-[var(--green-900)]"
            >
              <span
                className="grid size-9 place-items-center rounded-full bg-[var(--green-700)] text-lg text-white shadow-sm"
                aria-hidden="true"
              >
                +
              </span>
              <span>{t('nav.upload')}</span>
            </Link>
            {mobileItems.slice(2).map((item) => (
              <Link
                key={item.key}
                href={item.href}
                className="flex min-h-16 flex-col items-center justify-center gap-1 px-1 text-[10px] text-muted-foreground hover:text-[var(--text)]"
              >
                <span className="text-base" aria-hidden="true">{item.icon}</span>
                <span className="truncate">{t(`nav.${item.key}`)}</span>
              </Link>
            ))}
          </div>
        </nav>
      </div>
    </div>
  );
}

export function PhaseBadge() {
  return <Badge tone="success">Verified Platform</Badge>;
}

