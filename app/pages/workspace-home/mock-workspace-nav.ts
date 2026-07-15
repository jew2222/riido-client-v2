import type { FetchWorkspaceNav } from '~/domains/navigation';

// [MOCK] 계약 확정 전 좌측 네비 시드 데이터 (§9: schema.graphql은 자리표시자).
// 실서버 스키마 확정 시 이 파일을 GraphQL operation + mapper 구현으로 한 줄 교체한다.
export const mockFetchWorkspaceNav: FetchWorkspaceNav = async () => [
  { id: 'team-1', name: '프로덕트', key: 'PROD' },
  { id: 'team-2', name: '디자인', key: 'DESIGN' },
];

// [MOCK] 팀별 '대기(intake)' 미처리 개수 — 1.0의 useGetIntakesCount 대체 seam.
export const mockIntakeCounts: Record<string, number> = {
  'team-1': 3,
};
