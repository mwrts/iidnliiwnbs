import React, { useState, useRef } from 'react';
import { Plus, Trash2, Check, GripVertical } from 'lucide-react';
import { Task } from '../types';

interface ChecklistsProps {
  tasks: Task[];
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
}

export const Checklists: React.FC<ChecklistsProps> = ({ tasks, setTasks }) => {
  const [newTask, setNewTask] = useState('');
  const dragItem = useRef<number | null>(null);
  const dragOverItem = useRef<number | null>(null);

  const addTask = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!newTask.trim()) return;

    setTasks(prev => [
      { id: Date.now().toString(), text: newTask, completed: false },
      ...prev
    ]);
    setNewTask('');
  };

  const toggleTask = (id: string) => {
    setTasks(prev => prev.map(t => 
      t.id === id ? { ...t, completed: !t.completed } : t
    ));
  };

  const deleteTask = (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  // Drag and Drop Handlers
  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, position: number) => {
    dragItem.current = position;
    // Set drop effect
    e.dataTransfer.effectAllowed = "move";
    // We can use a custom drag image or just opacity
    e.currentTarget.style.opacity = '0.5';
  };

  const handleDragEnter = (e: React.DragEvent<HTMLDivElement>, position: number) => {
    dragOverItem.current = position;
    e.preventDefault();
  };
  
  const handleDragEnd = (e: React.DragEvent<HTMLDivElement>) => {
    e.currentTarget.style.opacity = '1';
    
    if (dragItem.current === null || dragOverItem.current === null) return;
    if (dragItem.current === dragOverItem.current) return;
    
    // Create copy
    const newTasks = [...tasks];
    
    // Remove from old index
    const [draggedItemContent] = newTasks.splice(dragItem.current, 1);
    
    // Insert at new index
    newTasks.splice(dragOverItem.current, 0, draggedItemContent);
    
    // Reset
    dragItem.current = null;
    dragOverItem.current = null;
    
    setTasks(newTasks);
  };

  // Calculate progress
  const completedCount = tasks.filter(t => t.completed).length;
  const progress = tasks.length > 0 ? (completedCount / tasks.length) * 100 : 0;

  return (
    <div className="max-w-3xl mx-auto w-full p-6 h-full flex flex-col pt-20 pointer-events-auto">
      <div className="mb-8">
        <h2 className="font-serif text-3xl font-bold text-brand-darkBlue dark:text-white mb-2 transition-colors">My Tasks</h2>
        <div className="flex items-center gap-4">
          <div className="flex-1 h-2 bg-brand-blue/10 dark:bg-slate-800 rounded-full overflow-hidden">
            <div 
              className="h-full bg-brand-brown/70 dark:bg-brand-blue transition-all duration-500 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
          <span className="text-sm font-bold text-brand-brown dark:text-slate-400">
            {completedCount}/{tasks.length}
          </span>
        </div>
      </div>

      {/* Input Creator */}
      <form onSubmit={addTask} className="mb-8 relative group">
        <div className="absolute inset-0 bg-brand-blue/10 dark:bg-slate-800/50 rounded-xl blur-lg group-hover:bg-brand-blue/20 dark:group-hover:bg-slate-700/50 transition-all"></div>
        <div className="relative flex items-center bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-brand-blue/10 dark:border-slate-700 p-2 pl-4 transition-colors">
          <input
            type="text"
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
            placeholder="Add a new task..."
            className="flex-1 bg-transparent border-none outline-none text-brand-darkBlue dark:text-white placeholder:text-brand-blue/40 dark:placeholder:text-slate-500 font-medium h-10"
          />
          <button 
            type="submit"
            className="p-2 bg-brand-blue dark:bg-slate-700 text-white rounded-lg hover:bg-brand-darkBlue dark:hover:bg-slate-600 transition-colors"
          >
            <Plus size={20} />
          </button>
        </div>
      </form>

      {/* Task List */}
      <div className="flex-1 overflow-y-auto space-y-3 pb-20 custom-scrollbar pr-2">
        {tasks.length === 0 && (
          <div className="text-center py-20 opacity-50">
            <p className="font-serif text-xl text-brand-blue dark:text-slate-400">All clear.</p>
            <p className="text-sm text-brand-blue/60 dark:text-slate-500 mt-2">Add a task to get started.</p>
          </div>
        )}
        
        {tasks.map((task, index) => (
          <div 
            key={task.id}
            draggable
            onDragStart={(e) => handleDragStart(e, index)}
            onDragEnter={(e) => handleDragEnter(e, index)}
            onDragEnd={handleDragEnd}
            onDragOver={(e) => e.preventDefault()}
            className={`group flex items-center gap-3 p-4 bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm border rounded-xl transition-all duration-200 cursor-move ${
              task.completed 
                ? 'border-brand-blue/10 dark:border-slate-700/50 bg-brand-blue/5 dark:bg-slate-800/30' 
                : 'border-white dark:border-slate-700 hover:border-brand-blue/30 dark:hover:border-slate-500 shadow-sm'
            }`}
          >
            <div className="cursor-grab active:cursor-grabbing text-brand-blue/30 dark:text-slate-600 hover:text-brand-blue/60 dark:hover:text-slate-400 p-1">
                <GripVertical size={16} />
            </div>

            <button
              onClick={() => toggleTask(task.id)}
              className={`w-6 h-6 rounded-md border-2 flex items-center justify-center transition-colors ${
                task.completed
                  ? 'bg-brand-brown dark:bg-brand-blue border-brand-brown dark:border-brand-blue text-white'
                  : 'border-brand-blue/30 dark:border-slate-600 text-transparent hover:border-brand-blue dark:hover:border-slate-400'
              }`}
            >
              <Check size={14} strokeWidth={3} />
            </button>
            
            <span className={`flex-1 font-medium text-lg transition-colors cursor-pointer select-none ${
              task.completed ? 'text-brand-blue/40 dark:text-slate-600 line-through decoration-brand-blue/30 dark:decoration-slate-600' : 'text-slate-700 dark:text-slate-200'
            }`} onClick={() => toggleTask(task.id)}>
              {task.text}
            </span>

            <button
              onClick={() => deleteTask(task.id)}
              className="opacity-0 group-hover:opacity-100 p-2 text-red-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all"
            >
              <Trash2 size={18} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};