import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import reactHooks from 'eslint-plugin-react-hooks';
import simpleImportSort from 'eslint-plugin-simple-import-sort';
import unusedImports from 'eslint-plugin-unused-imports';
import globals from 'globals';
import tseslint from 'typescript-eslint';

// 팀 공통 baseline (과하지 않게): 포맷은 prettier에 위임, 규칙은 버그 예방 위주.
// 아키텍처 경계는 scripts/check-architecture.mjs가 담당한다.
export default tseslint.config(
  {
    ignores: [
      'build',
      'dist',
      'node_modules',
      'app/shared/api/graphql/generated',
      'playwright-report',
      '.react-router',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['**/*.{ts,tsx}'],
    languageOptions: { ecmaVersion: 2022, globals: globals.browser },
    plugins: {
      'react-hooks': reactHooks,
      'unused-imports': unusedImports,
      'simple-import-sort': simpleImportSort,
    },
    rules: {
      // 파일 상한: AI가 컨텍스트 안에서 파일 전체를 이해·수정할 수 있는 크기
      'max-lines': ['warn', { max: 400, skipBlankLines: true, skipComments: true }],
      // import 정렬(autofix): diff 노이즈·병렬 작업 충돌 감소
      'simple-import-sort/imports': 'warn',
      'simple-import-sort/exports': 'warn',
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',
      '@typescript-eslint/no-explicit-any': 'warn',
      // 미사용 import/변수는 unused-imports가 담당 (autofix)
      '@typescript-eslint/no-unused-vars': 'off',
      'unused-imports/no-unused-imports': 'error',
      'unused-imports/no-unused-vars': [
        'warn',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
    },
  },
  {
    files: ['scripts/**/*.mjs', '*.config.{js,ts}', 'codegen.ts'],
    languageOptions: { globals: globals.node },
  },
  prettier,
);
