import { AppProvider, useApp } from './context/AppContext';
import { CalendarHighlightProvider } from './context/CalendarHighlightContext';
import { ControlBar } from './components/ControlBar';
import { Timer } from './components/Timer';
import { TaskList } from './components/TaskList';
import { CompletedTasks } from './components/CompletedTasks';
import { TaskCalendar } from './components/TaskCalendar';
import { useState, useEffect } from 'react';
import './App.css';
function AppContent() {
  const { state } = useApp();
  const [isDarkMode, setIsDarkMode] = useState(false);
  useEffect(() => {
    const savedDarkMode = localStorage.getItem('TaskMaster-dark-mode') === 'true';
    setIsDarkMode(savedDarkMode);
    const observer = new MutationObserver(() => {
      const hasDarkClass = document.documentElement.classList.contains('dark');
      setIsDarkMode(hasDarkClass);
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class']
    });
    return () => observer.disconnect();
  }, []);
  if (state.isLoading) {
    return (
      <div className="h-screen flex items-center justify-center font-mono" 
           style={{ backgroundColor: isDarkMode ? '#1a1a1a' : '#e4e4cc' }}>
        <div className="text-center" style={{ color: isDarkMode ? '#d1d1d1' : '#6c6c4c' }}>
          <div className="text-lg font-bold mb-2">TaskMaster</div>
          <div className="text-sm">Carregando...</div>
        </div>
      </div>
    );
  }
  const renderContent = () => {
    return (
      <div className="flex flex-col h-full">
        <div className="flex-1 space-y-4 overflow-y-auto">
          <TaskList />
          <CompletedTasks />
        </div>
        <div className="flex-shrink-0 pt-4">
          <TaskCalendar />
        </div>
      </div>
    );
  };
  return (
    <>
    <CalendarHighlightProvider>
      <div className="h-screen flex flex-col overflow-hidden font-mono" 
           style={{ backgroundColor: isDarkMode ? '#1a1a1a' : '#e4e4cc' }}>
        <div className="flex-shrink-0 backdrop-blur-sm" 
             style={{ 
               borderBottom: isDarkMode ? '1px solid #4a4a4a' : '1px solid #6c6c4c', 
               backgroundColor: isDarkMode ? '#2a2a2a' : '#e4e4cc' 
              }}>
          <ControlBar />
        </div>
        <div className="flex-shrink-0 p-3 backdrop-blur-sm" 
             style={{ 
               borderBottom: isDarkMode ? '1px solid #4a4a4a' : '1px solid #6c6c4c', 
               backgroundColor: isDarkMode ? '#2a2a2a' : '#e4e4cc' 
              }}>
          <Timer />
        </div>
        <div className="flex-1 overflow-hidden p-3 backdrop-blur-sm" 
             style={{ backgroundColor: isDarkMode ? '#1a1a1a' : '#e4e4cc' }}>
          {renderContent()}
        </div>
      </div>
    </CalendarHighlightProvider>
    </>
  );
}
function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
export default App;

