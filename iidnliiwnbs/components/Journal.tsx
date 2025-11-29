import React, { useState, useEffect } from 'react';
import { Save, Plus, Trash2, Smile } from 'lucide-react';
import { JournalEntry } from '../types';
import { MOODS, APP_COLORS } from '../constants';

interface JournalProps {
    mood: string;
}

// Helper to map moods to specific aesthetic styles dynamically from APP_COLORS
const getMoodStyle = (moodLabel: string, isActive: boolean) => {
    // Find the mapped color ID from MOODS, then find the color object in APP_COLORS
    const moodObj = MOODS.find(m => m.label === moodLabel);
    const colorId = moodObj ? moodObj.id : 'blue';
    const color = APP_COLORS.find(c => c.id === colorId) || APP_COLORS[10];

    // Construct class strings based on color object
    if (isActive) {
        // Active state: Light colored background, colored border, colored shadow
        const softBg = color.bg.replace('100', '50');
        // We use string replacement for dark mode compat on the fly classes, but it's tricky with Tailwind compilation
        // Instead we rely on the main container being dark and these applying opacity or brightness
        return `${softBg} dark:bg-opacity-20 ${color.border} dark:border-opacity-50 shadow-lg ring-1 ring-black/5 dark:ring-white/10`;
    } else {
        // Inactive state: White, hover to color tint
        const softBg = color.bg.replace('100', '50');
        const hoverBorder = color.border;
        return `bg-white/60 dark:bg-slate-800/40 hover:${softBg}/50 dark:hover:bg-slate-700 border-white dark:border-slate-700 hover:${hoverBorder} dark:hover:border-slate-500`;
    }
};

interface DeleteState {
    isOpen: boolean;
    id: string;
    title: string;
}

