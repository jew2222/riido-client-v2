import { useTranslation } from 'react-i18next';

import { cn } from '~/shared/lib';

import { buildProjectPath, type ProjectListItem } from '../../model/project';

// 읽기 유스케이스 전용 UI: 좌측 네비의 프로젝트 목록.
// navigation Context에 의존하지 않도록 자체 표시만 담당한다(경계 유지).
// project name은 사용자 콘텐츠이므로 번역하지 않고 원문을 그대로 그린다.
export interface ProjectNavListProps {
  workspaceId: string;
  projects: readonly ProjectListItem[];
  activePath?: string;
}

export function ProjectNavList({
  workspaceId,
  projects,
  activePath,
}: ProjectNavListProps) {
  const { t } = useTranslation('project');

  if (projects.length === 0) {
    return (
      <p className="text-muted-foreground px-2 py-1.5 pl-6 text-sm">
        {t('list.empty')}
      </p>
    );
  }

  return (
    <ul className="flex flex-col gap-0.5">
      {projects.map((project) => {
        const href = buildProjectPath(workspaceId, project.key);
        const active = activePath === href;
        return (
          <li key={project.id}>
            <a
              aria-current={active ? 'page' : undefined}
              className={cn(
                'flex items-center rounded-md py-1.5 pr-2 pl-6 text-sm transition-colors',
                active
                  ? 'bg-muted text-foreground font-medium'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground',
              )}
              href={href}
            >
              <span className="min-w-0 truncate">{project.name}</span>
            </a>
          </li>
        );
      })}
    </ul>
  );
}
