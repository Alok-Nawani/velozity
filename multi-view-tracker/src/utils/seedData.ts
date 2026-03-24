import type { Task, User, Priority, Status } from '../types';
import { addDays, subDays, format } from 'date-fns';

export const mockUsers: User[] = [
  { id: 'u1', name: 'Alok Nawani', avatarColor: 'bg-red-500', initials: 'AN' },
  { id: 'u2', name: 'Nidhi Nandani', avatarColor: 'bg-blue-500', initials: 'NN' },
  { id: 'u3', name: 'Siddhant Payal', avatarColor: 'bg-green-500', initials: 'SP' },
  { id: 'u4', name: 'Om Chamoli', avatarColor: 'bg-yellow-500', initials: 'OC' },
  { id: 'u5', name: 'Susparsh Jakhmola', avatarColor: 'bg-purple-500', initials: 'SJ' },
  { id: 'u6', name: 'Shourya Pant', avatarColor: 'bg-pink-500', initials: 'SP' },
  { id: 'u7', name: 'Suryansh Chandrakar', avatarColor: 'bg-indigo-500', initials: 'SC' },
];

const mockPriorities: Priority[] = ['Low', 'Medium', 'High', 'Critical'];
const mockStatuses: Status[] = ['To Do', 'In Progress', 'In Review', 'Done'];

const randomItem = <T>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
const randomInt = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

export const generateTasks = (count: number = 500): Task[] => {
  const tasks: Task[] = [];
  const baseDate = new Date();

  for (let i = 0; i < count; i++) {
    // Distribute tasks realistically over the next 15 days for a dense timeline
    const isMissingStart = Math.random() < 0.1; // 10% have no start date
    // Force many tasks to start between today and +10 days
    const startOffset = randomInt(-2, 12); 
    const duration = randomInt(1, 8);
    
    const startDateRaw = addDays(baseDate, startOffset);
    const dueDateRaw = addDays(startDateRaw, duration);

    // Guaranteed spread of edge cases
    let finalDueDate = dueDateRaw;
    if (i % 20 === 0) {
        finalDueDate = baseDate; // Due today
    } else if (i % 25 === 0) {
        finalDueDate = subDays(baseDate, randomInt(1, 3)); // Slightly Overdue
    }

    const startDate = isMissingStart ? null : format(startDateRaw, 'yyyy-MM-dd');
    const dueDate = format(finalDueDate, 'yyyy-MM-dd');

    tasks.push({
      id: `task-${i + 1}`,
      title: `Project Task ${i + 1}: ${randomItem(['Implement', 'Review', 'Design', 'Refactor', 'Test'])} ${randomItem(['Frontend', 'Backend', 'API', 'Database', 'UI Component'])}`,
      status: randomItem(mockStatuses),
      priority: randomItem(mockPriorities),
      assignee: Math.random() < 0.9 ? randomItem(mockUsers) : null, // 10% unassigned
      startDate,
      dueDate,
    });
  }
  return tasks;
};
