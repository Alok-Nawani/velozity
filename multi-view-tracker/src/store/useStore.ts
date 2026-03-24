import { create } from 'zustand';
import type { Task, ViewType, FilterState, SortConfig, Status } from '../types';
import { generateTasks } from '../utils/seedData';

interface StoreState {
  tasks: Task[];
  view: ViewType;
  filters: FilterState;
  sort: SortConfig;
  collaboratorPresence: Record<string, string[]>; // taskId -> array of userIds
  isDarkMode: boolean;

  // Actions
  initializeTasks: () => void;
  toggleDarkMode: () => void;
  updateTaskStatus: (taskId: string, newStatus: Status) => void;
  updateTask: (taskId: string, updates: Partial<Task>) => void;
  setView: (view: ViewType) => void;
  setFilters: (filters: Partial<FilterState>) => void;
  setSort: (sort: SortConfig) => void;
  clearFilters: () => void;
  setCollaboratorPresence: (presence: Record<string, string[]>) => void;
}

const initialFilters: FilterState = {
  status: [],
  priority: [],
  assigneeIds: [],
  dateRange: { start: null, end: null },
};

export const useStore = create<StoreState>((set) => ({
  tasks: [],
  view: 'Kanban',
  filters: initialFilters,
  sort: { column: 'dueDate', direction: 'asc' },
  collaboratorPresence: {},
  isDarkMode: true, // Defaulting to the requested aesthetic mode

  initializeTasks: () => {
    set({ tasks: generateTasks(500) });
  },

  toggleDarkMode: () => set((state) => ({ isDarkMode: !state.isDarkMode })),

  updateTaskStatus: (taskId, newStatus) =>
    set((state) => ({
      tasks: state.tasks.map((t) =>
        t.id === taskId ? { ...t, status: newStatus } : t
      ),
    })),

  updateTask: (taskId, updates) =>
    set((state) => ({
      tasks: state.tasks.map((t) =>
        t.id === taskId ? { ...t, ...updates } : t
      ),
    })),

  setView: (view) => set({ view }),

  setFilters: (newFilters) =>
    set((state) => ({
      filters: { ...state.filters, ...newFilters },
    })),

  setSort: (sort) => set({ sort }),

  clearFilters: () => set({ filters: initialFilters }),
  
  setCollaboratorPresence: (presence) => set({ collaboratorPresence: presence }),
}));
