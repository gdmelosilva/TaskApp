
import { TaskData } from './database';
const STORAGE_KEY = 'focus_app_tasks';
export class LocalStorageService {
  static async getAllTasks(): Promise<TaskData[]> {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error reading from localStorage:', error);
      return [];
    }
  }
  static async createTask(task: Omit<TaskData, 'id' | 'created_at' | 'updated_at'>): Promise<number> {
    try {
      const tasks = await this.getAllTasks();
      const newId = Math.max(...tasks.map(t => t.id || 0), 0) + 1;
      const newTask: TaskData = {
        ...task,
        id: newId,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      tasks.push(newTask);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
      return newId;
    } catch (error) {
      console.error('Error creating task in localStorage:', error);
      throw error;
    }
  }
  static async updateTask(id: number, updates: Partial<TaskData>): Promise<void> {
    try {
      const tasks = await this.getAllTasks();
      const taskIndex = tasks.findIndex(t => t.id === id);
      if (taskIndex === -1) {
        throw new Error(`Task with id ${id} not found`);
      }
      tasks[taskIndex] = {
        ...tasks[taskIndex],
        ...updates,
        updated_at: new Date().toISOString()
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (error) {
      console.error('Error updating task in localStorage:', error);
      throw error;
    }
  }
  static async deleteTask(id: number): Promise<void> {
    try {
      const tasks = await this.getAllTasks();
      const filteredTasks = tasks.filter(t => t.id !== id);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(filteredTasks));
    } catch (error) {
      console.error('Error deleting task from localStorage:', error);
      throw error;
    }
  }
}

