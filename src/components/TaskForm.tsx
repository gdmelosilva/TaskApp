import React, { useState, useEffect } from 'react';
import { Plus, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
interface TaskFormProps {
  isOpen: boolean;
  onClose: () => void;
}
export const TaskForm: React.FC<TaskFormProps> = ({ isOpen, onClose }) => {
  const { addTask } = useApp();
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    estimatedHours: 1,
    dueDate: '',
    alertEnabled: false
  });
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
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      alert('Por favor, preencha o título da tarefa');
      return;
    }
    const dueDate = formData.dueDate 
      ? new Date(formData.dueDate)
      : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    try {
      await addTask({
        title: formData.title.trim(),
        description: formData.description.trim(),
        estimatedHours: formData.estimatedHours,
        dueDate: dueDate,
        status: 'pending',
        alertEnabled: formData.alertEnabled
      });
      setFormData({
        title: '',
        description: '',
        estimatedHours: 1,
        dueDate: '',
        alertEnabled: false
      });
      onClose();
    } catch (error) {
      console.error('Erro ao adicionar tarefa:', error);
      alert('Erro ao adicionar tarefa. Tente novamente.');
    }
  };
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? parseFloat(value) : type === 'checkbox' ? checked : value
    }));
  };
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 backdrop-blur-sm">
      <div className="p-6 w-full max-w-md mx-4 backdrop-blur-sm" 
           style={{ 
             backgroundColor: isDarkMode ? '#2a2a2a' : '#e4e4cc', 
             border: isDarkMode ? '2px solid #4a4a4a' : '2px solid #6c6c4c' 
           }}>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold uppercase tracking-wider" style={{ color: '#6c6c4c' }}>Nova Tarefa</h2>
          <button
            onClick={onClose}
            className="transition-colors hover:opacity-70"
            style={{ color: '#6c6c4c' }}
          >
            <X size={24} />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1 uppercase tracking-wider" style={{ color: '#6c6c4c' }}>
              Título *
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              className="w-full px-3 py-2 focus:outline-none backdrop-blur-sm"
              style={{ 
                backgroundColor: '#e4e4cc', 
                border: '1px solid #6c6c4c',
                color: '#6c6c4c'
              }}
              placeholder="Digite o título da tarefa"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1 uppercase tracking-wider" style={{ color: '#6c6c4c' }}>
              Descrição
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={3}
              className="w-full px-3 py-2 resize-none focus:outline-none backdrop-blur-sm"
              style={{ 
                backgroundColor: '#e4e4cc', 
                border: '1px solid #6c6c4c',
                color: '#6c6c4c'
              }}
              placeholder="Descreva a tarefa (opcional)"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1 uppercase tracking-wider" style={{ color: '#6c6c4c' }}>
              Horas Estimadas *
            </label>
            <input
              type="number"
              name="estimatedHours"
              value={formData.estimatedHours}
              onChange={handleChange}
              min="0.5"
              step="0.5"
              className="w-full px-3 py-2 focus:outline-none backdrop-blur-sm"
              style={{ 
                backgroundColor: '#e4e4cc', 
                border: '1px solid #6c6c4c',
                color: '#6c6c4c'
              }}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1 uppercase tracking-wider" style={{ color: '#6c6c4c' }}>
              Data de Entrega (opcional)
            </label>
            <input
              type="date"
              name="dueDate"
              value={formData.dueDate}
              onChange={handleChange}
              className="w-full px-3 py-2 focus:outline-none backdrop-blur-sm"
              style={{ 
                backgroundColor: '#e4e4cc', 
                border: '1px solid #6c6c4c',
                color: '#6c6c4c'
              }}
            />
          </div>
          
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              name="alertEnabled"
              checked={formData.alertEnabled}
              onChange={(e) => setFormData(prev => ({ ...prev, alertEnabled: e.target.checked }))}
              className="w-4 h-4"
              style={{ accentColor: '#6c6c4c' }}
            />
            <label className="text-sm font-medium uppercase tracking-wider" style={{ color: '#6c6c4c' }}>
              Ativar alerta de prazo
            </label>
          </div>
          
          <div className="flex gap-3 pt-4">
            <button
              type="submit"
              className="flex-1 px-4 py-2 font-semibold transition-colors flex items-center justify-center gap-2 backdrop-blur-sm"
              style={{ 
                backgroundColor: '#bcc4a4', 
                color: '#6c6c4c',
                border: '1px solid #6c6c4c'
              }}
            >
              <Plus size={20} />
              Adicionar Tarefa
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 transition-colors backdrop-blur-sm"
              style={{ 
                backgroundColor: '#e4e4cc', 
                color: '#6c6c4c',
                border: '1px solid #6c6c4c'
              }}
            >
              Cancelar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};


