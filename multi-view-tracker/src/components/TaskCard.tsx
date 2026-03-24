import React, { useRef, useState } from 'react';
import type { Task } from '../types';
import { Badge } from './ui/Badge';
import { Avatar } from './ui/Avatar';
import { CalendarIcon, Clock } from 'lucide-react';
import { isBefore, startOfToday, differenceInDays } from 'date-fns';
import { useDnDStore } from '../store/useDnDStore';
import { useStore } from '../store/useStore';
import { mockUsers } from '../utils/seedData';

interface TaskCardProps {
  task: Task;
  onPointerDown: (e: React.PointerEvent<HTMLDivElement>) => void;
}

const EMPTY_ARRAY: string[] = [];

export const TaskCard: React.FC<TaskCardProps> = ({ task, onPointerDown }) => {
  const isDragging = useDnDStore(state => state.activeTaskId === task.id);
  const activeViewerIds = useStore(state => state.collaboratorPresence[task.id] || EMPTY_ARRAY);
  const activeViewers = activeViewerIds.map(id => mockUsers.find(u => u.id === id)!).filter(Boolean);
  
  const cardRef = useRef<HTMLDivElement>(null);
  const [transformStyle, setTransformStyle] = useState('');

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current || isDragging) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    
    const rotateX = ((y - centerY) / centerY) * -12; 
    const rotateY = ((x - centerX) / centerX) * 12;
    
    setTransformStyle(`perspective(1000px) scale(1.05) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`);
  };

  const handleMouseLeave = () => {
    if (isDragging) return;
    setTransformStyle(`perspective(1000px) scale(1) rotateX(0deg) rotateY(0deg)`);
  };
  
  const today = startOfToday();
  const dueDate = new Date(task.dueDate);
  const isOverdue = isBefore(dueDate, today) && task.status !== 'Done';
  const isDueToday = task.dueDate === today.toISOString().split('T')[0];
  const daysOverdue = differenceInDays(today, dueDate);

  let dueString = task.dueDate;
  if (isDueToday) dueString = 'Due Today';
  else if (isOverdue && daysOverdue > 7) dueString = `${daysOverdue} days overdue`;
  else dueString = new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

  return (
    <div 
      ref={cardRef}
      onPointerDown={onPointerDown}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ transform: transformStyle }}
      className={`card-3d-dynamic bg-white/90 dark:bg-purple-900/40 backdrop-blur-sm p-4 rounded-xl shadow-sm border border-white/60 dark:border-white/10 cursor-grab active:cursor-grabbing group relative select-none touch-none transition-colors ${
        isDragging ? 'opacity-30 border-dashed bg-white/40 dark:bg-purple-800/40' : 'hover:shadow-2xl hover:border-white dark:hover:border-purple-400/50 z-10 hover:bg-white/95 dark:hover:bg-purple-900/60'
      }`}
    >
      <div className="flex justify-between items-start mb-2 group-hover:-translate-y-0.5 transition-transform duration-200">
        <Badge type="priority" value={task.priority} />
        {/* Render stacked active viewers */}
        {activeViewers.length > 0 && (
          <div className="flex -space-x-1.5 transition-opacity duration-300">
            {activeViewers.map(viewer => (
              <Avatar 
                key={viewer.id} 
                initials={viewer.initials} 
                bgColor={viewer.avatarColor} 
                size="sm" 
                className="ring-2 ring-white scale-90" 
              />
            ))}
          </div>
        )}
      </div>
      
      <h4 className="font-medium text-gray-900 dark:text-white text-sm mb-3 line-clamp-2 leading-relaxed transition-colors">
        {task.title}
      </h4>

      <div className="flex items-center justify-between mt-auto">
        <div className={`flex items-center gap-1.5 text-xs font-medium transition-colors ${isOverdue ? 'text-red-500 dark:text-red-400' : isDueToday ? 'text-orange-500 dark:text-orange-400' : 'text-gray-500 dark:text-gray-400'}`}>
          {isOverdue || isDueToday ? <Clock className="w-3.5 h-3.5" /> : <CalendarIcon className="w-3.5 h-3.5" />}
          {dueString}
        </div>

        <div>
          {task.assignee ? (
            <Avatar initials={task.assignee.initials} bgColor={task.assignee.avatarColor} size="sm" />
          ) : (
            <div className="w-6 h-6 rounded-full border-2 border-dashed border-gray-300 flex items-center justify-center text-gray-400" title="Unassigned">
              ?
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
