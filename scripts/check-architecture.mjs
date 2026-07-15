import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
);
const appRoot = path.join(projectRoot, 'app');
const sourceExtensions = new Set(['.ts', '.tsx', '.js', '.jsx']);
const staticImportPattern =
  /(?:import|export)\s+(?:type\s+)?(?:[^;]*?\s+from\s+)?["']([^"']+)["']/g;
const bareZustandStoreUsePattern = /\buse[A-Z]\w*Store\s*\(\s*\)/g;
const directStoreGetStatePattern = /\buse[A-Z]\w*Store\.getState\s*\(/g;
const inlineQueryKeyPattern = /\b(?:queryKey|mutationKey)\s*:\s*\[/g;

async function collectSourceFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = await Promise.all(
    entries.map(async (entry) => {
      const entryPath = path.join(directory, entry.name);
      if (entry.isDirectory()) return collectSourceFiles(entryPath);
      return sourceExtensions.has(path.extname(entry.name)) ? [entryPath] : [];
    }),
  );

  return files.flat();
}

function appSegments(filePath) {
  return path.relative(appRoot, filePath).split(path.sep);
}

function resolveInternalImport(importer, specifier) {
  if (specifier.startsWith('~/')) {
    return path.join(appRoot, specifier.slice(2));
  }

  if (specifier.startsWith('.')) {
    return path.resolve(path.dirname(importer), specifier);
  }

  return null;
}

function describeViolation(importer, specifier, message) {
  const file = path.relative(projectRoot, importer);
  return `${file}: '${specifier}' - ${message}`;
}

function validateImport(importer, specifier) {
  const target = resolveInternalImport(importer, specifier);
  if (!target || !target.startsWith(appRoot)) return [];

  const source = appSegments(importer);
  const destination = appSegments(target);
  const sourceLayer = source[0];
  const destinationLayer = destination[0];
  const violations = [];

  if (
    sourceLayer === 'shared' &&
    destinationLayer === 'shared' &&
    [source[1], destination[1]].includes('ui-state') &&
    [source[1], destination[1]].includes('persistence')
  ) {
    violations.push(
      describeViolation(
        importer,
        specifier,
        'Zustand UI state와 persistence는 서로 import하지 말고 provider의 sync adapter에서 조합해야 합니다.',
      ),
    );
  }

  if (sourceLayer === 'shared' && destinationLayer !== 'shared') {
    violations.push(
      describeViolation(
        importer,
        specifier,
        'shared는 다른 애플리케이션 레이어를 import할 수 없습니다.',
      ),
    );
  }

  if (sourceLayer === 'routes' || sourceLayer === 'router.tsx') {
    if (['domains', 'workflows'].includes(destinationLayer)) {
      violations.push(
        describeViolation(
          importer,
          specifier,
          'route는 page를 선택하는 얇은 Adapter여야 합니다.',
        ),
      );
    }

    if (destinationLayer === 'pages' && destination.length > 2) {
      violations.push(
        describeViolation(
          importer,
          specifier,
          'page의 index.ts Public API를 통해 import해야 합니다.',
        ),
      );
    }
  }

  if (['pages', 'workflows'].includes(sourceLayer)) {
    if (destinationLayer === 'widgets' && destination.length > 2) {
      violations.push(
        describeViolation(
          importer,
          specifier,
          'widget의 index.ts Public API를 통해 import해야 합니다.',
        ),
      );
    }

    if (destinationLayer === 'domains' && destination.length > 2) {
      violations.push(
        describeViolation(
          importer,
          specifier,
          '도메인의 index.ts Public API를 통해 import해야 합니다.',
        ),
      );
    }

    if (destinationLayer === 'routes') {
      violations.push(
        describeViolation(
          importer,
          specifier,
          'page와 workflow는 route에 의존할 수 없습니다.',
        ),
      );
    }
  }

  if (sourceLayer === 'domains') {
    const sourceContext = source[1];
    const destinationContext = destination[1];

    if (
      ['pages', 'routes', 'workflows', 'providers', 'widgets'].includes(destinationLayer)
    ) {
      violations.push(
        describeViolation(
          importer,
          specifier,
          '도메인은 상위 조합 레이어에 의존할 수 없습니다.',
        ),
      );
    }

    if (
      destinationLayer === 'domains' &&
      sourceContext !== destinationContext &&
      destination.length > 2
    ) {
      violations.push(
        describeViolation(
          importer,
          specifier,
          '다른 Bounded Context는 index.ts Public API로만 접근해야 합니다.',
        ),
      );
    }
  }

  if (sourceLayer === 'widgets') {
    if (
      ['pages', 'routes', 'providers', 'workflows'].includes(destinationLayer)
    ) {
      violations.push(
        describeViolation(
          importer,
          specifier,
          'widget은 상위 조합 레이어에 의존할 수 없습니다.',
        ),
      );
    }

    if (destinationLayer === 'domains' && destination.length > 2) {
      violations.push(
        describeViolation(
          importer,
          specifier,
          'widget은 도메인의 index.ts Public API로만 접근해야 합니다.',
        ),
      );
    }
  }

  if (
    sourceLayer === 'domains' &&
    source[2] === 'widgets' &&
    destinationLayer === 'domains' &&
    source[1] !== destination[1]
  ) {
    violations.push(
      describeViolation(
        importer,
        specifier,
        'Context 내부 widget은 자기 Context만 조합합니다 — 복수 Context 조합은 최상위 widgets/ 또는 workflows/로 승격하세요.',
      ),
    );
  }

  return violations;
}

const files = await collectSourceFiles(appRoot);
const violations = [];

for (const file of files) {
  const source = await readFile(file, 'utf8');
  for (const match of source.matchAll(staticImportPattern)) {
    violations.push(...validateImport(file, match[1]));
  }

  if (bareZustandStoreUsePattern.test(source)) {
    violations.push(
      describeViolation(
        file,
        'Zustand store',
        '컴포넌트에서 Store 전체를 구독하지 말고 명시적인 selector를 전달해야 합니다.',
      ),
    );
  }
  bareZustandStoreUsePattern.lastIndex = 0;

  const segments = appSegments(file);
  const getStateAllowed =
    ['providers', 'workflows'].includes(segments[0]) ||
    file.endsWith('.test.ts') ||
    file.endsWith('.test.tsx');
  if (!getStateAllowed && directStoreGetStatePattern.test(source)) {
    violations.push(
      describeViolation(
        file,
        '.getState()',
        'getState()는 Provider/Workflow 같은 명시적 orchestration 경계에서만 사용합니다.',
      ),
    );
  }
  directStoreGetStatePattern.lastIndex = 0;

  if (segments[0] === 'domains' && inlineQueryKeyPattern.test(source)) {
    violations.push(
      describeViolation(
        file,
        'inline query key',
        'queryKey와 mutationKey는 Context의 key factory를 사용해야 합니다.',
      ),
    );
  }
  inlineQueryKeyPattern.lastIndex = 0;
}

if (violations.length > 0) {
  console.error('Architecture boundary violations:\n');
  console.error(violations.map((violation) => `- ${violation}`).join('\n'));
  process.exitCode = 1;
} else {
  console.log(`Architecture boundaries passed (${files.length} source files).`);
}
