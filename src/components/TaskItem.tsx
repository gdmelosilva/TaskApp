import React, { useState, useEffect } from 'react';
import { Play, Trash2, CheckCircle, Clock, Calendar, X, ChevronUp, ChevronDown } from 'lucide-react';
import { TaskWithPriority } from '../types';
import { useApp } from '../context/AppContext';
import { useTimer } from '../hooks/useTimer';
import { formatTime, secondsToHours } from '../utils/timeUtils';
import { format } from 'date-fns';
interface TaskItemProps {
  task: TaskWithPriority;
  isFirst?: boolean;
  isLast?: boolean;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
}
export const TaskItem: React.FC<TaskItemProps> = ({ 
  task, 
  isFirst = false, 
  isLast = false, 
  onMoveUp, 
  onMoveDown 
}) => {
  const { completeTask, deleteTask } = useApp();
  const { startTimer, currentTaskId, isRunning } = useTimer();
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  useEffect(() => {
    const updateDarkMode = () => {
      setIsDarkMode(document.documentElement.classList.contains('dark'));
    };
    updateDarkMode();
    const observer = new MutationObserver(updateDarkMode);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class']
    });
    return () => observer.disconnect();
  }, []);
  const handleStart = () => {
    startTimer(task.id.toString());
  };
  const handleComplete = async () => {
    if (currentTaskId === task.id) {
    }
    try {
      await completeTask(task.id);
    } catch (error) {
      console.error('Erro ao completar tarefa:', error);
    }
  };
  const handleDeleteClick = () => {
    setShowDeleteConfirm(true);
  };
  const handleConfirmDelete = async () => {
    try {
      await deleteTask(task.id);
      setShowDeleteConfirm(false);
    } catch (error) {
      console.error('Erro ao excluir tarefa:', error);
    }
  };
  const handleCancelDelete = () => {
    setShowDeleteConfirm(false);
  };
  const getPriorityColor = (priority: string) => {
    if (isDarkMode) {
      switch (priority) {
        case 'urgent': return 'border-l-gray-300 bg-gray-800/50';
        case 'high': return 'border-l-gray-400 bg-gray-800/30';
        case 'medium': return 'border-l-gray-500 bg-gray-700/50';
        case 'low': return 'border-l-gray-600 bg-gray-700/30';
        default: return 'border-l-gray-500 bg-gray-800';
      }
    } else {
      switch (priority) {
        case 'urgent': return 'border-l-green-700 bg-green-100/50';
        case 'high': return 'border-l-green-600 bg-green-100/30';
        case 'medium': return 'border-l-green-500 bg-green-50/50';
        case 'low': return 'border-l-green-400 bg-green-50/30';
        default: return 'border-l-green-500 bg-green-50';
      }
    }
  };
  const getPriorityText = (priority: string) => {
    switch (priority) {
      case 'urgent': return '!!!';
      case 'high': return '!!';
      case 'medium': return '!';
      case 'low': return '';
      default: return '';
    }
  };
  const isCurrentlyRunning = currentTaskId === task.id && isRunning;
  const progress = (secondsToHours(task.timeSpent) / task.estimatedHours) * 100;
  const getBorderColor = (priority: string) => {
    if (isDarkMode) {
      switch (priority) {
        case 'urgent': return '#9ca3af';
        case 'high': return '#6b7280';
        case 'medium': return '#4b5563';
        case 'low': return '#374151';
        default: return '#4b5563';
      }
    } else {
      switch (priority) {
        case 'urgent': return '#bcc4a4';
        case 'high': return '#bcc4a4';
        case 'medium': return '#6c6c4c';
        case 'low': return '#bcc4a4';
        default: return '#6c6c4c';
      }
    }
  };
  return (
    <div 
      className={`border-l-4 p-3 backdrop-blur-sm ${getPriorityColor(task.priority)} ${isCurrentlyRunning ? 'ring-1' : ''}`}
      style={{ 
        backgroundColor: isDarkMode ? '#2a2a2a' : '#e4e4cc',
        border: isDarkMode ? '1px solid #4a4a4a' : '1px solid #6c6c4c',
        borderLeftColor: getBorderColor(task.priority),
        borderLeftWidth: '4px'
      }}
    >
      <div className="flex justify-between items-start mb-2">
        <div className="flex-1 min-w-0">
          <h3 className="font-medium text-sm mb-1 truncate" 
              style={{ color: isDarkMode ? '#d1d1d1' : '#6c6c4c' }}>{task.title}</h3>
          {task.description && (
            <p className="text-xs mb-1 line-clamp-2" 
               style={{ color: isDarkMode ? '#9ca3af' : '#bcc4a4' }}>{task.description}</p>
          )}
        </div>
        <div className="flex items-center gap-1">
          <span className="px-1 text-xs font-bold" 
                style={{ color: isDarkMode ? '#d1d1d1' : '#6c6c4c' }}>
            {getPriorityText(task.priority)}
          </span>
          {}
          <div className="flex flex-col gap-0">
            {onMoveUp && !isFirst && (
              <button
                onClick={onMoveUp}
                className="p-0.5 transition-colors hover:opacity-70"
                style={{ color: isDarkMode ? '#d1d1d1' : '#6c6c4c' }}
                title="Mover para cima"
              >
                <ChevronUp size={12} />
              </button>
            )}
            {onMoveDown && !isLast && (
              <button
                onClick={onMoveDown}
                className="p-0.5 transition-colors hover:opacity-70"
                style={{ color: isDarkMode ? '#d1d1d1' : '#6c6c4c' }}
                title="Mover para baixo"
              >
                <ChevronDown size={12} />
              </button>
            )}
          </div>
        </div>
      </div>
      <div className="flex items-center gap-3 text-xs mb-2" 
           style={{ color: isDarkMode ? '#d1d1d1' : '#6c6c4c' }}>
        <div className="flex items-center gap-1">
          <Calendar size={10} />
          <span>{format(new Date(task.dueDate), 'dd/MM')}</span>
        </div>
        <div className="flex items-center gap-1">
          <Clock size={12} />
          <span>{formatTime(task.timeSpent)} / {task.estimatedHours}h</span>
        </div>
        <div className="text-xs">
          <span className="font-medium">{task.dailyHoursNeeded.toFixed(1)}h/d</span>
        </div>
      </div>
      {}
      <div className="w-full h-1 mb-2" 
           style={{ backgroundColor: isDarkMode ? '#4a4a4a' : '#bcc4a4' }}>
        <div 
          className="h-1 transition-all duration-300"
          style={{ 
            width: `${Math.min(progress, 100)}%`,
            backgroundColor: isDarkMode ? '#9ca3af' : '#6c6c4c'
          }}
        />
      </div>
      <div className="flex justify-between items-center text-xs">
        <div className="flex gap-1">
          <button
            onClick={handleStart}
            disabled={isCurrentlyRunning}
            className="flex items-center gap-1 px-2 py-1 transition-colors"
            style={{
              backgroundColor: isCurrentlyRunning 
                ? (isDarkMode ? '#5a5a5a' : '#bcc4a4') 
                : (isDarkMode ? '#4a4a4a' : '#6c6c4c'),
              color: isCurrentlyRunning 
                ? (isDarkMode ? '#d1d1d1' : '#6c6c4c') 
                : (isDarkMode ? '#e4e4e4' : '#e4e4cc'),
              border: isDarkMode ? '1px solid #4a4a4a' : '1px solid #6c6c4c',
              cursor: isCurrentlyRunning ? 'not-allowed' : 'pointer'
            }}
          >
            <Play size={10} />
            {isCurrentlyRunning ? 'EXEC' : 'INICIAR'}
          </button>
          {!isCurrentlyRunning && (
            <button
              onClick={handleComplete}
              className="flex items-center gap-1 px-2 py-1 transition-colors"
              style={{
                backgroundColor: isDarkMode ? '#5a5a5a' : '#bcc4a4',
                color: isDarkMode ? '#d1d1d1' : '#6c6c4c',
                border: isDarkMode ? '1px solid #4a4a4a' : '1px solid #6c6c4c'
              }}
            >
              <CheckCircle size={10} />
              CONCLUIR
            </button>
          )}
        </div>
        {!isCurrentlyRunning && (
          <button
            onClick={handleDeleteClick}
            className="flex items-center gap-1 px-2 py-1 transition-colors"
            style={{
              backgroundColor: isDarkMode ? '#5a5a5a' : '#bcc4a4',
              color: isDarkMode ? '#d1d1d1' : '#6c6c4c',
              border: isDarkMode ? '1px solid #4a4a4a' : '1px solid #6c6c4c'
            }}
          >
            <Trash2 size={10} />
            EXCLUIR
          </button>
        )}
      </div>
      {task.status === 'in_progress' && (
        <div className="mt-1 text-xs text-green-700 dark:text-gray-400 font-medium uppercase tracking-wider"
             style={{ color: isDarkMode ? '#a1a1a1' : '#6c6c4c' }}>
          → Executando
        </div>
      )}
      {}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 backdrop-blur-sm">
          <div className="p-6 w-full max-w-sm mx-4 backdrop-blur-sm" 
               style={{ 
                 backgroundColor: isDarkMode ? '#2a2a2a' : '#e4e4cc', 
                 border: isDarkMode ? '2px solid #4a4a4a' : '2px solid #6c6c4c' 
               }}>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold uppercase tracking-wider" style={{ color: '#6c6c4c' }}>
                Confirmar Exclusão
              </h3>
              <button
                onClick={handleCancelDelete}
                className="transition-colors hover:opacity-70"
                style={{ color: '#6c6c4c' }}
              >
                <X size={20} />
              </button>
            </div>
            <p className="text-sm mb-6" style={{ color: isDarkMode ? '#d1d1d1' : '#6c6c4c' }}>
              Tem certeza que deseja excluir a tarefa "<strong>{task.title}</strong>"?
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={handleCancelDelete}
                className="px-4 py-2 text-sm font-medium uppercase tracking-wider transition-colors"
                style={{
                  backgroundColor: isDarkMode ? '#4a4a4a' : '#bcc4a4',
                  color: isDarkMode ? '#d1d1d1' : '#6c6c4c',
                  border: isDarkMode ? '1px solid #6a6a6a' : '1px solid #6c6c4c'
                }}
              >
                Cancelar
              </button>
              <button
                onClick={handleConfirmDelete}
                className="px-4 py-2 text-sm font-medium uppercase tracking-wider transition-colors hover:opacity-80"
                style={{
                  backgroundColor: isDarkMode ? '#7f1d1d' : '#dc2626',
                  color: '#ffffff',
                  border: isDarkMode ? '1px solid #991b1b' : '1px solid #b91c1c'
                }}
              >
                Excluir
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

