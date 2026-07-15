import type { WorkListItem } from '../../model/work';
import { WorkStatusBadge } from '../../ui/work-status-badge';

export function WorkListView({ items }: { items: readonly WorkListItem[] }) {
  if (items.length === 0) {
    return (
      <p className="text-muted-foreground text-sm">
        아직 등록된 일이 없습니다.
      </p>
    );
  }

  return (
    <ul className="divide-y rounded-xl border">
      {items.map((item) => (
        <li
          className="flex items-center justify-between gap-4 p-4"
          key={item.id}
        >
          <span className="min-w-0 truncate font-medium">{item.title}</span>
          <WorkStatusBadge status={item.status} />
        </li>
      ))}
    </ul>
  );
}
