import { create } from 'zustand';
import type { Task, Status } from '../types';

interface DnDState {
  activeTaskId: string | null;
  activeTaskObj: Task | null;
  originStatus: Status | null;
  hoveredStatus: Status | null;
  placeholderIndex: number | null;
  isDragging: boolean;
  
  startDrag: (task: Task, status: Status) => void;
  setHoveredStatus: (status: Status | null) => void;
  endDrag: () => void;
}

export const useDnDStore = create<DnDState>((set) => ({
  activeTaskId: null,
  activeTaskObj: null,
  originStatus: null,
  hoveredStatus: null,
  placeholderIndex: null,
  isDragging: false,

  startDrag: (task, status) => set({ 
    activeTaskId: task.id, 
    activeTaskObj: task,
    originStatus: status, 
    isDragging: true 
  }),
  setHoveredStatus: (status) => set({ hoveredStatus: status }),
  endDrag: () => set({ 
    activeTaskId: null, 
    activeTaskObj: null,
    originStatus: null, 
    hoveredStatus: null, 
    isDragging: false 
  }),
}));
