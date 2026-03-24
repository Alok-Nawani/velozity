import React from 'react';
import { TaskCard } from './TaskCard';
import type { Task, Status } from '../types';
import { useDnDStore } from '../store/useDnDStore';

interface KanbanColumnProps {
  status: Status;
  title: string;
  tasks: Task[];
  onPointerDown: (e: React.PointerEvent<HTMLElement>, taskId: string, taskObj: Task, status: Status) => void;
}

export const KanbanColumn: React.FC<KanbanColumnProps> = ({ status, title, tasks, onPointerDown }) => {
  const hoveredStatus = useDnDStore(state => state.hoveredStatus);
  const isHovered = hoveredStatus === status;

  return (
    <div 
      className={`flex-shrink-0 w-80 rounded-2xl flex flex-col max-h-full border transition-colors backdrop-blur-md ${isHovered ? 'bg-blue-50/60 dark:bg-purple-800/40 border-blue-400/50 dark:border-purple-400/50 shadow-lg' : 'bg-white/40 dark:bg-white/5 border-white/50 dark:border-white/10 shadow-sm'}`}
      data-status={status}
    >
      <div className={`p-4 flex items-center justify-between border-b rounded-t-2xl transition-colors ${isHovered ? 'bg-blue-100/50 dark:bg-purple-700/40 border-blue-200/50 dark:border-purple-400/30' : 'bg-white/40 dark:bg-white/5 border-white/30 dark:border-white/10'}`}>
        <h3 className="font-semibold text-gray-700 dark:text-gray-200 transition-colors">{title}</h3>
        <span className="bg-white dark:bg-purple-900/50 text-gray-600 dark:text-gray-300 text-xs font-medium px-2 py-1 rounded-full shadow-sm dark:border dark:border-white/10 transition-colors">
          {tasks.length}
        </span>
      </div>

      <div className="p-3 flex-1 overflow-y-auto min-h-[150px] flex flex-col gap-3">
        {tasks.length === 0 ? (
          <div className="flex-1 flex items-center justify-center border-2 border-dashed border-gray-300 rounded-lg p-6 pointer-events-none">
            <p className="text-sm text-gray-500 text-center font-medium">Drop tasks here</p>
          </div>
        ) : (
          tasks.map((task) => (
            <TaskCard 
              key={task.id} 
              task={task} 
              onPointerDown={(e) => onPointerDown(e, task.id, task, status)}
            />
          ))
        )}
      </div>
    </div>
  );
};
