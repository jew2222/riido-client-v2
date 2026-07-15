/**
 * project-management Bounded Context Public API.
 *
 * §8: 1.0 Component 테이블에서 분리된 독립 엔티티 Project(Workspace 귀속)를 소유한다.
 * anti-usage: 다른 Context는 deep import 없이 이 barrel만 사용한다. Query/Command 함수는
 * 주입형 [MOCK] seam이므로, 계약 확정 시 fetch/create 구현만 operation+mapper로 교체한다.
 */
export {
  type CreateProject,
  CreateProjectForm,
  type CreateProjectFormProps,
  type CreateProjectInput,
  createProjectMutationOptions,
  type CreateProjectMutationOptionsInput,
  invalidateAfterProjectCreate,
} from './commands/create-project';
export { buildProjectPath, type ProjectListItem } from './model/project';
export {
  type FetchProjectList,
  type FetchProjectListInput,
  projectListQueryOptions,
  type ProjectListQueryOptionsInput,
  ProjectNavList,
  type ProjectNavListProps,
} from './queries/project-list';
export {
  type NormalizedProjectListFilters,
  normalizeProjectListFilters,
  projectKeys,
  type ProjectListFilters,
  type ProjectListSort,
  projectMutationKeys,
} from './queries/query-keys';
