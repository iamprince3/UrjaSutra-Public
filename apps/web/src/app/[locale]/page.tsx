import { useTranslations } from 'next-intl';

import { SiteFooter } from '@/components/layout/site-footer';
import { SiteHeader } from '@/components/layout/site-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Link } from '@/i18n/navigation';

export default function LandingPage() {
  const t = useTranslations();

  const questions = [
    { title: t('landing.q1'), desc: t('landing.q1_desc'), icon: '₹' },
    { title: t('landing.q2'), desc: t('landing.q2_desc'), icon: '?' },
    { title: t('landing.q3'), desc: t('landing.q3_desc'), icon: '⇄' },
    { title: t('landing.q4'), desc: t('landing.q4_desc'), icon: '↗' },
    { title: t('landing.q5'), desc: t('landing.q5_desc'), icon: '✓' },
  ];

  const features = [
    { title: t('landing.feature1_title'), desc: t('landing.feature1_desc'), icon: '📄' },
    { title: t('landing.feature2_title'), desc: t('landing.feature2_desc'), icon: '⚖' },
    { title: t('landing.feature3_title'), desc: t('landing.feature3_desc'), icon: '◇' },
    { title: t('landing.feature4_title'), desc: t('landing.feature4_desc'), icon: '✦' },
  ];

  return (
    <div className="app-shell flex flex-col min-h-screen bg-[var(--page-bg)]">
      <SiteHeader />
      <main id="content" className="flex-1">
        {/* Hero Section */}
        <section className="border-b border-[var(--border)] bg-gradient-to-b from-[var(--surface)] to-[var(--surface-muted)] py-16 md:py-24">
          <div className="container max-w-6xl mx-auto px-4 text-center">
            <div className="inline-flex items-center gap-2 mb-6">
              <Badge tone="success" className="px-3 py-1 text-xs font-semibold">
                {t('landing.eyebrow')}
              </Badge>
            </div>
            <h1 className="text-3xl md:text-5xl lg:text-6xl font-extrabold tracking-tight text-[var(--navy-900)] max-w-4xl mx-auto leading-tight">
              {t('landing.headline')}
            </h1>
            <p className="mt-6 text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
              {t('landing.subheading')}
            </p>
            <p className="mt-4 text-sm font-semibold text-[var(--green-800)] tracking-wide">
              {t('landing.journey')}
            </p>
            <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
              <Button asChild size="lg" className="px-8 py-3 text-base font-semibold shadow-md">
                <Link href="/auth">{t('landing.startButton')}</Link>
              </Button>
              <Button asChild variant="secondary" size="lg" className="px-8 py-3 text-base font-semibold">
                <Link href="/dashboard">{t('landing.openDashboard')}</Link>
              </Button>
            </div>
          </div>
        </section>

        {/* The 5 Core Questions */}
        <section className="py-16 md:py-20 border-b border-[var(--border)] bg-[var(--surface)]">
          <div className="container max-w-6xl mx-auto px-4">
            <div className="text-center max-w-3xl mx-auto mb-12">
              <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-[var(--navy-900)]">
                {t('landing.fiveQuestionsTitle')}
              </h2>
            </div>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {questions.map((q, idx) => (
                <Card key={idx} className="relative overflow-hidden hover:shadow-md transition-shadow">
                  <div className="absolute top-3 right-3 grid size-8 place-items-center rounded-full bg-[var(--green-50)] text-sm font-bold text-[var(--green-800)]">
                    {q.icon}
                  </div>
                  <CardHeader>
                    <CardTitle className="text-lg font-bold text-[var(--navy-900)] pr-8">
                      {q.title}
                    </CardTitle>
                    <CardDescription className="text-sm text-muted-foreground mt-2 leading-relaxed">
                      {q.desc}
                    </CardDescription>
                  </CardHeader>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Key Product Capabilities */}
        <section className="py-16 md:py-20 bg-[var(--page-bg)]">
          <div className="container max-w-6xl mx-auto px-4">
            <div className="text-center max-w-3xl mx-auto mb-12">
              <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-[var(--navy-900)]">
                {t('landing.featureTitle')}
              </h2>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {features.map((feat, idx) => (
                <Card key={idx} className="bg-[var(--surface)] hover:border-[var(--green-600)] transition-colors">
                  <CardHeader>
                    <div className="text-3xl mb-3">{feat.icon}</div>
                    <CardTitle className="text-base font-bold text-[var(--navy-900)]">
                      {feat.title}
                    </CardTitle>
                    <CardDescription className="text-xs text-muted-foreground mt-2 leading-relaxed">
                      {feat.desc}
                    </CardDescription>
                  </CardHeader>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Bottom CTA Banner */}
        <section className="py-16 border-t border-[var(--border)] bg-[var(--green-900)] text-white text-center">
          <div className="container max-w-4xl mx-auto px-4">
            <h2 className="text-2xl md:text-4xl font-bold tracking-tight">
              {t('landing.headline')}
            </h2>
            <p className="mt-4 text-sm md:text-base text-[var(--green-100)] max-w-2xl mx-auto">
              {t('landing.subheading')}
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <Button asChild size="lg" className="bg-white text-[var(--green-950)] hover:bg-gray-100 font-bold px-8">
                <Link href="/auth">{t('landing.startButton')}</Link>
              </Button>
              <Button asChild variant="secondary" size="lg" className="border border-white/30 text-white bg-white/10 hover:bg-white/20 font-bold px-8">
                <Link href="/dashboard">{t('landing.openDashboard')}</Link>
              </Button>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
