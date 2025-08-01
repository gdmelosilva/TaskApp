import React, { useState, useEffect } from 'react';
import { CheckCircle, Clock, Calendar, Download } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatTime } from '../utils/timeUtils';
import { format } from 'date-fns';
export const CompletedTasks: React.FC = () => {
  const { state } = useApp();
  const [isDarkMode, setIsDarkMode] = useState(false);
  const { completedTasks } = state;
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
  const exportToCSV = () => {
    if (completedTasks.length === 0) {
      alert('Nenhuma tarefa concluída para exportar.');
      return;
    }
    const csvHeaders = [
      'Título',
      'Descrição',
      'Horas Estimadas',
      'Tempo Gasto',
      'Data de Vencimento',
      'Data de Conclusão',
      'Eficiência (%)'
    ];
    const csvRows = completedTasks.map(task => {
      const efficiency = (task.timeSpent / (task.estimatedHours * 3600)) * 100;
      const timeSpentHours = (task.timeSpent / 3600).toFixed(2);
      return [
        `"${task.title.replace(/"/g, '""')}"`, 
        `"${task.description.replace(/"/g, '""')}"`,
        task.estimatedHours,
        timeSpentHours,
        format(new Date(task.dueDate), 'dd/MM/yyyy'),
        format(new Date(task.createdAt), 'dd/MM/yyyy'),
        Math.round(efficiency)
      ].join(',');
    });
    const csvContent = [csvHeaders.join(','), ...csvRows].join('\n');
    const BOM = '\uFEFF';
    const csvContentWithBOM = BOM + csvContent;
    const blob = new Blob([csvContentWithBOM], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    const fileName = `tarefas_concluidas_${format(new Date(), 'yyyy-MM-dd')}.csv`;
    link.setAttribute('href', url);
    link.setAttribute('download', fileName);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  if (!completedTasks) {
    return (
      <div className="text-green-700 dark:text-gray-300 text-center py-4"
           style={{ color: isDarkMode ? '#d1d1d1' : '#6c6c4c' }}>
        Carregando tarefas concluídas...
      </div>
    );
  }
  if (completedTasks.length === 0) {
    return (
      <div className="space-y-3 pt-3" 
           style={{ borderTop: isDarkMode ? '1px solid #4a4a4a' : '1px solid #6c6c4c' }}>
        <div className="flex justify-between items-center">
          <h3 className="text-sm font-semibold" 
              style={{ color: isDarkMode ? '#d1d1d1' : '#6c6c4c' }}>Concluídas</h3>
        </div>
        <div className="text-center py-4">
          <div className="text-sm mb-1" 
               style={{ color: isDarkMode ? '#d1d1d1' : '#6c6c4c' }}>Nenhuma tarefa concluída</div>
          <p className="text-xs" 
             style={{ color: isDarkMode ? '#9ca3af' : '#bcc4a4' }}>
            As tarefas completadas aparecerão aqui!
          </p>
        </div>
      </div>
    );
  }
  return (
    <div className="space-y-3 pt-3" 
         style={{ borderTop: isDarkMode ? '1px solid #4a4a4a' : '1px solid #6c6c4c' }}>
      <div className="flex justify-between items-center">
        <h3 className="text-sm font-semibold" 
            style={{ color: isDarkMode ? '#d1d1d1' : '#6c6c4c' }}>Concluídas ({completedTasks.length})</h3>
        <button
          onClick={exportToCSV}
          className="flex items-center gap-1 px-2 py-1 text-xs font-medium transition-colors hover:opacity-80"
          style={{ 
            backgroundColor: isDarkMode ? '#4a4a4a' : '#a1a8a1', 
            color: isDarkMode ? '#d1d1d1' : '#6c6c4c',
            border: isDarkMode ? '1px solid #6a6a6a' : '1px solid #8a8a8a'
          }}
          title="Exportar tarefas concluídas para CSV"
        >
          <Download size={10} />
          CSV
        </button>
      </div>
      {}
      <div className="space-y-2">
        {completedTasks
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
          .slice(0, 5) 
          .map(task => {
            const efficiency = (task.timeSpent / (task.estimatedHours * 3600)) * 100;
            return (
              <div 
                key={task.id} 
                className="p-2 backdrop-blur-sm"
                style={{ 
                  backgroundColor: isDarkMode ? '#2a2a2a' : '#e4e4cc',
                  border: isDarkMode ? '1px solid #4a4a4a' : '1px solid #6c6c4c',
                  borderLeft: isDarkMode ? '4px solid #5a5a5a' : '4px solid #bcc4a4'
                }}
              >
                <div className="flex items-center gap-2 mb-1">
                  <CheckCircle size={12} 
                              style={{ color: isDarkMode ? '#d1d1d1' : '#6c6c4c' }} />
                  <h4 className="font-medium text-xs truncate flex-1" 
                      style={{ color: isDarkMode ? '#d1d1d1' : '#6c6c4c' }}>{task.title}</h4>
                </div>
                <div className="flex items-center gap-3 text-xs" 
                     style={{ color: isDarkMode ? '#d1d1d1' : '#6c6c4c' }}>
                  <div className="flex items-center gap-1">
                    <Clock size={8} />
                    <span>{formatTime(task.timeSpent)}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Calendar size={8} />
                    <span>{format(new Date(task.dueDate), 'dd/MM')}</span>
                  </div>
                  <div className="font-medium" 
                       style={{ 
                         color: efficiency <= 100 
                           ? (isDarkMode ? '#d1d1d1' : '#6c6c4c') 
                           : (isDarkMode ? '#9ca3af' : '#bcc4a4') 
                       }}>
                    {Math.round(efficiency)}%
                  </div>
                </div>
              </div>
            );
          })
        }
        {completedTasks.length > 5 && (
          <div className="text-center text-xs py-2 uppercase tracking-wider" 
               style={{ color: isDarkMode ? '#9ca3af' : '#bcc4a4' }}>
            +{completedTasks.length - 5} arquivadas
          </div>
        )}
      </div>
    </div>
  );
};


