// 환경 분기 단일 지점 (기존 client의 config.ts 역할).
export const ENV = {
  apiEnv: import.meta.env.VITE_API_ENV ?? 'development',
  apiUrl: import.meta.env.VITE_API_URL ?? '',
  aiAgentHost: import.meta.env.VITE_AI_AGENT_HOST ?? '',
  defaultLocale: import.meta.env.VITE_DEFAULT_LOCALE ?? 'ko',
} as const;
