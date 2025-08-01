import React, { useState, useEffect } from 'react';
import { Pin, PinOff, Moon, Sun } from 'lucide-react';
import { invoke } from '@tauri-apps/api/core';
export const ControlBar: React.FC = () => {
  const [isAlwaysOnTop, setIsAlwaysOnTop] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  useEffect(() => {
    const savedDarkMode = localStorage.getItem('TaskMaster-dark-mode') === 'true';
    const savedAlwaysOnTop = localStorage.getItem('TaskMaster-always-on-top') === 'true';
    setIsDarkMode(savedDarkMode);
    setIsAlwaysOnTop(savedAlwaysOnTop);
    if (savedDarkMode) {
      document.documentElement.classList.add('dark');
    }
    if (savedAlwaysOnTop) {
      toggleAlwaysOnTop(true);
    }
  }, []);
  const toggleAlwaysOnTop = async (forceValue?: boolean) => {
    const newValue = forceValue !== undefined ? forceValue : !isAlwaysOnTop;
    try {
      await invoke('set_always_on_top', { alwaysOnTop: newValue });
      setIsAlwaysOnTop(newValue);
      localStorage.setItem('TaskMaster-always-on-top', newValue.toString());
    } catch (error) {
      console.error('Erro ao alterar always on top:', error);
    }
  };
  const toggleDarkMode = () => {
    const newValue = !isDarkMode;
    setIsDarkMode(newValue);
    if (newValue) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('TaskMaster-dark-mode', newValue.toString());
  };
  return (
    <div className="flex items-center gap-2 px-3 py-2 backdrop-blur-sm" 
         style={{ 
           backgroundColor: isDarkMode ? '#2a2a2a' : '#e4e4cc', 
           borderBottom: isDarkMode ? '1px solid #4a4a4a' : '1px solid #6c6c4c' 
         }}>
      <div className="flex-1">
        <h1 className="text-sm font-semibold" 
            style={{ color: isDarkMode ? '#d1d1d1' : '#6c6c4c' }}>TaskMaster</h1>
      </div>
      <div className="flex items-center gap-1">
        <button
          onClick={toggleDarkMode}
          className="p-1.5 transition-colors backdrop-blur-sm hover:opacity-70"
          title={isDarkMode ? 'Modo Claro' : 'Modo Escuro'}
          style={{ color: isDarkMode ? '#d1d1d1' : '#6c6c4c' }}
        >
          {isDarkMode ? (
            <Sun size={16} />
          ) : (
            <Moon size={16} />
          )}
        </button>
        <button
          onClick={() => toggleAlwaysOnTop()}
          className={`p-1.5 transition-colors backdrop-blur-sm ${
            isAlwaysOnTop ? 'opacity-100' : 'hover:opacity-70'
          }`}
          style={{ 
            backgroundColor: isAlwaysOnTop ? (isDarkMode ? '#5a5a5a' : '#bcc4a4') : 'transparent',
            color: isDarkMode ? '#d1d1d1' : '#6c6c4c'
          }}
          title={isAlwaysOnTop ? 'Desabilitar Always On Top' : 'Habilitar Always On Top'}
        >
          {isAlwaysOnTop ? <Pin size={16} /> : <PinOff size={16} />}
        </button>
      </div>
    </div>
  );
};


