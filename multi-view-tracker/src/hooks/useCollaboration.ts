import { useEffect } from 'react';
import { useStore } from '../store/useStore';
import { mockUsers } from '../utils/seedData';

// Select 3 random users to act as collaborators
const collaborators = mockUsers.slice(0, 3);

export const useCollaboration = () => {
  const { tasks, setCollaboratorPresence } = useStore();

  useEffect(() => {
    if (tasks.length === 0) return;

    // Distribute collaborators initially
    const updatePresence = () => {
      const presence: Record<string, string[]> = {};
      
      collaborators.forEach(user => {
        // Pick a random task
        const randomTask = tasks[Math.floor(Math.random() * tasks.length)];
        if (!presence[randomTask.id]) {
          presence[randomTask.id] = [];
        }
        if (!presence[randomTask.id].includes(user.id)) {
           presence[randomTask.id].push(user.id);
        }
      });
      
      setCollaboratorPresence(presence);
    };

    updatePresence();
    
    // Moves users randomly every 4 seconds
    const interval = setInterval(updatePresence, 4000);
    
    return () => clearInterval(interval);
  }, [tasks.length]); // Re-run if tasks become available

  return collaborators.length;
};
