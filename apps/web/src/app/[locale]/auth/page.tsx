'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';

import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Link, useRouter } from '@/i18n/navigation';
import { api } from '@/lib/api-client';

export default function AuthPage() {
  const t = useTranslations('auth');
  const tOnboard = useTranslations('onboarding');
  const router = useRouter();

  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [customerType, setCustomerType] = useState('Commercial');
  const [siteName, setSiteName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (mode === 'login') {
        const res = await api.login({ email, password });
        if (res && res.token) {
          localStorage.setItem('urjasutra_token', res.token);
          localStorage.setItem('urjasutra_user', JSON.stringify(res.user));
          router.push('/dashboard');
        }
      } else {
        const res = await api.signup({
          email,
          password,
          full_name: fullName || 'Customer',
          customer_type: customerType,
          site_name: siteName || `${fullName || 'My'} Site`,
        });
        if (res && res.token) {
          localStorage.setItem('urjasutra_token', res.token);
          localStorage.setItem('urjasutra_user', JSON.stringify(res.user));
          router.push('/onboarding');
        }
      }
    } catch (err: any) {
      setError(err.message || t('invalidCredentials'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="container min-h-screen grid place-items-center py-12 px-4 bg-[var(--page-bg)]">
      <Card className="w-full max-w-md shadow-lg border-[var(--border)] bg-[var(--surface)]">
        <div className="p-6 border-b border-[var(--border)] flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 font-bold text-[var(--green-900)]">
            <span className="grid size-8 place-items-center rounded bg-[var(--green-700)] text-white text-sm font-extrabold">
              U
            </span>
            <span>UrjaSutra</span>
          </Link>
          <Link href="/" className="text-xs text-muted-foreground hover:underline">
            {t('back')}
          </Link>
        </div>

        <CardHeader className="pt-6">
          <CardTitle className="text-2xl font-bold text-[var(--navy-900)]">
            {mode === 'login' ? t('loginTab') : t('signupTab')}
          </CardTitle>
          <CardDescription className="text-sm text-muted-foreground">
            {t('subtitle')}
          </CardDescription>
        </CardHeader>

        {/* Mode Toggle Tabs */}
        <div className="px-6 flex border-b border-[var(--border)] gap-6">
          <button
            type="button"
            onClick={() => { setMode('login'); setError(null); }}
            className={`pb-2.5 text-sm font-semibold transition-colors cursor-pointer ${
              mode === 'login'
                ? 'border-b-2 border-[var(--green-700)] text-[var(--green-900)]'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            {t('loginTab')}
          </button>
          <button
            type="button"
            onClick={() => { setMode('signup'); setError(null); }}
            className={`pb-2.5 text-sm font-semibold transition-colors cursor-pointer ${
              mode === 'signup'
                ? 'border-b-2 border-[var(--green-700)] text-[var(--green-900)]'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            {t('signupTab')}
          </button>
        </div>

        <form className="p-6 space-y-4" onSubmit={handleSubmit}>
          {error && (
            <div className="p-3 text-xs rounded bg-red-50 border border-red-200 text-red-800">
              {error}
            </div>
          )}

          {mode === 'signup' && (
            <>
              <div>
                <label className="block text-xs font-semibold text-[var(--navy-900)] mb-1">
                  {t('fullName')}
                </label>
                <Input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={t('fullNamePlaceholder')}
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--navy-900)] mb-1">
                  {t('customerType')}
                </label>
                <select
                  value={customerType}
                  onChange={(e) => setCustomerType(e.target.value)}
                  className="w-full h-10 px-3 text-sm rounded border border-[var(--border)] bg-[var(--surface)]"
                >
                  <option value="Home">{tOnboard('types.Home')}</option>
                  <option value="Shop">{tOnboard('types.Shop')}</option>
                  <option value="Office">{tOnboard('types.Office')}</option>
                  <option value="Commercial">{tOnboard('types.Commercial')}</option>
                  <option value="Factory">{tOnboard('types.Factory')}</option>
                  <option value="Hospital">{tOnboard('types.Hospital')}</option>
                  <option value="Hostel">{tOnboard('types.Hostel')}</option>
                  <option value="Institution">{tOnboard('types.Institution')}</option>
                  <option value="Other">{tOnboard('types.Other')}</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--navy-900)] mb-1">
                  {tOnboard('siteName')}
                </label>
                <Input
                  type="text"
                  value={siteName}
                  onChange={(e) => setSiteName(e.target.value)}
                  placeholder={tOnboard('siteNamePlaceholder')}
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-semibold text-[var(--navy-900)] mb-1">
              {t('email')}
            </label>
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t('emailPlaceholder')}
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--navy-900)] mb-1">
              {t('password')}
            </label>
            <Input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t('passwordPlaceholder')}
              required
            />
          </div>

          <Button type="submit" disabled={loading} className="w-full mt-4 font-semibold">
            {loading ? '...' : mode === 'login' ? t('loginButton') : t('signupButton')}
          </Button>

          <div className="pt-2 text-center text-xs text-muted-foreground">
            {mode === 'login' ? (
              <button
                type="button"
                onClick={() => setMode('signup')}
                className="underline hover:text-[var(--green-900)] cursor-pointer"
              >
                {t('noAccount')}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setMode('login')}
                className="underline hover:text-[var(--green-900)] cursor-pointer"
              >
                {t('haveAccount')}
              </button>
            )}
          </div>
        </form>
      </Card>
    </main>
  );
}
