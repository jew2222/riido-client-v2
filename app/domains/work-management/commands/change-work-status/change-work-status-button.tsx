import { Button } from '~/shared/ui';

import type { WorkStatus } from '../../model/work';

export interface ChangeWorkStatusButtonProps {
  targetStatus: WorkStatus;
  pending?: boolean;
  onChange: (status: WorkStatus) => void;
}

export function ChangeWorkStatusButton({
  targetStatus,
  pending = false,
  onChange,
}: ChangeWorkStatusButtonProps) {
  return (
    <Button disabled={pending} onClick={() => onChange(targetStatus)}>
      {pending ? '변경 중…' : '상태 변경'}
    </Button>
  );
}