export const Journal: React.FC<JournalProps> = ({ mood: initialMood }) => {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [activeEntry, setActiveEntry] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [currentMood, setCurrentMood] = useState('');
  const [isMoodPickerOpen, setIsMoodPickerOpen] = useState(false);
  
  // Custom Modal State
  const [deleteState, setDeleteState] = useState<DeleteState>({ 
    isOpen: false, id: '', title: '' 
  });

  // Load
  useEffect(() => {
    const saved = localStorage.getItem('clustered_journal');
    if (saved) setEntries(JSON.parse(saved));
  }, []);

  // Save
  useEffect(() => {
    localStorage.setItem('clustered_journal', JSON.stringify(entries));
  }, [entries]);

  const createEntry = () => {
      const newEntry: JournalEntry = {
          id: Date.now().toString(),
          date: new Date().toISOString(),
          title: '',
          content: '',
          mood: initialMood
      };
      setEntries([newEntry, ...entries]);
      setActiveEntry(newEntry.id);
      setTitle('');
      setContent('');
      setCurrentMood(initialMood);
  };

  const selectEntry = (id: string) => {
      const entry = entries.find(e => e.id === id);
      if (entry) {
          setActiveEntry(id);
          setTitle(entry.title);
          setContent(entry.content);
          setCurrentMood(entry.mood);
      }
  };

  const saveCurrent = () => {
      if (!activeEntry) return;
      setEntries(prev => prev.map(e => 
          e.id === activeEntry ? { ...e, title, content, mood: currentMood, date: new Date().toISOString() } : e
      ));
  };

  const updateMood = (newMood: string) => {
      setCurrentMood(newMood);
      setIsMoodPickerOpen(false);
      // Trigger save immediately for mood change
      setEntries(prev => prev.map(e => 
          e.id === activeEntry ? { ...e, mood: newMood } : e
      ));
  };

  const requestDelete = (e: React.MouseEvent, id: string) => {
      e.stopPropagation();
      const entry = entries.find(en => en.id === id);
      if (entry) {
        setDeleteState({
            isOpen: true,
            id: entry.id,
            title: entry.title || 'Untitled Entry'
        });
      }
  };

  const confirmDelete = () => {
      setEntries(prev => prev.filter(en => en.id !== deleteState.id));
      if (activeEntry === deleteState.id) {
          setActiveEntry(null);
          setTitle('');
          setContent('');
      }
      setDeleteState({ isOpen: false, id: '', title: '' });
  };

  const cancelDelete = () => {
      setDeleteState({ isOpen: false, id: '', title: '' });
  };

  return (
    <div className="w-full h-full pt-20 px-6 max-w-6xl mx-auto flex gap-6 relative pointer-events-auto">
        {/* Sidebar List */}
        <div className="w-80 flex flex-col h-[calc(100vh-120px)]">
            <div className="flex justify-between items-center mb-6">
                <h2 className="font-serif text-3xl font-bold text-brand-darkBlue dark:text-white transition-colors">Journal</h2>
                <button onClick={createEntry} className="p-2 bg-brand-blue text-white rounded-lg hover:bg-brand-darkBlue shadow-md transition-all hover:scale-105">
                    <Plus size={20} />
                </button>
            </div>
            
            <div className="flex-1 overflow-y-auto space-y-3 pr-2 custom-scrollbar">
                {entries.length === 0 && (
                    <div className="text-center text-slate-400 italic py-10">Start writing...</div>
                )}
                {entries.map(entry => {
                    const isActive = activeEntry === entry.id;
                    const moodStyle = getMoodStyle(entry.mood, isActive);
                    // Resolve dot color for the indicator
                    const moodObj = MOODS.find(m => m.label === entry.mood);
                    const colorId = moodObj ? moodObj.id : 'blue';
                    const color = APP_COLORS.find(c => c.id === colorId) || APP_COLORS[10];

                    return (
                        <div 
                            key={entry.id}
                            onClick={() => selectEntry(entry.id)}
                            className={`p-4 rounded-xl border cursor-pointer transition-all duration-300 group relative overflow-hidden ${moodStyle} ${isActive ? 'scale-[1.02] z-10' : ''}`}
                        >
                            <div className="flex justify-between items-start mb-1 relative z-10">
                                <h3 className={`font-bold truncate max-w-[180px] ${!entry.title ? 'text-slate-400 italic' : 'text-brand-darkBlue dark:text-slate-200'}`}>
                                    {entry.title || 'Untitled Entry'}
                                </h3>
                                <button onClick={(e) => requestDelete(e, entry.id)} className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-red-400 transition-opacity">
                                    <Trash2 size={14} />
                                </button>
                            </div>
                            <div className="flex justify-between items-center text-xs text-slate-500 dark:text-slate-400 relative z-10">
                                <span>{new Date(entry.date).toLocaleDateString()}</span>
                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-white/50 dark:bg-black/20 border border-black/5 dark:border-white/5`}>
                                    {entry.mood}
                                </span>
                            </div>
                            {/* Accent bar */}
                            {isActive && (
                                <div className={`absolute left-0 top-0 bottom-0 w-1 ${color.dot}`}></div>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>

        {/* Editor */}
        <div className="flex-1 bg-white/70 dark:bg-slate-800/60 backdrop-blur-md rounded-3xl border border-white dark:border-slate-700 shadow-sm p-8 md:p-12 flex flex-col h-[calc(100vh-120px)] relative transition-colors">
            {activeEntry ? (
                <>
                    <div className="flex justify-between items-start mb-6">
                         <input 
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            onBlur={saveCurrent}
                            placeholder="Title your thoughts..."
                            className="flex-1 bg-transparent text-3xl md:text-4xl font-serif font-bold text-brand-darkBlue dark:text-white placeholder:text-brand-blue/20 dark:placeholder:text-slate-600 outline-none mr-4 transition-colors"
                        />
                        <div className="relative">
                            <button 
                                onClick={() => setIsMoodPickerOpen(!isMoodPickerOpen)}
                                className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-blue/5 dark:bg-slate-700 hover:bg-brand-blue/10 dark:hover:bg-slate-600 text-brand-blue dark:text-slate-200 text-sm font-bold transition-colors"
                            >
                                <Smile size={16} />
                                {currentMood}
                            </button>
                            
                            {isMoodPickerOpen && (
                                <div className="absolute top-full right-0 mt-2 w-40 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-brand-blue/10 dark:border-slate-700 p-1 z-50 overflow-hidden">
                                    {MOODS.map(m => (
                                        <button
                                            key={m.label}
                                            onClick={() => updateMood(m.label)}
                                            className={`w-full text-left px-3 py-2 text-sm rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors ${currentMood === m.label ? 'text-brand-blue dark:text-brand-white font-bold' : 'text-slate-600 dark:text-slate-300'}`}
                                        >
                                            {m.label}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    <textarea 
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        onBlur={saveCurrent}
                        placeholder="What's on your mind today?"
                        className="flex-1 w-full bg-transparent resize-none outline-none text-lg text-slate-700 dark:text-slate-300 leading-relaxed placeholder:text-slate-400/50 dark:placeholder:text-slate-600 transition-colors"
                    />
                    <div className="absolute bottom-6 right-6 text-xs text-brand-blue/40 dark:text-slate-600 font-mono flex items-center gap-1">
                        <Save size={12} /> Auto-saving...
                    </div>
                </>
            ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-brand-blue/30 dark:text-slate-600">
                    <Save size={48} className="mb-4 opacity-50" />
                    <p className="font-serif text-xl">Select an entry or create a new one.</p>
                </div>
            )}
        </div>

        {/* Custom Deletion Confirmation Modal */}
        {deleteState.isOpen && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center bg-brand-darkBlue/20 dark:bg-black/50 backdrop-blur-sm p-4">
                <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl p-6 max-w-sm w-full border border-white/50 dark:border-slate-700 animate-in fade-in zoom-in duration-200">
                    <h3 className="font-serif text-xl font-bold text-brand-darkBlue dark:text-white mb-2">
                        Delete Entry?
                    </h3>
                    <p className="text-slate-600 dark:text-slate-400 mb-6 text-sm">
                        Are you sure you want to delete <span className="font-bold text-brand-darkBlue dark:text-slate-200">"{deleteState.title}"</span>? 
                        <br/>This action cannot be undone.
                    </p>
                    <div className="flex justify-end gap-3">
                        <button 
                            onClick={cancelDelete}
                            className="px-4 py-2 text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 font-medium text-sm transition-colors rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700"
                        >
                            Cancel
                        </button>
                        <button 
                            onClick={confirmDelete} 
                            className="px-4 py-2 bg-red-500 text-white rounded-xl hover:bg-red-600 shadow-md hover:shadow-lg transition-all text-sm font-bold"
                        >
                            Delete
                        </button>
                    </div>
                </div>
            </div>
        )}
    </div>
  );
};