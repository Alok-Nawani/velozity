export type Priority = 'Low' | 'Medium' | 'High' | 'Critical';
export type Status = 'To Do' | 'In Progress' | 'In Review' | 'Done';

export interface User {
  id: string;
  name: string;
  avatarColor: string;
  initials: string;
}

export interface Task {
  id: string;
  title: string;
  status: Status;
  priority: Priority;
  assignee: User | null;
  startDate: string | null; // ISO Date String (YYYY-MM-DD)
  dueDate: string;          // ISO Date String (YYYY-MM-DD)
}

export type ViewType = 'Kanban' | 'List' | 'Timeline';

export interface SortConfig {
  column: 'title' | 'priority' | 'dueDate';
  direction: 'asc' | 'desc';
}

export interface FilterState {
  status: Status[];
  priority: Priority[];
  assigneeIds: string[];
  dateRange: { start: string | null; end: string | null };
}
