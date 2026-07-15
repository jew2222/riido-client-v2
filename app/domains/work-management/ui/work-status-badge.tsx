import type { WorkStatus } from '../model/work';

const statusLabel: Record<WorkStatus, string> = {
  ready: 'Ready',
  'in-progress': 'In progress',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

export function WorkStatusBadge({ status }: { status: WorkStatus }) {
  return (
    <span className="bg-muted text-muted-foreground inline-flex rounded-full px-2 py-0.5 text-xs font-medium">
      {statusLabel[status]}
    </span>
  );
}
