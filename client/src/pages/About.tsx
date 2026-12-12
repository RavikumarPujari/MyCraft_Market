import { Eye, HeartHandshake, Languages, Scale, ShieldCheck, Users } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { isSupportedLang } from '@/lib/i18n';

const TEAM_MEMBERS = [
  {
    name: 'Ravi Pujari',
    role: 'Frontend & Story Experience',
    focus: 'Multilingual buyer discovery, accessibility, and Artisan AI Studio UX.',
  },
  {
    name: 'Sumit',
    role: 'Backend & Provenance Architecture',
    focus: 'Express APIs, Digital Craft Passport verification, and cluster data.',
  },
  {
    name: 'Cluster Advisory Guild',
    role: 'Regional Karigar Representatives',
    focus: 'Reviewing fair price bands, GI registry accuracy, and workshop voice flows.',
  },
];

const IMPACT_LEDGER = [
  {
    metric: '78%',
    label: 'Direct Karigar Share',
    detail:
      'Average share of retail price retained by the artisan workshop vs 25–35% in traditional wholesale.',
  },
  {
    metric: '4 Clusters',
    label: 'Active Craft Regions',
    detail: 'Channapatna, Jaipur (Sanganer), Bhuj (Ajrakhpur), and Bidar represented in Phase 1.',
  },
  {
    metric: '620+',
    label: 'Verified Craft Passports',
    detail: 'Pieces anchored with unedited workshop photos and regional lineage metadata.',
  },
  {
    metric: '100%',
    label: 'Natural & Low-Impact Focus',
    detail:
      'Prioritizing vegetable dyes, seasoned local timber, quartz stoneware, and handloom weaves.',
  },
];

const ETHICAL_AI_PRINCIPLES = [
  {
    icon: Eye,
    title: 'Raw vs AI Photo Transparency',
    body: 'AI only adjusts studio lighting and neutral backgrounds for clarity. Every product and passport preserves the original, unedited workshop photo side-by-side.',
  },
  {
    icon: Languages,
    title: 'Mother-Tongue Story Preservation',
    body: 'Artisan voice stories are preserved alongside translations so buyers experience the karigar’s authentic expression in English, Hindi, Kannada, and Tamil.',
  },
  {
    icon: ShieldCheck,
    title: 'Nothing Goes Live Without Approval',
    body: 'AI drafts titles, descriptions, and suggested price ranges—but nothing publishes until the artisan reviews and confirms in their own language.',
  },
  {
    icon: Scale,
    title: 'Clear AI Labeling & Fair Pricing',
    body: 'Every AI-assisted caption or translation is transparently labeled, and pricing suggestions are anchored to real workshop hours and material costs.',
  },
];

export function About() {
  const { t } = useTranslation();
  const { lang } = useParams<{ lang: string }>();
  const activeLang = isSupportedLang(lang) ? lang : 'en';

  return (
    <div className="container space-y-16 py-10 md:py-14">
      {/* 1. Mission */}
      <section className="rounded-2xl border border-border bg-card p-6 md:p-10">
        <div className="max-w-3xl space-y-4">
          <Badge variant="verified">{t('about.eyebrow')}</Badge>
          <h1 className="font-serif text-3xl font-semibold text-foreground md:text-4xl">
            {t('about.title')}
          </h1>
          <h2 className="font-serif text-xl font-semibold text-primary md:text-2xl">
            {t('about.missionTitle')}
          </h2>
          <p className="text-base leading-relaxed text-muted-foreground">
            {t('about.missionBody')}
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Button asChild>
              <Link to={`/${activeLang}/stories`}>{t('nav.craftStories')}</Link>
            </Button>
            <Button asChild variant="outline">
              <Link to={`/${activeLang}/bulk`}>{t('nav.bulkGifting')}</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* 2. Team */}
      <section className="space-y-6" aria-labelledby="team-heading">
        <div className="flex items-start gap-3">
          <Users className="mt-1 h-6 w-6 shrink-0 text-primary" aria-hidden="true" />
          <div className="space-y-1">
            <h2
              id="team-heading"
              className="font-serif text-2xl font-semibold text-foreground md:text-3xl"
            >
              {t('about.teamTitle')}
            </h2>
            <p className="text-sm text-muted-foreground">{t('about.teamSubtitle')}</p>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {TEAM_MEMBERS.map((member) => (
            <Card key={member.name} className="bg-background">
              <CardHeader className="pb-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                  {member.role}
                </p>
                <CardTitle>{member.name}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-relaxed text-muted-foreground">{member.focus}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* 3. Impact Ledger */}
      <section className="space-y-6" aria-labelledby="ledger-heading">
        <div className="flex items-start gap-3">
          <HeartHandshake className="mt-1 h-6 w-6 shrink-0 text-primary" aria-hidden="true" />
          <div className="space-y-1">
            <h2
              id="ledger-heading"
              className="font-serif text-2xl font-semibold text-foreground md:text-3xl"
            >
              {t('about.ledgerTitle')}
            </h2>
            <p className="text-sm text-muted-foreground">{t('about.ledgerSubtitle')}</p>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {IMPACT_LEDGER.map((row) => (
            <div key={row.label} className="rounded-xl border border-border bg-card p-5">
              <p className="font-serif text-3xl font-semibold text-primary">{row.metric}</p>
              <p className="mt-1 text-sm font-semibold text-foreground">{row.label}</p>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{row.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Ethical AI Charter */}
      <section
        id="ethical-ai"
        className="scroll-mt-24 space-y-6 rounded-2xl border border-border bg-card p-6 md:p-10"
        aria-labelledby="charter-heading"
      >
        <div className="max-w-2xl space-y-1.5">
          <Badge variant="ochre">Charter</Badge>
          <h2
            id="charter-heading"
            className="font-serif text-2xl font-semibold text-foreground md:text-3xl"
          >
            {t('about.charterTitle')}
          </h2>
          <p className="text-sm text-muted-foreground">{t('about.charterSubtitle')}</p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {ETHICAL_AI_PRINCIPLES.map((principle) => {
            const Icon = principle.icon;
            return (
              <div
                key={principle.title}
                className="flex gap-4 rounded-xl border border-border bg-background p-5"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="space-y-1">
                  <h3 className="font-serif text-lg font-semibold text-foreground">
                    {principle.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">{principle.body}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
