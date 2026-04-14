export type Bucket =
  | 'inbox'
  | 'someday'
  | 'calendar'
  | 'reference'
  | 'waiting_for'
  | 'projects'
  | 'today';

export type ItemType = 'task' | 'project_action' | 'reference';

export type ItemStatus = 'active' | 'completed';

export type ReviewType = 'daily' | 'weekly';

export type FocusLevel = 'deep' | 'normal';
export type EnergyLevel = 'High Brain Power' | 'Low Brain Power';

export interface Item {
  id: string;
  title: string;
  notes?: string;
  bucket: Bucket;
  type: ItemType;
  status: ItemStatus;
  dueAt?: string;
  projectId?: string;
  assignedTo?: string;
  focusLevel?: FocusLevel;
  energyLevel?: EnergyLevel;
  createdAt: string;
}

export interface Project {
  id: string;
  title: string;
  outcome: string;
  firstAction: string;
  activeActionId?: string;
  isStalled: boolean;
  createdAt: string;
}

export interface ReviewState {
  dailyReminderHour: number;
  weeklyReminderDay: number;
  weeklyReminderHour: number;
  lastDailyReview?: string;
  lastWeeklyReview?: string;
}

export interface FocusSession {
  id: string;
  startsAt: string;
  endsAt: string;
  active: boolean;
}
