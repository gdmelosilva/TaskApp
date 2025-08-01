import React, { useState, useEffect } from 'react';
import { Plus, ArrowUpDown } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useCalendarHighlightContext } from '../context/CalendarHighlightContext';
import { TaskItem } from './TaskItem';
import { TaskForm } from './TaskForm';
import { addPriorityToTasks } from '../utils/timeUtils';
import { isSameDay } from 'date-fns';
export const TaskList: React.FC = () => {
  const { state, reorderTask, autoSortTasks } = useApp();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [filter, setFilter] = useState<'all' | 'pending' | 'in_progress'>('all');
  const [isDarkMode, setIsDarkMode] = useState(false);
  const { activeHighlights } = useCalendarHighlightContext();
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
  if (!state.tasks) {
    return (
      <div className="text-center py-4" 
           style={{ color: isDarkMode ? '#d1d1d1' : '#6c6c4c' }}>
        Carregando tarefas...
      </div>
    );
  }
  const tasksWithPriority = addPriorityToTasks(state.tasks);
  const sortedTasks = tasksWithPriority;
  const filteredTasks = sortedTasks.filter(task => {
    if (filter === 'all') return true;
    return task.status === filter;
  });
  const getTaskHighlight = (task: any) => {
    for (const highlight of activeHighlights) {
      const highlightDate = new Date(highlight.date + 'T00:00:00');
      if (isSameDay(task.dueDate, highlightDate)) {
        return highlight.color;
      }
    }
    return null;
  };
  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-2">
        <div className="flex justify-between items-center">
          <h2 className="text-sm font-semibold" 
              style={{ color: isDarkMode ? '#d1d1d1' : '#6c6c4c' }}>Tarefas</h2>
          <div className="flex gap-2">
            <button
              onClick={autoSortTasks}
              className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium transition-colors hover:opacity-80"
              style={{ 
                backgroundColor: isDarkMode ? '#4a4a4a' : '#a1a8a1', 
                color: isDarkMode ? '#d1d1d1' : '#6c6c4c',
                border: isDarkMode ? '1px solid #6a6a6a' : '1px solid #8a8a8a'
              }}
              title="Reordenar por prioridade automática"
            >
              <ArrowUpDown size={12} />
              AUTO
            </button>
            <button
              onClick={() => setIsFormOpen(true)}
              className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium transition-colors"
              style={{ 
                backgroundColor: isDarkMode ? '#5a5a5a' : '#bcc4a4', 
                color: isDarkMode ? '#d1d1d1' : '#6c6c4c',
                border: isDarkMode ? '1px solid #4a4a4a' : '1px solid #6c6c4c'
              }}
            >
              <Plus size={12} />
              NOVA
            </button>
          </div>
        </div>
      </div>
      {}
      <div className="flex gap-1 flex-wrap">
        <button
          onClick={() => setFilter('all')}
          className="px-2 py-1 text-xs font-medium transition-colors hover:opacity-70"
          style={{
            backgroundColor: filter === 'all' 
              ? (isDarkMode ? '#5a5a5a' : '#bcc4a4') 
              : (isDarkMode ? '#2a2a2a' : '#e4e4cc'),
            color: isDarkMode ? '#d1d1d1' : '#6c6c4c',
            border: isDarkMode ? '1px solid #4a4a4a' : '1px solid #6c6c4c'
          }}
        >
          TODAS ({sortedTasks.length})
        </button>
        <button
          onClick={() => setFilter('pending')}
          className="px-2 py-1 text-xs font-medium transition-colors hover:opacity-70"
          style={{
            backgroundColor: filter === 'pending' 
              ? (isDarkMode ? '#5a5a5a' : '#bcc4a4') 
              : (isDarkMode ? '#2a2a2a' : '#e4e4cc'),
            color: isDarkMode ? '#d1d1d1' : '#6c6c4c',
            border: isDarkMode ? '1px solid #4a4a4a' : '1px solid #6c6c4c'
          }}
        >
          PENDENTES ({sortedTasks.filter(t => t.status === 'pending').length})
        </button>
        <button
          onClick={() => setFilter('in_progress')}
          className="px-2 py-1 text-xs font-medium transition-colors hover:opacity-70"
          style={{
            backgroundColor: filter === 'in_progress' 
              ? (isDarkMode ? '#5a5a5a' : '#bcc4a4') 
              : (isDarkMode ? '#2a2a2a' : '#e4e4cc'),
            color: isDarkMode ? '#d1d1d1' : '#6c6c4c',
            border: isDarkMode ? '1px solid #4a4a4a' : '1px solid #6c6c4c'
          }}
        >
          ATIVAS ({sortedTasks.filter(t => t.status === 'in_progress').length})
        </button>
      </div>
      {}
      <div className="space-y-3">
        {filteredTasks.length === 0 ? (
          <div className="text-center py-8">
            <div className="text-lg mb-2" 
                 style={{ color: isDarkMode ? '#d1d1d1' : '#6c6c4c' }}>
              {filter === 'all' ? 'Nenhuma tarefa encontrada' : `Nenhuma tarefa ${filter === 'pending' ? 'pendente' : 'em andamento'}`}
            </div>
            <p style={{ color: isDarkMode ? '#9ca3af' : '#bcc4a4' }}>
              {filter === 'all' && 'Clique em "Nova Tarefa" para começar!'}
            </p>
          </div>
        ) : (
          filteredTasks.map((task, index) => {
            const highlightColor = getTaskHighlight(task);
            return (
              <div
                key={task.id}
                className={`transition-all duration-300 ${
                  highlightColor === 'primary'
                    ? 'ring-2 ring-purple-400 dark:ring-purple-500 bg-purple-50 dark:bg-purple-900/20'
                    : highlightColor === 'secondary'
                      ? 'ring-2 ring-orange-400 dark:ring-orange-500 bg-orange-50 dark:bg-orange-900/20'
                      : ''
                }`}
              >
                <TaskItem 
                  task={task} 
                  isFirst={index === 0}
                  isLast={index === filteredTasks.length - 1}
                  onMoveUp={() => reorderTask(task.id, 'up')}
                  onMoveDown={() => reorderTask(task.id, 'down')}
                />
              </div>
            );
          })
        )}
      </div>
      <TaskForm isOpen={isFormOpen} onClose={() => setIsFormOpen(false)} />
    </div>
  );
};

