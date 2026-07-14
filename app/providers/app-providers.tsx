import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState, type PropsWithChildren } from "react";
import type { WorkspacePersistenceScope } from "~/shared/persistence";

import { AppShellPreferencesSync } from "./app-shell-preferences-sync";
import { WorkspaceUiStateReset } from "./workspace-ui-state-reset";

interface AppProvidersProps extends PropsWithChildren {
  persistenceScope?: WorkspacePersistenceScope;
}

export function AppProviders({
  children,
  persistenceScope,
}: AppProvidersProps) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            retry: 1,
          },
        },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      {persistenceScope ? (
        <>
          <WorkspaceUiStateReset
            workspaceId={persistenceScope.workspaceId}
          />
          <AppShellPreferencesSync scope={persistenceScope} />
        </>
      ) : null}
      {children}
    </QueryClientProvider>
  );
}
