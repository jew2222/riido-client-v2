import { useTranslation } from 'react-i18next';

import type { WorkStatus } from '../model/work';

// 판단 값(stable code)은 그대로 받고, 표시 값은 work namespace label로만 그린다.
// unknown code는 raw code fallback — 크래시 대신 안전한 표시.
export function WorkStatusBadge({ status }: { status: WorkStatus }) {
  const { t } = useTranslation('work');

  return (
    <span className="bg-muted text-muted-foreground inline-flex rounded-full px-2 py-0.5 text-xs font-medium">
      {t(`status.${status}`, { defaultValue: status })}
    </span>
  );
}
