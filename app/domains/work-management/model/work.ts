export const workStatuses = [
  'ready',
  'in-progress',
  'completed',
  'cancelled',
] as const;

export type WorkStatus = (typeof workStatuses)[number];

export interface WorkListItem {
  id: string;
  title: string;
  status: WorkStatus;
}
