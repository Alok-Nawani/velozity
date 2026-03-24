import { useEffect } from 'react';
import { useStore } from '../store/useStore';
import type { Status, Priority } from '../types';

export const useUrlSync = () => {
  const { filters, setFilters, view, setView } = useStore();

  // Load from URL on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    
    // Status
    const statusParam = params.getAll('status');
    // Priority
    const priorityParam = params.getAll('priority');
    // Assignees
    const assigneeParam = params.getAll('assignee');
    // Date Range
    const startParam = params.get('start');
    const endParam = params.get('end');
    
    // View
    const viewParam = params.get('view');

    if (statusParam.length || priorityParam.length || assigneeParam.length || startParam || endParam) {
      setFilters({
        status: statusParam as Status[],
        priority: priorityParam as Priority[],
        assigneeIds: assigneeParam,
        dateRange: {
          start: startParam,
          end: endParam
        }
      });
    }

    if (viewParam && ['Kanban', 'List', 'Timeline'].includes(viewParam)) {
      setView(viewParam as any);
    }
  }, []);

  // Sync state to URL
  useEffect(() => {
    const params = new URLSearchParams();

    filters.status.forEach(s => params.append('status', s));
    filters.priority.forEach(p => params.append('priority', p));
    filters.assigneeIds.forEach(a => params.append('assignee', a));
    
    if (filters.dateRange.start) params.set('start', filters.dateRange.start);
    if (filters.dateRange.end) params.set('end', filters.dateRange.end);
    
    params.set('view', view);

    const newUrl = `${window.location.pathname}?${params.toString()}`;
    window.history.replaceState({}, '', newUrl);

  }, [filters, view]);
};
