import React, { useState, useEffect } from 'react';
import { Plus, X, Palette } from 'lucide-react';
import { Note } from '../types';
import { APP_COLORS, MOODS } from '../constants';

interface NotesProps {
    notes: Note[];
    setNotes: React.Dispatch<React.SetStateAction<Note[]>>;
}

export const Notes: React.FC<NotesProps> = ({ notes, setNotes }) => {
    const [openMenuId, setOpenMenuId] = useState<string | null>(null);

    const addNote = () => {
        // Pick a random color for the initial note
        const randomColor = APP_COLORS[Math.floor(Math.random() * APP_COLORS.length)].id;
        
        const newNote: Note = {
            id: Date.now().toString(),
            content: '',
            color: randomColor, 
            updatedAt: Date.now()
        };
        setNotes([newNote, ...notes]);
    };

    const updateNote = (id: string, content: string) => {
        setNotes(prev => prev.map(n => n.id === id ? { ...n, content, updatedAt: Date.now() } : n));
    };

    const changeColor = (id: string, colorId: string) => {
        setNotes(prev => prev.map(n => n.id === id ? { ...n, color: colorId } : n));
        setOpenMenuId(null);
    };

    const deleteNote = (id: string) => {
        setNotes(prev => prev.filter(n => n.id !== id));
    };

    // Close menus when clicking outside
    useEffect(() => {
        const handleClickOutside = () => setOpenMenuId(null);
        window.addEventListener('click', handleClickOutside);
        return () => window.removeEventListener('click', handleClickOutside);
    }, []);

    return (
        <div className="w-full h-full pt-24 px-6 max-w-7xl mx-auto pointer-events-auto">
             <div className="flex flex-col md:flex-row items-start md:items-center gap-4 md:gap-6 mb-8">
                <h2 className="font-serif text-3xl font-bold text-brand-darkBlue dark:text-white transition-colors">Quick Notes</h2>
                <button 
                    onClick={addNote}
                    className="flex items-center gap-2 px-4 py-2 bg-brand-blue text-white rounded-xl hover:bg-brand-darkBlue shadow-md transition-all hover:scale-105 font-bold z-10"
                >
                    <Plus size={18} /> New Note
                </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 pb-20">
                {notes.map(note => {
                    // Fallback to blue if legacy data has old mood labels or invalid IDs
                    const colorObj = APP_COLORS.find(c => c.id === note.color) || 
                                     APP_COLORS.find(c => c.id === MOODS.find(m => m.label === note.color)?.id) || 
                                     APP_COLORS[10]; 
                    const noteStyle = `${colorObj.bg} ${colorObj.border} ${colorObj.shadow}`;
                    
                    return (
                        <div 
                            key={note.id} 
                            onClick={(e) => e.stopPropagation()}
                            className={`relative p-5 rounded-xl shadow-sm hover:shadow-md transition-all duration-300 border ${noteStyle} min-h-[200px] flex flex-col group dark:brightness-90 dark:border-opacity-20`}
                        >
                            <textarea
                                value={note.content}
                                onChange={(e) => updateNote(note.id, e.target.value)}
                                placeholder="Type something..."
                                className="flex-1 bg-transparent border-none outline-none resize-none font-sans text-slate-700 leading-relaxed placeholder:text-slate-400/60 text-sm"
                            />
                            
                            <div className="absolute top-2 right-2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                {/* Color Picker Trigger */}
                                <div className="relative">
                                    <button 
                                        onClick={(e) => { e.stopPropagation(); setOpenMenuId(openMenuId === note.id ? null : note.id); }}
                                        className="p-1.5 text-slate-400 hover:text-brand-blue hover:bg-white/50 rounded-full transition-all"
                                    >
                                        <Palette size={14} />
                                    </button>
                                    
                                    {openMenuId === note.id && (
                                        <div className="absolute top-full right-0 mt-1 bg-white dark:bg-slate-800 p-2 rounded-lg shadow-xl border border-brand-blue/10 dark:border-slate-700 z-50 grid grid-cols-5 gap-1 min-w-[120px]">
                                            {APP_COLORS.map(c => (
                                                <button
                                                    key={c.id}
                                                    onClick={(e) => { e.stopPropagation(); changeColor(note.id, c.id); }}
                                                    className={`w-5 h-5 rounded-full ${c.dot} border-2 transition-transform hover:scale-110 ${colorObj.id === c.id ? 'border-brand-darkBlue scale-110' : 'border-transparent'} shadow-sm`}
                                                    title={c.id}
                                                />
                                            ))}
                                        </div>
                                    )}
                                </div>

                                <button 
                                    onClick={() => deleteNote(note.id)}
                                    className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-white/50 rounded-full transition-all"
                                >
                                    <X size={14} />
                                </button>
                            </div>

                            <div className="absolute bottom-2 right-3 text-[10px] text-slate-400/70 font-mono">
                                {new Date(note.updatedAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                            </div>
                            
                            {/* Tape effect */}
                            <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-12 h-6 bg-white/40 backdrop-blur-sm border-l border-r border-white/50 rotate-1 shadow-sm opacity-80 pointer-events-none"></div>
                        </div>
                    );
                })}
                
                {notes.length === 0 && (
                    <div className="col-span-full flex flex-col items-center justify-center py-20 text-brand-blue/30 dark:text-slate-600 border-2 border-dashed border-brand-blue/10 dark:border-slate-800 rounded-3xl">
                        <p className="font-serif text-xl">Empty board.</p>
                        <p className="text-sm mt-2">Add a sticky note to remember things.</p>
                    </div>
                )}
            </div>
        </div>
    );
};