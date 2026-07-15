import { describe, expect, it } from 'vitest';

import { normalizeWorkListFilters, workKeys } from './query-keys';

describe('workKeys', () => {
  it('keeps list invalidation above individual filter keys', () => {
    expect(workKeys.list('workspace-1', { status: 'in-progress' })).toEqual([
      'work-management',
      'workspace',
      'workspace-1',
      'list',
      {
        search: undefined,
        status: 'in-progress',
        assigneeId: undefined,
        sort: 'updated-at-desc',
      },
    ]);

    expect(workKeys.lists('workspace-1')).toEqual(
      workKeys.list('workspace-1', { status: 'in-progress' }).slice(0, 4),
    );
  });

  it('normalizes semantically identical parameters to the same key', () => {
    expect(
      normalizeWorkListFilters({
        search: '  roadmap  ',
        assigneeId: ' user-1 ',
      }),
    ).toEqual(
      normalizeWorkListFilters({
        search: 'roadmap',
        assigneeId: 'user-1',
        sort: 'updated-at-desc',
      }),
    );
  });

  it('isolates cache keys between workspaces', () => {
    expect(workKeys.list('workspace-1')).not.toEqual(
      workKeys.list('workspace-2'),
    );
  });
});
