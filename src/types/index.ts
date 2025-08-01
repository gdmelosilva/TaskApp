export interface Task {
  id: number;
  title: string;
  description: string;
  estimatedHours: number;
  dueDate: Date;
  status: 'pending' | 'in_progress' | 'completed';
  timeSpent: number; 
  createdAt: Date;
  completedAt?: Date;
  alertEnabled?: boolean;
}
export interface TimeSession {
  id: number;
  taskId: number;
  startTime: Date;
  endTime?: Date;
  duration: number; 
}
export interface DailyRequirement {
  date: string; 
  requiredHours: number;
  tasks: Task[];
}
export interface TimerState {
  isRunning: boolean;
  currentTaskId: number | null;
  startTime: Date | null;
  elapsedTime: number; 
}
export type Priority = 'low' | 'medium' | 'high' | 'urgent';
export interface TaskWithPriority extends Task {
  priority: Priority;
  dailyHoursNeeded: number;
}


