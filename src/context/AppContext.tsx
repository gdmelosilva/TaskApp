import React, { createContext, useContext, useEffect, useReducer, ReactNode } from 'react';
import { 
  initDatabase, 
  createTask as dbCreateTask, 
  getAllTasks, 
  updateTask as dbUpdateTask, 
  deleteTask as dbDeleteTask,
  TaskData 
} from '../services/database';
import { sortTasksByPriority, addPriorityToTasks } from '../utils/timeUtils';
import { useAlerts } from '../hooks/useAlerts';
export interface Task {
  id: number;
  title: string;
  description: string;
  estimatedHours: number;
  dueDate: Date;
  status: 'pending' | 'in_progress' | 'completed';
  timeSpent: number;
  createdAt: Date;
  alertEnabled?: boolean;
}
export interface TimerState {
  isRunning: boolean;
  currentTaskId: number | null;
  startTime: Date | null;
  elapsedTime: number;
  accumulatedTime: number; 
}
export interface TimeSession {
  id: number;
  taskId: number;
  startTime: Date;
  endTime: Date;
  duration: number;
}
interface AppState {
  tasks: Task[];
  completedTasks: Task[];
  timer: TimerState;
  sessions: TimeSession[];
  isLoading: boolean;
}
type AppAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'LOAD_TASKS'; payload: { tasks: Task[]; completedTasks: Task[] } }
  | { type: 'ADD_TASK'; payload: Omit<Task, 'id' | 'createdAt' | 'timeSpent'> & { alertEnabled?: boolean } }
  | { type: 'UPDATE_TASK'; payload: { id: number; updates: Partial<Task> } }
  | { type: 'DELETE_TASK'; payload: number }
  | { type: 'COMPLETE_TASK'; payload: number }
  | { type: 'REORDER_TASKS'; payload: { taskId: number; direction: 'up' | 'down' } }
  | { type: 'AUTO_SORT_TASKS' }
  | { type: 'START_TIMER'; payload: number }
  | { type: 'STOP_TIMER' }
  | { type: 'UPDATE_TIMER'; payload: number }
  | { type: 'ADD_SESSION'; payload: Omit<TimeSession, 'id'> }
  | { type: 'UPDATE_TASK_TIME'; payload: { taskId: number; timeSpent: number } };
