import React from 'react';
import { useStore } from '../store/useStore';
import type { ViewType } from '../types';
import { LayoutDashboard, List, Calendar, Moon, Sun } from 'lucide-react';
import { Avatar } from './ui/Avatar';
import { mockUsers } from '../utils/seedData';

export const Header: React.FC = () => {
  const { view, setView, isDarkMode, toggleDarkMode } = useStore();

  const views: { id: ViewType; icon: React.FC<any>; label: string }[] = [
    { id: 'Kanban', icon: LayoutDashboard, label: 'Board View' },
    { id: 'List', icon: List, label: 'List View' },
    { id: 'Timeline', icon: Calendar, label: 'Timeline View' },
  ];

  // Simulated active viewers
  const collaborators = mockUsers.slice(0, 3);

  return (
    <header className="glass dark:bg-[#1a0f2e]/60 dark:border-b-white/10 px-6 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 relative z-20">
      <div>
        <h1 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center gap-2 transition-colors">
          Project Tracker UI
        </h1>
      </div>

      <div className="flex items-center gap-6">
        {/* Theme Toggle */}
        <button
          onClick={toggleDarkMode}
          className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/10 text-gray-500 dark:text-gray-300 transition-colors"
          title="Toggle Theme"
        >
          {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </button>

        {/* View Switcher */}
        <div className="flex bg-gray-100 dark:bg-[#0f0a19]/50 p-1 rounded-lg border border-transparent dark:border-white/5 transition-colors">
          {views.map(({ id, icon: Icon, label }) => (
            <button
              key={id}
              onClick={() => setView(id)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                view === id
                  ? 'bg-white dark:bg-purple-600 dark:text-white text-blue-600 shadow-sm'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 hover:bg-gray-50 dark:hover:bg-white/5'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="hidden sm:inline">{label}</span>
            </button>
          ))}
        </div>

        {/* Live Collaboration Indicators */}
        <div className="hidden sm:flex items-center gap-3 border-l border-gray-200 pl-6">
          <div className="flex -space-x-2">
            {collaborators.map(u => (
               <Avatar key={u.id} initials={u.initials} bgColor={u.avatarColor} size="sm" className="ring-2 ring-white" />
            ))}
          </div>
          <span className="text-sm border-gray-100 text-gray-500 flex items-center gap-1.5">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
            </span>
            {collaborators.length} people viewing
          </span>
        </div>
      </div>
    </header>
  );
};
