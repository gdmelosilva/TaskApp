import React, { useState, useEffect } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useCalendarHighlightContext } from '../context/CalendarHighlightContext';
import { getTasksForDate, addPriorityToTasks } from '../utils/timeUtils';
import { format } from 'date-fns';
import { ModernCalendar } from './ModernCalendar';
export const TaskCalendar: React.FC = () => {
  const { state } = useApp();
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isCalendarVisible, setIsCalendarVisible] = useState(true);
  const { addHighlight, activeHighlights } = useCalendarHighlightContext();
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
  const tasksWithPriority = addPriorityToTasks(state.tasks);
  const selectedTasks = getTasksForDate(tasksWithPriority, selectedDate);
  const tasksPerDate: { [key: string]: number } = {};
  const highlightedDates: { [key: string]: 'primary' | 'secondary' } = {};
  tasksWithPriority.forEach(task => {
    const dateKey = format(task.dueDate, 'yyyy-MM-dd');
    tasksPerDate[dateKey] = (tasksPerDate[dateKey] || 0) + 1;
  });
  activeHighlights.forEach(highlight => {
    highlightedDates[highlight.date] = highlight.color;
  });
  const handleDateChange = (date: Date) => {
    setSelectedDate(date);
    const tasksForDate = getTasksForDate(tasksWithPriority, date);
    if (tasksForDate.length > 0) {
      addHighlight(date);
    }
  };
  return (
    <div className="space-y-3 mt-auto">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold" 
            style={{ color: isDarkMode ? '#d1d1d1' : '#6c6c4c' }}>Calendário</h3>
        <button
          onClick={() => setIsCalendarVisible(!isCalendarVisible)}
          className="flex items-center justify-center p-1 transition-colors hover:opacity-70"
          style={{ color: isDarkMode ? '#d1d1d1' : '#6c6c4c' }}
          title={isCalendarVisible ? 'Ocultar calendário' : 'Mostrar calendário'}
        >
          {isCalendarVisible ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
      </div>
      {isCalendarVisible && (
        <>
          <ModernCalendar
            value={selectedDate}
            onChange={handleDateChange}
            tasksPerDate={tasksPerDate}
          />
          {isCalendarVisible && (
            <div className="space-y-2">
              <h4 className="text-xs font-medium uppercase tracking-wider" 
                  style={{ color: isDarkMode ? '#d1d1d1' : '#6c6c4c' }}>
                {format(selectedDate, 'dd/MM/yyyy')} · {selectedTasks.length} tarefa{selectedTasks.length > 1 ? 's' : ''}
              </h4>
              <div className="space-y-1">
                {selectedTasks.slice(0, 3).map(task => {
                  const taskWithPriority = tasksWithPriority.find(t => t.id === task.id);
                  return (
                    <div 
                      key={task.id} 
                      className="text-xs p-2 backdrop-blur-sm"
                      style={{ 
                        backgroundColor: isDarkMode ? '#2a2a2a' : '#e4e4cc',
                        border: isDarkMode ? '1px solid #4a4a4a' : '1px solid #6c6c4c',
                        borderLeft: isDarkMode ? '2px solid #5a5a5a' : '2px solid #bcc4a4'
                      }}
                    >
                      <div className="font-medium truncate" 
                           style={{ color: isDarkMode ? '#d1d1d1' : '#6c6c4c' }}>{task.title}</div>
                      <div className="flex items-center gap-2" 
                           style={{ color: isDarkMode ? '#d1d1d1' : '#6c6c4c' }}>
                        <span 
                          className="px-1 text-xs"
                          style={{ 
                            backgroundColor: isDarkMode ? '#5a5a5a' : '#bcc4a4',
                            color: isDarkMode ? '#e4e4e4' : '#e4e4cc'
                          }}
                        >
                          {taskWithPriority?.priority === 'urgent' ? 'URG' :
                           taskWithPriority?.priority === 'high' ? 'ALT' :
                           taskWithPriority?.priority === 'medium' ? 'MED' : 'BAI'}
                        </span>
                        <span>{taskWithPriority?.dailyHoursNeeded.toFixed(1)}h/d</span>
                      </div>
                    </div>
                  );
                })}
                {selectedTasks.length > 3 && (
                  <div className="text-xs text-center py-1" 
                       style={{ color: isDarkMode ? '#9ca3af' : '#bcc4a4' }}>
                    +{selectedTasks.length - 3} mais
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};