const initialState: AppState = {
  tasks: [],
  completedTasks: [],
  timer: {
    isRunning: false,
    currentTaskId: null,
    startTime: null,
    elapsedTime: 0,
    accumulatedTime: 0
  },
  sessions: [],
  isLoading: true
};
function convertTaskDataToTask(taskData: TaskData): Task {
  try {
    const task = {
      id: taskData.id!,
      title: taskData.title,
      description: taskData.description,
      estimatedHours: taskData.estimated_hours,
      dueDate: new Date(taskData.due_date),
      status: taskData.status,
      timeSpent: taskData.time_spent || 0,
      createdAt: new Date(taskData.created_at!),
      alertEnabled: taskData.alert_enabled || false
    };
    console.log('Converted task:', task);
    return task;
  } catch (error) {
    console.error('Error converting task data:', taskData, error);
    throw error;
  }
}
function convertTaskToTaskData(task: Omit<Task, 'id' | 'createdAt' | 'timeSpent'> & { alertEnabled?: boolean }): Omit<TaskData, 'id' | 'created_at' | 'updated_at'> {
  return {
    title: task.title,
    description: task.description,
    estimated_hours: task.estimatedHours,
    due_date: task.dueDate.toISOString(),
    status: task.status,
    time_spent: 0,
    alert_enabled: task.alertEnabled || false
  };
}
function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    case 'LOAD_TASKS':
      return {
        ...state,
        tasks: action.payload.tasks,
        completedTasks: action.payload.completedTasks,
        isLoading: false
      };
    case 'ADD_TASK':
      const newTask: Task = {
        ...action.payload,
        id: Date.now(), 
        createdAt: new Date(),
        timeSpent: 0,
        alertEnabled: action.payload.alertEnabled || false
      };
      return {
        ...state,
        tasks: [newTask, ...state.tasks]
      };
    case 'UPDATE_TASK':
      return {
        ...state,
        tasks: state.tasks.map(task =>
          task.id === action.payload.id
            ? { ...task, ...action.payload.updates }
            : task
        ),
        completedTasks: state.completedTasks.map(task =>
          task.id === action.payload.id
            ? { ...task, ...action.payload.updates }
            : task
        )
      };
    case 'DELETE_TASK':
      return {
        ...state,
        tasks: state.tasks.filter(task => task.id !== action.payload),
        completedTasks: state.completedTasks.filter(task => task.id !== action.payload)
      };
    case 'COMPLETE_TASK':
      const taskToComplete = state.tasks.find(task => task.id === action.payload);
      if (!taskToComplete) return state;
      return {
        ...state,
        tasks: state.tasks.filter(task => task.id !== action.payload),
        completedTasks: [
          { ...taskToComplete, status: 'completed' as const },
          ...state.completedTasks
        ]
      };
    case 'REORDER_TASKS':
      const { taskId, direction } = action.payload;
      const tasks = [...state.tasks];
      const currentIndex = tasks.findIndex(task => task.id === taskId);
      if (currentIndex === -1) return state;
      const newIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
      if (newIndex < 0 || newIndex >= tasks.length) return state;
      const [movedTask] = tasks.splice(currentIndex, 1);
      tasks.splice(newIndex, 0, movedTask);
      return {
        ...state,
        tasks
      };
    case 'AUTO_SORT_TASKS':
      const tasksWithPriority = addPriorityToTasks(state.tasks);
      const sortedTasks = sortTasksByPriority(tasksWithPriority);
      return {
        ...state,
        tasks: sortedTasks
      };
    case 'START_TIMER':
      const task = state.tasks.find(t => t.id === action.payload) || 
                   state.completedTasks.find(t => t.id === action.payload);
      const accumulatedTime = task ? task.timeSpent : 0;
      return {
        ...state,
        timer: {
          isRunning: true,
          currentTaskId: action.payload,
          startTime: new Date(),
          elapsedTime: 0,
          accumulatedTime: accumulatedTime
        }
      };
    case 'STOP_TIMER':
      const totalTimeSpent = state.timer.accumulatedTime + state.timer.elapsedTime;
      const updatedState = {
        ...state,
        timer: {
          ...state.timer,
          isRunning: false,
          currentTaskId: null,
          startTime: null,
          elapsedTime: 0,
          accumulatedTime: 0
        }
      };
      if (state.timer.currentTaskId) {
        return {
          ...updatedState,
          tasks: updatedState.tasks.map(task =>
            task.id === state.timer.currentTaskId
              ? { ...task, timeSpent: totalTimeSpent }
              : task
          ),
          completedTasks: updatedState.completedTasks.map(task =>
            task.id === state.timer.currentTaskId
              ? { ...task, timeSpent: totalTimeSpent }
              : task
          )
        };
      }
      return updatedState;
    case 'UPDATE_TIMER':
      return {
        ...state,
        timer: {
          ...state.timer,
          elapsedTime: action.payload
        }
      };
    case 'ADD_SESSION':
      const newSession: TimeSession = {
        ...action.payload,
        id: Date.now()
      };
      return {
        ...state,
        sessions: [newSession, ...state.sessions]
      };
    case 'UPDATE_TASK_TIME':
      return {
        ...state,
        tasks: state.tasks.map(task =>
          task.id === action.payload.taskId
            ? { ...task, timeSpent: action.payload.timeSpent }
            : task
        ),
        completedTasks: state.completedTasks.map(task =>
          task.id === action.payload.taskId
            ? { ...task, timeSpent: action.payload.timeSpent }
            : task
        )
      };
    default:
      return state;
  }
}
interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
  addTask: (task: Omit<Task, 'id' | 'createdAt' | 'timeSpent'>) => Promise<void>;
  updateTask: (id: number, updates: Partial<Task>) => Promise<void>;
  deleteTask: (id: number) => Promise<void>;
  completeTask: (id: number) => Promise<void>;
  reorderTask: (taskId: number, direction: 'up' | 'down') => void;
  autoSortTasks: () => void;
  loadTasks: () => Promise<void>;
}
const AppContext = createContext<AppContextType | undefined>(undefined);
export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);
  
  useAlerts(state.tasks);

  useEffect(() => {
    const initializeApp = async () => {
      try {
        await initDatabase();
        await loadTasks();
      } catch (error) {
        console.error('Failed to initialize app:', error);
        dispatch({ type: 'SET_LOADING', payload: false });
      }
    };
    initializeApp();
  }, []);
  const loadTasks = async () => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      const allTasks = await getAllTasks();
      const tasks = allTasks
        .filter(task => task.status !== 'completed')
        .map(convertTaskDataToTask);
      const completedTasks = allTasks
        .filter(task => task.status === 'completed')
        .map(convertTaskDataToTask);
      dispatch({ 
        type: 'LOAD_TASKS', 
        payload: { tasks, completedTasks } 
      });
    } catch (error) {
      console.error('Failed to load tasks:', error);
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };
  const addTask = async (task: Omit<Task, 'id' | 'createdAt' | 'timeSpent'>) => {
    try {
      dispatch({ type: 'ADD_TASK', payload: task });
      const taskData = convertTaskToTaskData(task);
      await dbCreateTask(taskData);
      await loadTasks();
    } catch (error) {
      console.error('Failed to add task:', error);
      await loadTasks();
    }
  };
  const updateTask = async (id: number, updates: Partial<Task>) => {
    try {
      dispatch({ type: 'UPDATE_TASK', payload: { id, updates } });
      const dbUpdates: Partial<TaskData> = {};
      if (updates.title) dbUpdates.title = updates.title;
      if (updates.description) dbUpdates.description = updates.description;
      if (updates.estimatedHours) dbUpdates.estimated_hours = updates.estimatedHours;
      if (updates.dueDate) dbUpdates.due_date = updates.dueDate.toISOString();
      if (updates.status) dbUpdates.status = updates.status;
      if (updates.timeSpent !== undefined) dbUpdates.time_spent = updates.timeSpent;
      await dbUpdateTask(id, dbUpdates);
    } catch (error) {
      console.error('Failed to update task:', error);
      await loadTasks();
    }
  };
  const deleteTask = async (id: number) => {
    try {
      dispatch({ type: 'DELETE_TASK', payload: id });
      await dbDeleteTask(id);
    } catch (error) {
      console.error('Failed to delete task:', error);
      await loadTasks();
    }
  };
  const completeTask = async (id: number) => {
    try {
      console.log('Completing task with ID:', id);
      await dbUpdateTask(id, { status: 'completed' });
      console.log('Database updated successfully');
      await loadTasks();
      console.log('Tasks reloaded successfully');
    } catch (error) {
      console.error('Failed to complete task:', error);
      await loadTasks();
    }
  };
  const reorderTask = (taskId: number, direction: 'up' | 'down') => {
    dispatch({ type: 'REORDER_TASKS', payload: { taskId, direction } });
  };
  const autoSortTasks = () => {
    dispatch({ type: 'AUTO_SORT_TASKS' });
  };
  const contextValue: AppContextType = {
    state,
    dispatch,
    addTask,
    updateTask,
    deleteTask,
    completeTask,
    reorderTask,
    autoSortTasks,
    loadTasks
  };
  return (
    <AppContext.Provider value={contextValue}>
      {children}
    </AppContext.Provider>
  );
}
export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}


