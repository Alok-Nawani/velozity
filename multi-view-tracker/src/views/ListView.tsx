import React, { useRef, useState, useEffect, useMemo } from 'react';
import { useStore } from '../store/useStore';
import type { Priority, Status, SortConfig } from '../types';
import { Avatar } from '../components/ui/Avatar';
import { Badge } from '../components/ui/Badge';
import { ArrowDown, ArrowUp, ArrowUpDown, Clock, CalendarIcon } from 'lucide-react';
import { isBefore, startOfToday, differenceInDays } from 'date-fns';

const ROW_HEIGHT = 56; // Fixed height for virtual scrolling
const OVERSCAN = 5;

const priorityWeight: Record<Priority, number> = {
  Low: 1,
  Medium: 2,
  High: 3,
  Critical: 4,
};

export const ListView: React.FC = () => {
  const { tasks, filters, sort, setSort, updateTaskStatus } = useStore();
  const containerRef = useRef<HTMLDivElement>(null);
  
  const [scrollTop, setScrollTop] = useState(0);
  const [containerHeight, setContainerHeight] = useState(0);

  // Measure container height on mount/resize
  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new ResizeObserver(entries => {
      setContainerHeight(entries[0].contentRect.height);
    });
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  // Filtering
  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => {
      if (filters.status.length && !filters.status.includes(t.status)) return false;
      if (filters.priority.length && !filters.priority.includes(t.priority)) return false;
      if (filters.assigneeIds.length) {
        if (!t.assignee || !filters.assigneeIds.includes(t.assignee.id)) return false;
      }
      if (filters.dateRange.start && t.dueDate < filters.dateRange.start) return false;
      if (filters.dateRange.end && t.dueDate > filters.dateRange.end) return false;
      return true;
    });
  }, [tasks, filters]);

  // Sorting
  const sortedTasks = useMemo(() => {
    return [...filteredTasks].sort((a, b) => {
      let comparison = 0;
      if (sort.column === 'title') {
        comparison = a.title.localeCompare(b.title);
      } else if (sort.column === 'priority') {
        comparison = priorityWeight[b.priority] - priorityWeight[a.priority];
      } else if (sort.column === 'dueDate') {
        comparison = new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      }
      return sort.direction === 'asc' ? comparison : -comparison;
    });
  }, [filteredTasks, sort]);

  // Virtual Scrolling Logic
  const totalItems = sortedTasks.length;
  const totalHeight = totalItems * ROW_HEIGHT;
  
  const startIndex = Math.max(0, Math.floor(scrollTop / ROW_HEIGHT) - OVERSCAN);
  const visibleCount = Math.ceil(containerHeight / ROW_HEIGHT) + (2 * OVERSCAN);
  const endIndex = Math.min(totalItems - 1, startIndex + visibleCount);

  const visibleTasks = sortedTasks.slice(startIndex, endIndex + 1);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    setScrollTop(e.currentTarget.scrollTop);
  };

  const toggleSort = (column: SortConfig['column']) => {
    if (sort.column === column) {
      setSort({ column, direction: sort.direction === 'asc' ? 'desc' : 'asc' });
    } else {
      setSort({ column, direction: 'asc' });
    }
  };

  const renderSortIcon = (column: SortConfig['column']) => {
    if (sort.column !== column) return <ArrowUpDown className="w-3.5 h-3.5 text-gray-400" />;
    return sort.direction === 'asc' 
      ? <ArrowUp className="w-3.5 h-3.5 text-blue-600" />
      : <ArrowDown className="w-3.5 h-3.5 text-blue-600" />;
  };

  const allStatuses: Status[] = ['To Do', 'In Progress', 'In Review', 'Done'];

  return (
    <div className="flex flex-col h-full glass-panel dark:bg-[#1a0f2e]/60 dark:border-white/10 shadow-sm mx-6 mb-6 mt-2 overflow-hidden">
      {/* Header Row */}
      <div className="flex items-center px-6 py-3 border-b border-white/50 dark:border-white/10 bg-white/40 dark:bg-[#0f0a19]/50 backdrop-blur-sm text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider z-10 transition-colors">
        <div 
          className="flex-1 flex items-center gap-2 cursor-pointer hover:text-gray-900 dark:hover:text-white group transition-colors"
          onClick={() => toggleSort('title')}
        >
          Task Title
          <span className="opacity-0 group-hover:opacity-100 transition-opacity aria-[current=true]:opacity-100" aria-current={sort.column === 'title'}>
            {renderSortIcon('title')}
          </span>
        </div>
        <div className="w-40 px-4">Status</div>
        <div 
          className="w-32 px-4 flex items-center gap-2 cursor-pointer hover:text-gray-900 dark:hover:text-white group transition-colors"
          onClick={() => toggleSort('priority')}
        >
          Priority
          <span className="opacity-0 group-hover:opacity-100 transition-opacity aria-[current=true]:opacity-100" aria-current={sort.column === 'priority'}>
            {renderSortIcon('priority')}
          </span>
        </div>
        <div className="w-40 px-4">Assignee</div>
        <div 
          className="w-40 px-4 flex items-center gap-2 cursor-pointer hover:text-gray-900 dark:hover:text-white group transition-colors"
          onClick={() => toggleSort('dueDate')}
        >
          Due Date
          <span className="opacity-0 group-hover:opacity-100 transition-opacity aria-[current=true]:opacity-100" aria-current={sort.column === 'dueDate'}>
            {renderSortIcon('dueDate')}
          </span>
        </div>
      </div>

      {/* Virtual Scroll Container */}
      <div 
        ref={containerRef}
        className="flex-1 overflow-y-auto relative"
        onScroll={handleScroll}
      >
        {totalItems === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-500 dark:text-gray-400 gap-3 transition-colors">
            <p>No tasks match your current filters.</p>
            <button 
              onClick={() => useStore.getState().clearFilters()}
              className="text-blue-600 dark:text-purple-400 hover:text-blue-700 dark:hover:text-purple-300 font-medium px-4 py-2 bg-blue-50 dark:bg-purple-900/30 rounded-md transition-colors"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div style={{ height: `${totalHeight}px`, position: 'relative' }}>
            {visibleTasks.map((task, localIndex) => {
              const actualIndex = startIndex + localIndex;
              const top = actualIndex * ROW_HEIGHT;
              
              const today = startOfToday();
              const dueDateObj = new Date(task.dueDate);
              const isOverdue = isBefore(dueDateObj, today) && task.status !== 'Done';
              const isDueToday = task.dueDate === today.toISOString().split('T')[0];
              const daysOverdue = differenceInDays(today, dueDateObj);

              let dueString = task.dueDate;
              if (isDueToday) dueString = 'Due Today';
              else if (isOverdue && daysOverdue > 7) dueString = `${daysOverdue} days overdue`;
              else dueString = new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

              return (
                <div 
                  key={task.id}
                  className="absolute w-full border-b border-gray-100 dark:border-white/5 flex items-center px-6 hover:bg-white/50 dark:hover:bg-white/5 transition-colors"
                  style={{ top: `${top}px`, height: `${ROW_HEIGHT}px` }}
                >
                  <div className="flex-1 pr-4 truncate font-medium text-gray-900 dark:text-gray-100 text-sm transition-colors">
                    {task.title}
                  </div>
                  <div className="w-40 px-4">
                    <select
                      value={task.status}
                      onChange={(e) => updateTaskStatus(task.id, e.target.value as Status)}
                      className="text-xs font-medium bg-gray-50 dark:bg-purple-900/40 border border-gray-200 dark:border-white/10 text-gray-700 dark:text-gray-200 rounded-md px-2 py-1 focus:outline-none focus:ring-1 focus:ring-purple-500 transition-colors"
                    >
                      {allStatuses.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                  <div className="w-32 px-4">
                    <Badge type="priority" value={task.priority} />
                  </div>
                  <div className="w-40 px-4 flex items-center">
                    {task.assignee ? (
                      <div className="flex items-center gap-2">
                        <Avatar initials={task.assignee.initials} bgColor={task.assignee.avatarColor} size="sm" />
                        <span className="text-sm text-gray-700 dark:text-gray-300 truncate transition-colors">{task.assignee.name}</span>
                      </div>
                    ) : (
                      <span className="text-sm text-gray-400 dark:text-gray-500 italic transition-colors">Unassigned</span>
                    )}
                  </div>
                  <div className="w-40 px-4">
                    <div className={`flex items-center gap-1.5 text-sm transition-colors ${isOverdue ? 'text-red-500 dark:text-red-400 font-medium' : isDueToday ? 'text-orange-500 dark:text-orange-400 font-medium' : 'text-gray-500 dark:text-gray-400'}`}>
                      {isOverdue || isDueToday ? <Clock className="w-3.5 h-3.5" /> : <CalendarIcon className="w-3.5 h-3.5" />}
                      {dueString}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
