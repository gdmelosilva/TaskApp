import Database from "@tauri-apps/plugin-sql";
import { LocalStorageService } from "./localStorage";
let db: Database | null = null;
let useLocalStorage = false;
export interface TaskData {
  id?: number;
  title: string;
  description: string;
  estimated_hours: number;
  due_date: string;
  status: 'pending' | 'in_progress' | 'completed';
  time_spent?: number;
  created_at?: string;
  updated_at?: string;
  alert_enabled?: boolean;
}
export interface TimeLogData {
  id?: number;
  task_id: number;
  start_time: string;
  end_time?: string;
  duration: number;
  created_at?: string;
}
export async function initDatabase(): Promise<void> {
  try {
    db = await Database.load("sqlite:focus_app.db");
    await db.execute(`
      CREATE TABLE IF NOT EXISTS tasks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        description TEXT,
        estimated_hours REAL NOT NULL,
        due_date TEXT,
        status TEXT NOT NULL DEFAULT 'pending',
        time_spent REAL DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);
    await db.execute(`
      CREATE TABLE IF NOT EXISTS time_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        task_id INTEGER NOT NULL,
        start_time DATETIME NOT NULL,
        end_time DATETIME,
        duration REAL NOT NULL DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (task_id) REFERENCES tasks (id) ON DELETE CASCADE
      )
    `);
    await db.execute(`
      CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status)
    `);
    await db.execute(`
      CREATE INDEX IF NOT EXISTS idx_tasks_due_date ON tasks(due_date)
    `);
    await db.execute(`
      CREATE INDEX IF NOT EXISTS idx_time_logs_task_id ON time_logs(task_id)
    `);
    try {
      await db.execute(`
        ALTER TABLE tasks ADD COLUMN time_spent REAL DEFAULT 0
      `);
    } catch (error) {
      console.log('time_spent column might already exist or migration failed:', error);
    }
    
    try {
      await db.execute(`
        ALTER TABLE tasks ADD COLUMN alert_enabled BOOLEAN DEFAULT 0
      `);
    } catch (error) {
      console.log('alert_enabled column might already exist or migration failed:', error);
    }
    useLocalStorage = false;
  } catch (error) {
    console.error('Database initialization failed:', error);
    useLocalStorage = true;
  }
}
export async function createTask(task: Omit<TaskData, 'id' | 'created_at' | 'updated_at'>): Promise<number> {
  if (useLocalStorage) {
    return await LocalStorageService.createTask(task);
  }
  if (!db) throw new Error('Database not initialized');
  const result = await db.execute(
    `INSERT INTO tasks (title, description, estimated_hours, due_date, status, time_spent, alert_enabled) 
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [task.title, task.description, task.estimated_hours, task.due_date, task.status, task.time_spent || 0, task.alert_enabled ? 1 : 0]
  );
  return result.lastInsertId as number;
}
export async function getAllTasks(): Promise<TaskData[]> {
  if (useLocalStorage) {
    return await LocalStorageService.getAllTasks();
  }
  if (!db) throw new Error('Database not initialized');
  const result = await db.select<TaskData[]>(
    `SELECT * FROM tasks ORDER BY created_at DESC`
  );
  return result;
}
export async function getTasksByStatus(status: string): Promise<TaskData[]> {
  if (!db) throw new Error('Database not initialized');
  const result = await db.select<TaskData[]>(
    `SELECT * FROM tasks WHERE status = ? ORDER BY created_at DESC`,
    [status]
  );
  return result;
}
export async function updateTask(id: number, updates: Partial<TaskData>): Promise<void> {
  if (useLocalStorage) {
    return await LocalStorageService.updateTask(id, updates);
  }
  if (!db) throw new Error('Database not initialized');
  const setClause = Object.keys(updates)
    .filter(key => key !== 'id')
    .map(key => `${key} = ?`)
    .join(', ');
  if (!setClause) return;
  const values = Object.entries(updates)
    .filter(([key]) => key !== 'id')
    .map(([, value]) => value);
  const query = `UPDATE tasks SET ${setClause}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`;
  const params = [...values, id];
  await db.execute(query, params);
}
export async function deleteTask(id: number): Promise<void> {
  if (useLocalStorage) {
    return await LocalStorageService.deleteTask(id);
  }
  if (!db) throw new Error('Database not initialized');
  await db.execute(`DELETE FROM tasks WHERE id = ?`, [id]);
}
export async function createTimeLog(timeLog: Omit<TimeLogData, 'id' | 'created_at'>): Promise<number> {
  if (!db) throw new Error('Database not initialized');
  const result = await db.execute(
    `INSERT INTO time_logs (task_id, start_time, end_time, duration) 
     VALUES (?, ?, ?, ?)`,
    [timeLog.task_id, timeLog.start_time, timeLog.end_time, timeLog.duration]
  );
  return result.lastInsertId as number;
}
export async function getTimeLogsByTask(taskId: number): Promise<TimeLogData[]> {
  if (!db) throw new Error('Database not initialized');
  const result = await db.select<TimeLogData[]>(
    `SELECT * FROM time_logs WHERE task_id = ? ORDER BY start_time DESC`,
    [taskId]
  );
  return result;
}
export async function updateTimeLog(id: number, updates: Partial<TimeLogData>): Promise<void> {
  if (!db) throw new Error('Database not initialized');
  const setClause = Object.keys(updates)
    .filter(key => key !== 'id')
    .map(key => `${key} = ?`)
    .join(', ');
  if (!setClause) return;
  const values = Object.entries(updates)
    .filter(([key]) => key !== 'id')
    .map(([, value]) => value);
  await db.execute(
    `UPDATE time_logs SET ${setClause} WHERE id = ?`,
    [...values, id]
  );
}
export async function getTaskStats(): Promise<{
  total: number;
  pending: number;
  in_progress: number;
  completed: number;
}> {
  if (!db) throw new Error('Database not initialized');
  const result = await db.select<Array<{ status: string; count: number }>>(
    `SELECT status, COUNT(*) as count FROM tasks GROUP BY status`
  );
  const stats = {
    total: 0,
    pending: 0,
    in_progress: 0,
    completed: 0
  };
  result.forEach(row => {
    stats.total += row.count;
    stats[row.status as keyof typeof stats] = row.count;
  });
  return stats;
}
export async function getTotalTimeSpent(taskId?: number): Promise<number> {
  if (!db) throw new Error('Database not initialized');
  let query = `SELECT SUM(duration) as total FROM time_logs`;
  const params: any[] = [];
  if (taskId) {
    query += ` WHERE task_id = ?`;
    params.push(taskId);
  }
  const result = await db.select<Array<{ total: number | null }>>(query, params);
  return result[0]?.total || 0;
}


