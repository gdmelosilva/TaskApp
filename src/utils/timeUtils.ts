import { Task, TaskWithPriority, Priority } from '../types';
import { differenceInDays, format, isBefore, startOfDay } from 'date-fns';
export const formatTime = (seconds: number): string => {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};
export const hoursToSeconds = (hours: number): number => hours * 3600;
export const secondsToHours = (seconds: number): number => seconds / 3600;
export const calculateDailyHours = (task: Task): number => {
  const now = new Date();
  const dueDate = new Date(task.dueDate);
  if (isBefore(dueDate, startOfDay(now))) {
    return task.estimatedHours - secondsToHours(task.timeSpent);
  }
  const daysUntilDue = differenceInDays(dueDate, startOfDay(now)) + 1; 
  const remainingHours = task.estimatedHours - secondsToHours(task.timeSpent);
  return daysUntilDue > 0 ? remainingHours / daysUntilDue : remainingHours;
};
export const calculatePriority = (task: Task): Priority => {
  const now = new Date();
  const dueDate = new Date(task.dueDate);
  const daysUntilDue = differenceInDays(dueDate, startOfDay(now));
  const dailyHours = calculateDailyHours(task);
  if (daysUntilDue < 2 || dailyHours > 4) {
    return 'urgent';
  }
  if (daysUntilDue < 5 || dailyHours > 2) {
    return 'high';
  }
  if (daysUntilDue < 10 || dailyHours > 1) {
    return 'medium';
  }
  return 'low';
};
export const addPriorityToTasks = (tasks: Task[]): TaskWithPriority[] => {
  return tasks.map(task => ({
    ...task,
    priority: calculatePriority(task),
    dailyHoursNeeded: calculateDailyHours(task)
  }));
};
export const sortTasksByPriority = (tasks: TaskWithPriority[]): TaskWithPriority[] => {
  const priorityOrder = { urgent: 4, high: 3, medium: 2, low: 1 };
  return [...tasks].sort((a, b) => {
    const priorityDiff = priorityOrder[b.priority] - priorityOrder[a.priority];
    if (priorityDiff !== 0) return priorityDiff;
    return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
  });
};
export const getTasksForDate = (tasks: Task[], date: Date): Task[] => {
  const targetDate = format(date, 'yyyy-MM-dd');
  return tasks.filter(task => 
    format(new Date(task.dueDate), 'yyyy-MM-dd') === targetDate
  );
};
export const generateId = (): string => {
  return Math.random().toString(36).substr(2, 9);
};

