// 서버 에러를 하나의 shape로 정규화. 기능 분기는 message가 아니라 code로만 한다.
// (데이터 페칭 클라이언트·전송 계약은 미정 — 여기서는 transport 무관한 계약만 둔다.
//  GraphQL이면 extensions.code, REST면 body.code가 이 계약으로 normalize된다.)
export type ApiErrorCode =
  | 'AUTH_UNAUTHORIZED'
  | 'AUTH_FORBIDDEN'
  | 'NOT_FOUND'
  | 'VALIDATION_FAILED'
  | 'NETWORK_ERROR'
  | 'UNKNOWN_ERROR'
  | (string & {});

export interface FieldError {
  field: string;
  code: string;
  params?: Record<string, unknown>;
}

export interface ClientApiError {
  code: ApiErrorCode;
  params?: Record<string, unknown>;
  fieldErrors?: FieldError[];
  httpStatus?: number;
  traceId?: string;
}

// 서버 응답에서 기대하는 원시 에러 shape (계약: code + params + fieldErrors + traceId).
interface RawServerError {
  code?: string;
  params?: Record<string, unknown>;
  fieldErrors?: FieldError[];
  httpStatus?: number;
  traceId?: string;
}

export function normalizeApiError(
  raw: RawServerError | null | undefined,
): ClientApiError {
  return {
    code: raw?.code ?? 'UNKNOWN_ERROR',
    params: raw?.params,
    fieldErrors: raw?.fieldErrors,
    httpStatus: raw?.httpStatus,
    traceId: raw?.traceId,
  };
}

type TFn = (key: string, opts?: Record<string, unknown>) => string;

// 표시 전용 helper — 기능 분기에 사용 금지 (분기는 error.code로).
export function getApiErrorMessage(error: ClientApiError, t: TFn): string {
  return t(error.code, {
    ns: 'error',
    defaultValue: t('UNKNOWN_ERROR', { ns: 'error' }),
  });
}
