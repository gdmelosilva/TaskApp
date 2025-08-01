import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isSameMonth, isToday } from 'date-fns';
import { ptBR } from 'date-fns/locale';
interface ModernCalendarProps {
  value: Date;
  onChange: (date: Date) => void;
  tasksPerDate: { [key: string]: number };
}
export const ModernCalendar: React.FC<ModernCalendarProps> = ({
  value,
  onChange,
  tasksPerDate
}) => {
  const [currentMonth, setCurrentMonth] = useState(value);
  const [isDarkMode, setIsDarkMode] = useState(false);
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
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const firstDayOfWeek = monthStart.getDay(); 
  const startCalendar = new Date(monthStart);
  startCalendar.setDate(startCalendar.getDate() - firstDayOfWeek);
  const lastDayOfWeek = monthEnd.getDay();
  const endCalendar = new Date(monthEnd);
  endCalendar.setDate(endCalendar.getDate() + (6 - lastDayOfWeek));
  const calendarDays = eachDayOfInterval({ start: startCalendar, end: endCalendar });
  const getDayKey = (date: Date) => format(date, 'yyyy-MM-dd');
  const nextMonth = () => {
    const next = new Date(currentMonth);
    next.setMonth(next.getMonth() + 1);
    setCurrentMonth(next);
  };
  const prevMonth = () => {
    const prev = new Date(currentMonth);
    prev.setMonth(prev.getMonth() - 1);
    setCurrentMonth(prev);
  };
  return (
    <div className="p-4 backdrop-blur-sm" 
         style={{ 
           backgroundColor: isDarkMode ? '#2a2a2a' : '#e4e4cc', 
           border: isDarkMode ? '1px solid #4a4a4a' : '1px solid #6c6c4c' 
         }}>
      {}
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={prevMonth}
          className="p-1 transition-colors hover:opacity-70"
          style={{ color: isDarkMode ? '#d1d1d1' : '#6c6c4c' }}
        >
          <ChevronLeft size={16} />
        </button>
        <h3 className="text-sm font-medium uppercase tracking-wider" 
            style={{ color: isDarkMode ? '#d1d1d1' : '#6c6c4c' }}>
          {format(currentMonth, 'MMMM yyyy', { locale: ptBR })}
        </h3>
        <button
          onClick={nextMonth}
          className="p-1 transition-colors hover:opacity-70"
          style={{ color: isDarkMode ? '#d1d1d1' : '#6c6c4c' }}
        >
          <ChevronRight size={16} />
        </button>
      </div>
      {}
      <div className="grid grid-cols-7 gap-1 mb-2">
        {['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map((day, index) => (
          <div key={index} className="text-center text-xs font-medium p-2" 
               style={{ color: isDarkMode ? '#d1d1d1' : '#6c6c4c' }}>
            {day}
          </div>
        ))}
      </div>
      {}
      <div className="grid grid-cols-7 gap-1">
        {calendarDays.map((day) => {
          const dayKey = getDayKey(day);
          const taskCount = tasksPerDate[dayKey] || 0;
          const isCurrentMonth = isSameMonth(day, currentMonth);
          const isSelected = isSameDay(day, value);
          const isDayToday = isToday(day);
          return (
            <button
              key={dayKey}
              onClick={() => onChange(day)}
              className="relative h-8 w-8 text-xs font-medium transition-all duration-200"
              style={{
                backgroundColor: isSelected 
                  ? (isDarkMode ? '#9ca3af' : '#6c6c4c') 
                  : isDayToday 
                    ? (isDarkMode ? '#5a5a5a' : '#bcc4a4') 
                    : 'transparent',
                color: isSelected 
                  ? (isDarkMode ? '#1a1a1a' : '#e4e4cc') 
                  : isCurrentMonth 
                    ? (isDarkMode ? '#d1d1d1' : '#6c6c4c') 
                    : (isDarkMode ? '#6a6a6a' : '#bcc4a4'),
                border: isDarkMode ? '1px solid #4a4a4a' : '1px solid #6c6c4c'
              }}
            >
              {format(day, 'd')}
              {taskCount > 0 && (
                <div 
                  className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full text-[6px] flex items-center justify-center"
                  style={{
                    backgroundColor: isDarkMode 
                      ? (taskCount >= 3 ? '#5a5a5a' : taskCount >= 2 ? '#9ca3af' : '#5a5a5a')
                      : (taskCount >= 3 ? '#bcc4a4' : taskCount >= 2 ? '#6c6c4c' : '#bcc4a4')
                  }}
                >
                  {taskCount > 9 ? '9+' : taskCount}
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

