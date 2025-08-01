import { useEffect } from 'react';
import { useApp } from '../context/AppContext';
export const useTimer = () => {
  const { state, dispatch, updateTask } = useApp();
  const { timer } = state;
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (timer.isRunning && timer.startTime) {
      interval = setInterval(() => {
        const now = new Date();
        const elapsed = Math.floor((now.getTime() - timer.startTime!.getTime()) / 1000);
        dispatch({ type: 'UPDATE_TIMER', payload: elapsed });
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [timer.isRunning, timer.startTime, dispatch]);
  const startTimer = (taskId: string) => {
    if (timer.isRunning) {
      dispatch({ type: 'STOP_TIMER' });
    }
    dispatch({ type: 'START_TIMER', payload: parseInt(taskId, 10) });
  };
  const stopTimer = async () => {
    if (timer.isRunning && timer.currentTaskId) {
      const totalTimeSpent = timer.accumulatedTime + timer.elapsedTime;
      dispatch({ type: 'STOP_TIMER' });
      try {
        await updateTask(timer.currentTaskId, { timeSpent: totalTimeSpent });
      } catch (error) {
        console.error('Failed to update task time in database:', error);
        dispatch({ 
          type: 'UPDATE_TASK_TIME', 
          payload: { taskId: timer.currentTaskId, timeSpent: totalTimeSpent } 
        });
      }
    } else {
      dispatch({ type: 'STOP_TIMER' });
    }
  };
  const getCurrentTask = () => {
    return timer.currentTaskId 
      ? state.tasks.find(task => task.id === timer.currentTaskId)
      : null;
  };
  return {
    timer,
    startTimer,
    stopTimer,
    getCurrentTask,
    isRunning: timer.isRunning,
    elapsedTime: timer.accumulatedTime + timer.elapsedTime, 
    currentTaskId: timer.currentTaskId
  };
};

