# TaskMaster - Aplicativo de Produtividade com Foco

Aplicativo desktop para gerenciamento de tarefas e controle de tempo, desenvolvido com Tauri e React.

## 🚀 Funcionalidades

### ⏱️ Timer Digital
- Timer sempre visível na tela
- Controle preciso de tempo por tarefa
- Modo escuro/claro automático

### 📋 Gerenciamento de Tarefas
- Criar, editar e excluir tarefas
- Sistema de prioridades automático baseado em prazo
- Filtros por status (pendente, em progresso, concluída)
- Histórico completo de tarefas

### 📅 Calendário Inteligente
- Visualização mensal de tarefas
- Indicadores visuais de prioridade
- Informações detalhadas por dia

### 🎯 Pet Virtual
- Tamagotchi pixel art que reage às suas atividades
- Feedback visual do progresso

### 💾 Armazenamento
- SQLite local para persistência de dados
- Fallback automático para localStorage

## 🛠️ Stack Tecnológica

- **Frontend**: React + TypeScript + Tailwind CSS
- **Desktop**: Tauri v2
- **Database**: SQLite com plugin oficial Tauri
- **Icons**: Lucide React
- **Datas**: date-fns
- **Persistência**: LocalStorage

## 🏗️ Estrutura do Projeto

```
src/
├── components/          # Componentes React
│   ├── Timer.tsx       # Cronômetro principal
│   ├── TaskList.tsx    # Lista de tarefas ativas
│   ├── TaskItem.tsx    # Item individual de tarefa
│   ├── TaskForm.tsx    # Formulário para adicionar tarefas
│   ├── TaskCalendar.tsx # Calendário com tarefas
## 🚀 Como Executar

### Desenvolvimento
```bash
npm install
npm run tauri dev
```

### Build de Produção
```bash
npm run tauri build
```

## � Como Usar

1. **Criar Tarefa**: Nova Tarefa → Preencher dados → Prioridade calculada automaticamente
2. **Trabalhar**: Clicar "Iniciar" → Timer inicia → Pausar/Continuar conforme necessário
3. **Acompanhar**: Calendário mostra tarefas por dia com indicadores de prioridade
4. **Histórico**: Tarefas Concluídas mostra métricas de eficiência

---

**TaskMaster - Controle inteligente de tempo e tarefas** ⏰
