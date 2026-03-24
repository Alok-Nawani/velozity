import React, { useEffect, useState } from 'react';
import { useStore } from '../store/useStore';
import { Search } from 'lucide-react';

export const CommandPalette: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const { setView, clearFilters } = useStore();

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((open) => !open);
      }
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', down);
    return () => document.removeEventListener('keydown', down);
  }, []);

  if (!open) return null;

  const actions = [
    { id: 'Kanban', name: 'Go to Board View', action: () => setView('Kanban') },
    { id: 'List', name: 'Go to List View', action: () => setView('List') },
    { id: 'Timeline', name: 'Go to Timeline View', action: () => setView('Timeline') },
    { id: 'clear', name: 'Clear Filters', action: () => clearFilters() },
  ];

  const filtered = actions.filter((a) =>
    a.name.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[20vh]" onClick={() => setOpen(false)}>
      <div className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm transition-opacity" />
      <div 
        className="glass-panel w-full max-w-xl shadow-2xl overflow-hidden border border-white/20 dark:bg-[#1a0f2e]/80 dark:border-white/10 transform transition-all z-10 mx-4"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center border-b border-gray-100/50 dark:border-white/10 px-4 py-3 transition-colors">
          <Search className="w-5 h-5 text-gray-400 dark:text-gray-500 transition-colors" />
          <input
            autoFocus
            className="w-full bg-transparent border-0 focus:ring-0 px-3 text-gray-800 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 outline-none text-lg transition-colors"
            placeholder="Type a command or search... (Esc to close)"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div className="max-h-72 overflow-y-auto w-full p-2">
          {filtered.length === 0 ? (
            <div className="p-4 text-center text-gray-500 dark:text-gray-400 transition-colors">No results found.</div>
          ) : (
            filtered.map((action) => (
              <button
                key={action.id}
                onClick={() => {
                  action.action();
                  setOpen(false);
                  setQuery('');
                }}
                className="w-full text-left px-4 py-3 rounded-xl hover:bg-blue-50/70 dark:hover:bg-purple-900/60 hover:text-blue-700 dark:hover:text-purple-300 text-gray-700 dark:text-gray-300 font-medium transition-colors outline-none focus:bg-blue-50/70 dark:focus:bg-purple-900/60"
              >
                {action.name}
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
