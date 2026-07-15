import { useTranslation } from 'react-i18next';

export function HomePage() {
  const { t } = useTranslation('common');

  return (
    <main className="mx-auto flex min-h-screen max-w-5xl items-center px-6 py-16">
      <section className="space-y-4">
        <p className="text-muted-foreground text-sm font-medium">Riido 2.0</p>
        <h1 className="text-4xl font-semibold tracking-tight">
          {t('app.tagline')}
        </h1>
        <p className="text-muted-foreground max-w-2xl">
          {t('app.description')}
        </p>
      </section>
    </main>
  );
}
