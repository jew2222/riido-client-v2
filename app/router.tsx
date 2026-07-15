import {
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
} from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { HomePage } from '~/pages/home';
import { WorkspaceHomePage } from '~/pages/workspace-home';
import { AppProviders } from '~/providers/app-providers';

// Route는 얇은 URL Adapter로 유지한다: URL·params·search 검증과 Page 선택만 담당.
// 도메인 규칙·API 호출을 여기에 두지 않는다 (frontend-architecture.md 참고).

function RootLayout() {
  return (
    <AppProviders>
      <Outlet />
    </AppProviders>
  );
}

function RootErrorFallback({ error }: { error: Error }) {
  const { t } = useTranslation('common');

  return (
    <main className="container mx-auto p-4 pt-16">
      <h1>{t('errorTitle')}</h1>
      <p>{error.message}</p>
      {import.meta.env.DEV && error.stack ? (
        <pre className="w-full overflow-x-auto p-4">
          <code>{error.stack}</code>
        </pre>
      ) : null}
    </main>
  );
}

function NotFound() {
  const { t } = useTranslation('common');

  return (
    <main className="container mx-auto p-4 pt-16">
      <h1>404</h1>
      <p>{t('notFound')}</p>
    </main>
  );
}

const rootRoute = createRootRoute({
  component: RootLayout,
  errorComponent: RootErrorFallback,
  notFoundComponent: NotFound,
});

const homeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: HomePage,
});

const workspaceHomeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/workspaces/$workspaceId',
  component: WorkspaceHomeRoute,
});

function WorkspaceHomeRoute() {
  const { workspaceId } = workspaceHomeRoute.useParams();
  return <WorkspaceHomePage workspaceId={workspaceId} />;
}

const routeTree = rootRoute.addChildren([homeRoute, workspaceHomeRoute]);

export const router = createRouter({
  routeTree,
  defaultPreload: 'intent',
});

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}
