import React, { useState, useEffect } from 'react';
import { Square } from 'lucide-react';
import { useTimer } from '../hooks/useTimer';
import { formatTime } from '../utils/timeUtils';
import { TamagotchiPet } from './TamagotchiPet';
import { DigitalTimer } from './DigitalTimer';
export const Timer: React.FC = () => {
  const { elapsedTime, isRunning, getCurrentTask, stopTimer } = useTimer();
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
  const currentTask = getCurrentTask();
  return (
    <div className="bg-green-100 dark:bg-gray-800 text-green-900 dark:text-gray-200 p-4 border border-green-300 dark:border-gray-600 shadow-inner backdrop-blur-sm" 
         style={{ 
           backgroundColor: isDarkMode ? '#2a2a2a' : '#e4e4cc', 
           borderColor: isDarkMode ? '#4a4a4a' : '#6c6c4c', 
           color: isDarkMode ? '#d1d1d1' : '#6c6c4c' 
         }}>
      {}
      <div className="flex items-center justify-between gap-3 mb-3">
        {}
        <div className="flex-shrink-0">
          <TamagotchiPet isWorking={isRunning} workTime={elapsedTime} />
        </div>
        {}
        <div className="flex-1 text-center">
          <DigitalTimer time={formatTime(elapsedTime)} />
        </div>
      </div>
      {}
      {currentTask && (
        <div className="text-xs mb-3 text-center">
          <span className="text-green-700 dark:text-gray-400 uppercase tracking-wider" 
                style={{ color: isDarkMode ? '#a1a1a1' : '#6c6c4c' }}>Foco:</span>
          <div className="font-medium truncate font-mono" 
               style={{ color: isDarkMode ? '#d1d1d1' : '#6c6c4c' }}>{currentTask.title}</div>
        </div>
      )}
      {}
      <div className="text-center">
        {isRunning ? (
          <button
            onClick={stopTimer}
            className="flex items-center gap-1 bg-green-800 dark:bg-gray-300 hover:bg-green-900 dark:hover:bg-gray-200 text-green-100 dark:text-gray-800 px-3 py-1 border border-green-900 dark:border-gray-400 text-xs font-medium transition-colors mx-auto"
            style={{ 
              backgroundColor: isDarkMode ? '#5a5a5a' : '#bcc4a4', 
              borderColor: isDarkMode ? '#4a4a4a' : '#6c6c4c', 
              color: isDarkMode ? '#e4e4e4' : '#e4e4cc' 
            }}
          >
            <Square size={12} />
            PARAR
          </button>
        ) : (
          <div className="text-green-600 dark:text-gray-400 text-xs uppercase tracking-wider" 
               style={{ color: isDarkMode ? '#a1a1a1' : '#6c6c4c' }}>
            Selecione uma tarefa
          </div>
        )}
      </div>
    </div>
  );
};


