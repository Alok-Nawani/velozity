import React from 'react';
import { useStore } from '../store/useStore';
import type { Priority, Status } from '../types';
import { mockUsers } from '../utils/seedData';
import { X, Filter } from 'lucide-react';

const mockPriorities: Priority[] = ['Low', 'Medium', 'High', 'Critical'];
const mockStatuses: Status[] = ['To Do', 'In Progress', 'In Review', 'Done'];

export const FilterBar: React.FC = () => {
  const { filters, setFilters, clearFilters } = useStore();

  const hasActiveFilters = 
    filters.status.length > 0 || 
    filters.priority.length > 0 || 
    filters.assigneeIds.length > 0 || 
    filters.dateRange.start || 
    filters.dateRange.end;

  const toggleFilter = (key: 'status' | 'priority' | 'assigneeIds', value: string) => {
    const currentList = filters[key] as string[];
    const isSelected = currentList.includes(value);
    
    setFilters({
      [key]: isSelected 
        ? currentList.filter(item => item !== value)
        : [...currentList, value]
    });
  };

  return (
    <div className="glass dark:bg-[#1a0f2e]/60 dark:border-white/10 px-6 py-3 flex flex-wrap items-center gap-4 text-sm z-10 relative">
      <div className="flex items-center gap-2 text-gray-500 dark:text-gray-300 font-medium transition-colors">
        <Filter className="w-4 h-4" />
        <span>Filters</span>
      </div>

      {/* Selectors for basic filtering (Simplified multi-select UI given no-library constraint) */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
        <div className="group relative">
             <select 
               className="bg-gray-50 dark:bg-purple-900/30 border border-gray-200 dark:border-white/10 text-gray-700 dark:text-gray-200 py-1.5 px-3 rounded-md appearance-none pr-8 cursor-pointer focus:outline-none focus:ring-2 focus:ring-purple-500 transition-colors"
               value=""
               onChange={(e) => {
                 if (e.target.value) toggleFilter('status', e.target.value);
                 e.target.value = ""; // Reset selector
               }}
             >
               <option value="" disabled>Status...</option>
               {mockStatuses.map(s => (
                 <option key={s} value={s}>{s} {filters.status.includes(s) ? '✓' : ''}</option>
               ))}
             </select>
             <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-500">
               <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
             </div>
        </div>

        <div className="group relative">
             <select 
               className="bg-gray-50 dark:bg-purple-900/30 border border-gray-200 dark:border-white/10 text-gray-700 dark:text-gray-200 py-1.5 px-3 rounded-md appearance-none pr-8 cursor-pointer focus:outline-none focus:ring-2 focus:ring-purple-500 transition-colors"
               value=""
               onChange={(e) => {
                 if (e.target.value) toggleFilter('priority', e.target.value as Priority);
                 e.target.value = ""; // Reset selector
               }}
             >
               <option value="" disabled>Priority...</option>
               {mockPriorities.map(p => (
                 <option key={p} value={p}>{p} {filters.priority.includes(p) ? '✓' : ''}</option>
               ))}
             </select>
             <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-500">
               <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
             </div>
        </div>

        <div className="group relative">
             <select 
               className="bg-gray-50 dark:bg-purple-900/30 border border-gray-200 dark:border-white/10 text-gray-700 dark:text-gray-200 py-1.5 px-3 rounded-md appearance-none pr-8 cursor-pointer focus:outline-none focus:ring-2 focus:ring-purple-500 transition-colors"
               value=""
               onChange={(e) => {
                 if (e.target.value) toggleFilter('assigneeIds', e.target.value);
                 e.target.value = ""; // Reset selector
               }}
             >
               <option value="" disabled>Assignee...</option>
               {mockUsers.map(u => (
                 <option key={u.id} value={u.id}>{u.name} {filters.assigneeIds.includes(u.id) ? '✓' : ''}</option>
               ))}
             </select>
             <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-500">
               <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
             </div>
        </div>

        {/* Date Range - Simplified Native Browser Inputs */}
        <div className="flex items-center gap-2">
            <input 
              type="date" 
              className="bg-gray-50 dark:bg-purple-900/30 border border-gray-200 dark:border-white/10 text-gray-700 dark:text-gray-200 py-1.5 px-3 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 transition-colors color-scheme-dark"
              value={filters.dateRange.start || ''}
              onChange={(e) => setFilters({ dateRange: { ...filters.dateRange, start: e.target.value || null } })}
              placeholder="From Date"
            />
            <span className="text-gray-400 dark:text-gray-500">-</span>
            <input 
              type="date" 
              className="bg-gray-50 dark:bg-purple-900/30 border border-gray-200 dark:border-white/10 text-gray-700 dark:text-gray-200 py-1.5 px-3 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 transition-colors color-scheme-dark"
              value={filters.dateRange.end || ''}
              onChange={(e) => setFilters({ dateRange: { ...filters.dateRange, end: e.target.value || null } })}
              placeholder="To Date"
            />
        </div>
      </div>

      {/* Active Filter Tags */}
      <div className="flex flex-wrap items-center gap-2 flex-grow">
        {filters.status.map(s => (
          <span key={`s-${s}`} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
            {s} <button onClick={() => toggleFilter('status', s)} className="hover:text-blue-900 dark:hover:text-blue-100"><X className="w-3 h-3" /></button>
          </span>
        ))}
        {filters.priority.map(p => (
          <span key={`p-${p}`} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-orange-50 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300 border border-orange-200 dark:border-orange-800">
            {p} <button onClick={() => toggleFilter('priority', p)} className="hover:text-orange-900 dark:hover:text-orange-100"><X className="w-3 h-3" /></button>
          </span>
        ))}
        {filters.assigneeIds.map(a => (
          <span key={`a-${a}`} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-purple-50 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800">
            {mockUsers.find(u => u.id === a)?.name} <button onClick={() => toggleFilter('assigneeIds', a)} className="hover:text-purple-900 dark:hover:text-purple-100"><X className="w-3 h-3" /></button>
          </span>
        ))}
      </div>

      {hasActiveFilters && (
        <button 
          onClick={clearFilters}
          className="text-sm text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white font-medium whitespace-nowrap ml-auto transition-colors"
        >
          Clear all filters
        </button>
      )}
    </div>
  );
};
