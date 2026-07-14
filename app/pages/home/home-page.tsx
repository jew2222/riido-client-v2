export function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-5xl items-center px-6 py-16">
      <section className="space-y-4">
        <p className="text-sm font-medium text-muted-foreground">Riido 2.0</p>
        <h1 className="text-4xl font-semibold tracking-tight">
          일을 더 명확하게, 실행은 더 빠르게
        </h1>
        <p className="max-w-2xl text-muted-foreground">
          Domain Module과 Query/Command Vertical Slice를 기준으로 제품 기능을
          확장합니다.
        </p>
      </section>
    </main>
  );
}
