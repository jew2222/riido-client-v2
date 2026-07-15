import { useQuery } from '@tanstack/react-query';

import { workspaceNavQueryOptions,WorkspaceNavView } from '~/domains/navigation';

import {
  mockFetchWorkspaceNav,
  mockIntakeCounts,
} from './mock-workspace-nav';

// 좌측 네비게이션 마이그레이션 PoC 조합 화면.
// Query(navigation) + [MOCK] seam을 Page에서 주입한다(§6 패턴).
// 프로젝트 목록 등 다른 Context 조합은 project-management 재개 시 renderTeamExtra로 붙인다.
export function WorkspaceHomePage({ workspaceId }: { workspaceId: string }) {
  const { data: teams = [] } = useQuery(
    workspaceNavQueryOptions({
      workspaceId,
      fetchWorkspaceNav: mockFetchWorkspaceNav,
    }),
  );

  return (
    <div className="flex min-h-screen">
      <aside className="flex w-[180px] shrink-0 flex-col gap-3 border-r border-[#e2e8f0] bg-[#f8fafc] p-2">
        <div className="flex items-center gap-2 px-2 pt-1">
          <span className="flex size-6 items-center justify-center rounded-md bg-[#6366f1] text-xs font-semibold text-white">
            R
          </span>
          <span className="truncate text-sm font-semibold text-[#0f172a]">
            Riido
          </span>
        </div>
        <WorkspaceNavView
          intakeCounts={mockIntakeCounts}
          teams={teams}
          workspaceId={workspaceId}
        />
      </aside>
      <main className="flex flex-1 items-center justify-center p-8 text-sm text-[#64748b]">
        좌측 네비게이션 마이그레이션 PoC — 콘텐츠 영역
      </main>
    </div>
  );
}
