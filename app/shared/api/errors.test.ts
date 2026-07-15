import { describe, expect, it } from 'vitest';

import { normalizeApiError } from './errors';

describe('normalizeApiError', () => {
  it('서버 code를 그대로 코드로 사용한다', () => {
    expect(normalizeApiError({ code: 'AUTH_FORBIDDEN' }).code).toBe(
      'AUTH_FORBIDDEN',
    );
  });

  it('code가 없으면 UNKNOWN_ERROR로 fallback한다', () => {
    expect(normalizeApiError(undefined).code).toBe('UNKNOWN_ERROR');
  });

  it('fieldErrors·traceId를 보존한다', () => {
    const e = normalizeApiError({
      code: 'VALIDATION_FAILED',
      fieldErrors: [{ field: 'title', code: 'REQUIRED' }],
      traceId: 't-1',
    });
    expect(e.fieldErrors?.[0].field).toBe('title');
    expect(e.traceId).toBe('t-1');
  });
});
