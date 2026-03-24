import React from 'react';
import type { Priority, Status } from '../../types';

interface BadgeProps {
  type: 'priority' | 'status';
  value: Priority | Status;
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({ type, value, className = '' }) => {
  const priorityColors: Record<Priority, string> = {
    Low: 'bg-gray-100 text-gray-800 border-gray-200',
    Medium: 'bg-blue-100 text-blue-800 border-blue-200',
    High: 'bg-orange-100 text-orange-800 border-orange-200',
    Critical: 'bg-red-100 text-red-800 border-red-200',
  };

  const statusColors: Record<Status, string> = {
    'To Do': 'bg-gray-100 text-gray-800 border-gray-200',
    'In Progress': 'bg-blue-100 text-blue-800 border-blue-200',
    'In Review': 'bg-purple-100 text-purple-800 border-purple-200',
    'Done': 'bg-green-100 text-green-800 border-green-200',
  };

  const colors = type === 'priority' ? priorityColors[value as Priority] : statusColors[value as Status];

  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${colors} ${className}`}>
      {value}
    </span>
  );
};
