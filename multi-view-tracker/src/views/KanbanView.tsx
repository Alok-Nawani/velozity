import React from 'react';
import { useStore } from '../store/useStore';
import { KanbanColumn } from '../components/KanbanColumn';
import type { Status } from '../types';
import { useCustomDnD } from '../hooks/useKanbanDnD';

const columns: { id: Status; title: string }[] = [
  { id: 'To Do', title: 'To Do' },
  { id: 'In Progress', title: 'In Progress' },
  { id: 'In Review', title: 'In Review' },
  { id: 'Done', title: 'Done' },
];

export const KanbanView: React.FC = () => {
  const { tasks, filters } = useStore();
  const { handlePointerDown } = useCustomDnD();

  // Apply basic filters
  const filteredTasks = tasks.filter((t) => {
    if (filters.status.length && !filters.status.includes(t.status)) return false;
    if (filters.priority.length && !filters.priority.includes(t.priority)) return false;
    if (filters.assigneeIds.length) {
      if (!t.assignee || !filters.assigneeIds.includes(t.assignee.id)) return false;
    }
    if (filters.dateRange.start && t.dueDate < filters.dateRange.start) return false;
    if (filters.dateRange.end && t.dueDate > filters.dateRange.end) return false;
    return true;
  });

  return (
    <div className="flex h-full overflow-x-auto overflow-y-hidden p-6 gap-6 items-start">
      {columns.map((column) => {
        const columnTasks = filteredTasks.filter((t) => t.status === column.id);
        return (
          <KanbanColumn
            key={column.id}
            status={column.id}
            title={column.title}
            tasks={columnTasks}
            onPointerDown={handlePointerDown}
          />
        );
      })}
    </div>
  );
};
