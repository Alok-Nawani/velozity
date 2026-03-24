import { useEffect } from 'react';
import { useStore } from './store/useStore';
import { Header } from './components/Header';
import { FilterBar } from './components/FilterBar';

import { KanbanView } from './views/KanbanView';
import { ListView } from './views/ListView';
import { TimelineView } from './views/TimelineView';
import { useUrlSync } from './hooks/useUrlSync';
import { useCollaboration } from './hooks/useCollaboration';
import { CommandPalette } from './components/CommandPalette';

function App() {
  const { initializeTasks, view, isDarkMode } = useStore();
  
  useUrlSync();
  useCollaboration();

  useEffect(() => {
    initializeTasks();
  }, [initializeTasks]);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  return (
    <div className={`h-screen w-screen flex flex-col overflow-hidden font-sans relative selection:bg-indigo-200 selection:text-indigo-900 transition-colors duration-500 ${isDarkMode ? 'bg-[#0a0514] text-gray-100' : 'bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 animate-gradient text-gray-900'}`}>
      {/* Background Floaters */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-indigo-300/40 dark:bg-purple-900/40 rounded-full mix-blend-multiply dark:mix-blend-screen filter blur-[100px] animate-blob pointer-events-none" />
      <div className="absolute top-[20%] right-[-10%] w-[400px] h-[400px] bg-purple-300/40 dark:bg-fuchsia-900/30 rounded-full mix-blend-multiply dark:mix-blend-screen filter blur-[100px] animate-blob animation-delay-2000 pointer-events-none" />
      <div className="absolute bottom-[-20%] left-[20%] w-[600px] h-[600px] bg-pink-300/40 dark:bg-indigo-900/30 rounded-full mix-blend-multiply dark:mix-blend-screen filter blur-[100px] animate-blob animation-delay-4000 pointer-events-none" />
      
      <CommandPalette />
      <Header />
      <FilterBar />
      
      <main className="flex-1 overflow-hidden relative">
        {view === 'Kanban' && <KanbanView />}
        {view === 'List' && <ListView />}
        {view === 'Timeline' && <TimelineView />}
      </main>
    </div>
  );
}

export default App;
