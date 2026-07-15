// project-management의 도메인 무지 read model (React 없음).
// §8 워크플로우 개편: 1.0 Component 테이블 폐기 -> Project는 독립 엔티티이며 Workspace에 귀속.
// name은 사용자 생성 콘텐츠이므로 번역하지 않고 원문을 보존한다.
export interface ProjectListItem {
  id: string;
  name: string;
  key: string;
}

// 프로젝트 경로 빌더 — 문자열 조합을 한 곳으로 모은다(grep-ability).
export function buildProjectPath(
  workspaceId: string,
  projectKey: string,
): string {
  return `/workspaces/${workspaceId}/projects/${projectKey}`;
}
