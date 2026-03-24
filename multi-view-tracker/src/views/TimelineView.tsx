import React, { useMemo, useRef, useEffect } from 'react';
import { useStore } from '../store/useStore';
import { startOfMonth, endOfMonth, eachDayOfInterval, format, isToday, differenceInDays } from 'date-fns';
import type { Priority } from '../types';

const DAY_WIDTH = 48; // Width of each day column in px

const priorityColors: Record<Priority, string> = {
  Low: 'bg-gray-400',
  Medium: 'bg-blue-400',
  High: 'bg-orange-400',
  Critical: 'bg-red-500',
};

export const TimelineView: React.FC = () => {
  const { tasks, filters } = useStore();
  const containerRef = useRef<HTMLDivElement>(null);

  // Apply filters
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

  // Determine the time axis (Current Month)
  const daysInMonth = useMemo(() => {
    const start = startOfMonth(new Date());
    const end = endOfMonth(new Date());
    return eachDayOfInterval({ start, end });
  }, []);

  const monthStart = daysInMonth[0];

  // Scroll to today on mount
  useEffect(() => {
    if (containerRef.current) {
        const todayIndex = daysInMonth.findIndex(d => isToday(d));
        if (todayIndex > -1) {
            // Scroll so today is roughly in the middle
            const scrollPos = (todayIndex * DAY_WIDTH) - (containerRef.current.clientWidth / 2) + (DAY_WIDTH / 2);
            containerRef.current.scrollTo({ left: Math.max(0, scrollPos), behavior: 'smooth' });
        }
    }
  }, [daysInMonth]);

  return (
    <div className="flex flex-col h-full glass-panel dark:bg-[#1a0f2e]/60 dark:border-white/10 shadow-sm mx-6 mb-6 mt-2 overflow-hidden relative">
      <div 
        className="flex-1 overflow-auto relative"
        ref={containerRef}
      >
        <div style={{ width: `${daysInMonth.length * DAY_WIDTH + 200}px`, minHeight: '100%' }}>
          
          {/* Header row (Days) */}
          <div className="flex border-b border-gray-200 dark:border-white/10 sticky top-0 bg-white dark:bg-transparent z-20 transition-colors">
             <div className="w-[200px] flex-shrink-0 border-r border-gray-200 dark:border-white/10 p-3 bg-gray-50 dark:bg-[#0f0a19]/50 flex items-center font-medium text-sm text-gray-500 dark:text-gray-400 sticky left-0 z-30 shadow-[1px_0_0_0_#e5e7eb] dark:shadow-[1px_0_0_0_rgba(255,255,255,0.05)] transition-colors">
               Tasks
             </div>
             {daysInMonth.map(day => {
               const dayIsToday = isToday(day);
               return (
                 <div 
                   key={day.toISOString()} 
                   className={`flex-shrink-0 flex flex-col items-center justify-center border-r border-gray-100 dark:border-white/5 py-2 transition-colors ${dayIsToday ? 'bg-blue-50/50 dark:bg-purple-900/40' : 'bg-gray-50 dark:bg-transparent'}`}
                   style={{ width: `${DAY_WIDTH}px` }}
                 >
                   <span className={`text-xs font-semibold transition-colors ${dayIsToday ? 'text-blue-600 dark:text-purple-400' : 'text-gray-400 dark:text-gray-500'}`}>
                     {format(day, 'EEE')}
                   </span>
                   <span className={`text-sm transition-colors ${dayIsToday ? 'text-blue-700 dark:text-purple-300 font-bold' : 'text-gray-700 dark:text-gray-300'}`}>
                     {format(day, 'd')}
                   </span>
                 </div>
               );
             })}
          </div>

          {/* Today vertical line */}
          <div className="absolute top-0 bottom-0 pointer-events-none z-10 hidden md:block">
            {daysInMonth.map((day, i) => {
              if (isToday(day)) {
                return (
                  <div 
                    key="today-line"
                    className="absolute top-0 bottom-0 border-l-2 border-blue-400 border-dashed"
                    style={{ left: `${200 + (i * DAY_WIDTH) + (DAY_WIDTH / 2)}px` }}
                  />
                );
              }
              return null;
            })}
          </div>

          {/* Task Rows */}
          <div className="relative z-0 pb-10">
            {filteredTasks.length === 0 ? (
                <div className="p-8 text-center text-gray-500 dark:text-gray-400 sticky left-0 right-0 w-full transition-colors">
                    No tasks match the filters.
                </div>
            ) : filteredTasks.map((task) => {
              const start = task.startDate ? new Date(task.startDate) : new Date(task.dueDate);
              const end = new Date(task.dueDate);
              
              // Calculate offsets
              let offsetDays = differenceInDays(start, monthStart);
              let durationDays = differenceInDays(end, start) + 1; // Inclusive

              // Cap bars to month boundaries visually if they span outside
              let renderOffset = offsetDays;
              let renderDuration = durationDays;
              let isLeftClipped = false;
              let isRightClipped = false;

              if (offsetDays < 0) {
                 renderDuration += offsetDays;
                 renderOffset = 0;
                 isLeftClipped = true;
              }
              
              if (renderOffset + renderDuration > daysInMonth.length) {
                  renderDuration = daysInMonth.length - renderOffset;
                  isRightClipped = true;
              }

              const rowVisible = renderOffset < daysInMonth.length && renderOffset + renderDuration > 0;

              return (
                <div key={task.id} className="flex border-b border-gray-100 dark:border-white/5 relative group min-h-[48px] items-center hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
                  <div className="w-[200px] flex-shrink-0 border-r border-gray-200 dark:border-white/10 px-3 py-2 text-sm font-medium text-gray-800 dark:text-gray-200 truncate sticky left-0 bg-white dark:bg-[#0f0a19]/80 group-hover:bg-gray-50 dark:group-hover:bg-white/5 z-10 transition-colors shadow-[1px_0_0_0_#e5e7eb] dark:shadow-[1px_0_0_0_rgba(255,255,255,0.05)]">
                    {task.title}
                  </div>
                  <div className="flex-1 relative h-full">
                    {rowVisible && renderDuration > 0 && (
                        <div 
                          className={`absolute top-1/2 -translate-y-1/2 h-6 rounded-md shadow-sm ${priorityColors[task.priority]} 
                            ${isLeftClipped ? 'rounded-l-none' : ''} 
                            ${isRightClipped ? 'rounded-r-none' : ''}
                            flex items-center px-2 text-[10px] text-white font-medium overflow-hidden whitespace-nowrap opacity-90 hover:opacity-100 transition-opacity`}
                          style={{ 
                            left: `${renderOffset * DAY_WIDTH + 4}px`, 
                            width: `${renderDuration * DAY_WIDTH - 8}px`,
                          }}
                          title={`${task.title} (${task.startDate || 'No start'} - ${task.dueDate})`}
                        >
                          {renderDuration * DAY_WIDTH > 50 && task.title}
                        </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
