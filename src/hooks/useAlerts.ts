import { useEffect, useRef } from 'react';
import { Task } from '../types';
import { format, isBefore, addMinutes, setHours, setMinutes, setSeconds, startOfDay } from 'date-fns';

interface AlertSettings {
  workStartHour: number;
  workEndHour: number;
  alertMinutesBefore: number;
}

const defaultSettings: AlertSettings = {
  workStartHour: 9,
  workEndHour: 18,
  alertMinutesBefore: 15
};

export const useAlerts = (tasks: Task[]) => {
  const alertedTasksRef = useRef<Set<number>>(new Set());
  const intervalRef = useRef<NodeJS.Timeout>();

  const calculateWorkHoursPerDay = (totalHours: number, daysUntilDue: number): number => {
    const workHoursPerDay = 9;
    return Math.min(totalHours / Math.max(daysUntilDue, 1), workHoursPerDay);
  };

  const calculateStartTime = (task: Task): Date | null => {
    if (!task.alertEnabled || task.estimatedHours <= 0 || !task.dueDate) {
      return null;
    }

    const now = new Date();
    const dueDate = new Date(task.dueDate);
    
    if (isBefore(dueDate, now)) {
      return null;
    }

    const daysUntilDue = Math.ceil((dueDate.getTime() - startOfDay(now).getTime()) / (1000 * 60 * 60 * 24));
    
    if (daysUntilDue < 1) {
      return null;
    }

    const hoursPerDay = calculateWorkHoursPerDay(task.estimatedHours, daysUntilDue);
    const workEndTime = setSeconds(setMinutes(setHours(now, defaultSettings.workEndHour), 0), 0);
    const latestStartTime = new Date(workEndTime.getTime() - (hoursPerDay * 60 * 60 * 1000));
    
    return latestStartTime;
  };

  const shouldShowAlert = (task: Task): boolean => {
    const startTime = calculateStartTime(task);
    if (!startTime) return false;

    const alertTime = addMinutes(startTime, -defaultSettings.alertMinutesBefore);
    const now = new Date();
    
    return now >= alertTime && now < startTime && !alertedTasksRef.current.has(task.id);
  };

  const playAlertSound = () => {
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
      oscillator.frequency.setValueAtTime(600, audioContext.currentTime + 0.2);
      oscillator.frequency.setValueAtTime(800, audioContext.currentTime + 0.4);
      
      gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.6);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.6);
    } catch (error) {
      console.warn('Could not play alert sound:', error);
    }
  };

  const showAlert = (task: Task) => {
    const startTime = calculateStartTime(task);
    if (!startTime) return;

    const timeFormatted = format(startTime, 'HH:mm');
    const message = `⏰ ALERTA DE PRAZO!\n\nTarefa: ${task.title}\nVocê deve iniciar esta atividade às ${timeFormatted} para cumprir o prazo.\n\nInicie ASAP!`;
    
    playAlertSound();
    
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('Focus App - Alerta de Prazo', {
        body: `Tarefa "${task.title}" deve ser iniciada às ${timeFormatted}`,
        icon: '/tauri.svg',
        tag: `task-alert-${task.id}`
      });
    }
    
    alert(message);
    alertedTasksRef.current.add(task.id);
  };

  const requestNotificationPermission = async () => {
    if ('Notification' in window && Notification.permission === 'default') {
      await Notification.requestPermission();
    }
  };

  const checkAlerts = () => {
    tasks.forEach(task => {
      if (task.status === 'pending' && shouldShowAlert(task)) {
        showAlert(task);
      }
    });
  };

  useEffect(() => {
    requestNotificationPermission();
    
    intervalRef.current = setInterval(checkAlerts, 60000);
    checkAlerts();

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [tasks]);

  useEffect(() => {
    const currentTaskIds = new Set(tasks.map(t => t.id));
    const alertedTasks = alertedTasksRef.current;
    
    for (const taskId of alertedTasks) {
      if (!currentTaskIds.has(taskId)) {
        alertedTasks.delete(taskId);
      }
    }
  }, [tasks]);

  return {
    calculateStartTime,
    shouldShowAlert
  };
};
