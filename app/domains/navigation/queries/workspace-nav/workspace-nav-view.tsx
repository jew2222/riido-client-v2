import {
  ChartLine,
  ChevronRight,
  Layers,
  type LucideIcon,
  RefreshCw,
  Users,
} from 'lucide-react';
import { type ReactNode, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { cn } from '~/shared/lib';

import {
  buildTeamNavPath,
  type NavSectionId,
  type NavTeam,
  teamNavSections,
} from '../../model/nav-tree';
import { NavItem } from '../../ui/nav-item';

// 섹션 stable code -> 아이콘 매핑은 표시 관심사이므로 view에 둔다(1.0과 동일 아이콘).
const sectionIcons: Record<NavSectionId, LucideIcon> = {
  taskManagement: ChartLine,
  sprints: RefreshCw,
  meetings: Users,
  savedViews: Layers,
};

const teamAvatarPalette = [
  '#6366f1',
  '#0ea5e9',
  '#10b981',
  '#f59e0b',
  '#ec4899',
] as const;

function teamAvatarColor(teamId: string): string {
  let hash = 0;
  for (const char of teamId) hash = (hash + char.charCodeAt(0)) % 997;
  return teamAvatarPalette[hash % teamAvatarPalette.length];
}

function TeamAvatar({ name, teamId }: { name: string; teamId: string }) {
  return (
    <span
      aria-hidden
      className="flex size-5 shrink-0 items-center justify-center rounded-[6px] text-[11px] font-semibold text-white"
      style={{ backgroundColor: teamAvatarColor(teamId) }}
    >
      {name.trim().charAt(0).toUpperCase() || '?'}
    </span>
  );
}

export interface WorkspaceNavViewProps {
  workspaceId: string;
  teams: readonly NavTeam[];
  activePath?: string;
  intakeCounts?: Record<string, number>;
  // 팀별 추가 콘텐츠 슬롯: 프로젝트 목록처럼 다른 Context 조합은 상위(Page)가 주입한다.
  // navigation Context가 project-management를 직접 알지 않도록 하는 경계.
  renderTeamExtra?: (team: NavTeam) => ReactNode;
}

export function WorkspaceNavView({
  workspaceId,
  teams,
  activePath,
  intakeCounts,
  renderTeamExtra,
}: WorkspaceNavViewProps) {
  const { t } = useTranslation('navigation');
  const [collapsedTeamIds, setCollapsedTeamIds] = useState<
    ReadonlySet<string>
  >(new Set());

  if (teams.length === 0) {
    return (
      <p className="px-2 py-1.5 text-sm text-[#64748b]">{t('team.empty')}</p>
    );
  }

  const toggleTeam = (teamId: string) =>
    setCollapsedTeamIds((previous) => {
      const next = new Set(previous);
      if (next.has(teamId)) next.delete(teamId);
      else next.add(teamId);
      return next;
    });

  return (
    <nav aria-label={t('label')} className="flex flex-col gap-1">
      {teams.map((team) => {
        const expanded = !collapsedTeamIds.has(team.id);
        return (
          <div className="mb-1 last:mb-0" key={team.id}>
            <button
              aria-expanded={expanded}
              className="group flex w-full items-center gap-1.5 rounded-sm px-3 py-1 text-[#0f172a] hover:bg-[#f3f2ff]"
              onClick={() => toggleTeam(team.id)}
              type="button"
            >
              <span className="relative flex size-5 shrink-0 items-center justify-center">
                <span className="group-hover:opacity-0">
                  <TeamAvatar name={team.name} teamId={team.id} />
                </span>
                <ChevronRight
                  className={cn(
                    'absolute size-4 text-[#64748b] opacity-0 transition-transform group-hover:opacity-100',
                    expanded && 'rotate-90',
                  )}
                />
              </span>
              <span className="min-w-0 flex-1 truncate text-left text-sm">
                {team.name}
              </span>
            </button>

            {expanded ? (
              <div className="space-y-px pt-px">
                {teamNavSections.map((section) => {
                  const Icon = sectionIcons[section.id];
                  const sectionHref = buildTeamNavPath(
                    workspaceId,
                    team.key,
                    section.id,
                  );
                  return (
                    <div key={section.id}>
                      <NavItem
                        active={activePath === sectionHref}
                        href={sectionHref}
                        icon={<Icon className="size-3.5" />}
                        label={t(`section.${section.id}`, {
                          defaultValue: section.id,
                        })}
                      />
                      {section.children ? (
                        <ul className="mt-px ml-8 space-y-px border-l border-[#cbd5e1]">
                          {section.children.map((child) => {
                            const childHref = buildTeamNavPath(
                              workspaceId,
                              team.key,
                              child.id,
                            );
                            return (
                              <li className="ml-1.5 list-none" key={child.id}>
                                <NavItem
                                  active={activePath === childHref}
                                  badge={
                                    child.showsCount
                                      ? intakeCounts?.[team.id]
                                      : undefined
                                  }
                                  href={childHref}
                                  label={t(`item.${child.id}`, {
                                    defaultValue: child.id,
                                  })}
                                  variant="child"
                                />
                              </li>
                            );
                          })}
                        </ul>
                      ) : null}
                    </div>
                  );
                })}
                {renderTeamExtra?.(team)}
              </div>
            ) : null}
          </div>
        );
      })}
    </nav>
  );
}
