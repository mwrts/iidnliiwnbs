import React, { useState } from 'react';
import { Play, Pause, RotateCcw, Coffee, Brain, History, Settings2 } from 'lucide-react';
import { PomodoroProps } from '../types';

export const Pomodoro: React.FC<PomodoroProps> = ({ 
  sessions, 
  timerState, 
  toggleTimer, 
  resetTimer, 
  setTimerMode 
}) => {
  const { timeLeft, isActive, mode, initialTime } = timerState;
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [customTime, setCustomTime] = useState('');

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      const mins = parseInt(customTime);
      if (mins && mins > 0) {
          setTimerMode('FOCUS', mins);
          setShowCustomInput(false);
          setCustomTime('');
      }
  };

  const progress = initialTime > 0 ? ((initialTime - timeLeft) / initialTime) * 100 : 0;

  return (
    <div className="w-full h-full flex flex-col md:flex-row gap-6 p-6 max-w-6xl mx-auto pt-20 pointer-events-auto">
      {/* Main Timer Area */}
      <div className="flex-1 flex flex-col items-center justify-center bg-white/40 dark:bg-slate-800/40 backdrop-blur-md rounded-3xl border border-white/50 dark:border-slate-700 p-8 md:p-12 shadow-sm relative overflow-hidden transition-colors">
        
        {/* Progress Background */}
        <div 
          className="absolute bottom-0 left-0 h-2 w-full transition-all duration-1000 ease-linear"
          style={{ 
            width: `${progress}%`, 
            backgroundColor: mode === 'FOCUS' ? '#7696B7' : '#A68A6F' 
          }}
        ></div>

        <div className="flex gap-4 mb-8">
          <button
            onClick={() => setTimerMode('FOCUS', 25)}
            className={`px-6 py-2 rounded-full text-sm font-bold transition-all ${
              mode === 'FOCUS' 
                ? 'bg-brand-blue text-white shadow-lg' 
                : 'bg-white/50 dark:bg-slate-700/50 text-brand-blue dark:text-slate-300 hover:bg-brand-blue/10 dark:hover:bg-slate-600'
            }`}
          >
            <span className="flex items-center gap-2"><Brain size={16}/> Focus</span>
          </button>
          <button
            onClick={() => setTimerMode('BREAK', 5)}
            className={`px-6 py-2 rounded-full text-sm font-bold transition-all ${
              mode === 'BREAK' 
                ? 'bg-brand-brown text-white shadow-lg' 
                : 'bg-white/50 dark:bg-slate-700/50 text-brand-brown dark:text-slate-300 hover:bg-brand-brown/10 dark:hover:bg-slate-600'
            }`}
          >
            <span className="flex items-center gap-2"><Coffee size={16}/> Break</span>
          </button>
        </div>

        {/* Quick Time Presets */}
        <div className="flex gap-2 mb-4 flex-wrap justify-center items-center h-8">
             {mode === 'FOCUS' ? (
                 <>
                    <button onClick={() => setTimerMode('FOCUS', 15)} className="px-3 h-full rounded-full text-xs font-bold border border-brand-blue/20 dark:border-slate-600 text-brand-blue dark:text-slate-300 hover:bg-brand-blue hover:text-white dark:hover:bg-brand-blue dark:hover:text-white transition-colors">15m</button>
                    <button onClick={() => setTimerMode('FOCUS', 25)} className="px-3 h-full rounded-full text-xs font-bold border border-brand-blue/20 dark:border-slate-600 text-brand-blue dark:text-slate-300 hover:bg-brand-blue hover:text-white dark:hover:bg-brand-blue dark:hover:text-white transition-colors">25m</button>
                    <button onClick={() => setTimerMode('FOCUS', 45)} className="px-3 h-full rounded-full text-xs font-bold border border-brand-blue/20 dark:border-slate-600 text-brand-blue dark:text-slate-300 hover:bg-brand-blue hover:text-white dark:hover:bg-brand-blue dark:hover:text-white transition-colors">45m</button>
                    <button onClick={() => setTimerMode('FOCUS', 60)} className="px-3 h-full rounded-full text-xs font-bold border border-brand-blue/20 dark:border-slate-600 text-brand-blue dark:text-slate-300 hover:bg-brand-blue hover:text-white dark:hover:bg-brand-blue dark:hover:text-white transition-colors">60m</button>
                    
                    {/* Custom Button - Fixed Alignment */}
                    {showCustomInput ? (
                        <form onSubmit={handleCustomSubmit} className="flex items-center gap-1 ml-2 h-full">
                             <input 
                                type="number" 
                                min="1" 
                                max="180" 
                                value={customTime} 
                                onChange={e => setCustomTime(e.target.value)} 
                                placeholder="min"
                                className="w-14 h-full px-2 text-xs border border-brand-blue/30 dark:border-slate-600 rounded bg-white/50 dark:bg-slate-800 outline-none text-brand-blue dark:text-slate-200 font-bold text-center"
                                autoFocus
                             />
                             <button type="submit" className="h-full px-2 rounded bg-brand-blue/10 dark:bg-slate-700 hover:bg-brand-blue hover:text-white text-xs font-bold text-brand-blue dark:text-slate-200 transition-colors">Set</button>
                             <button type="button" onClick={() => setShowCustomInput(false)} className="h-full px-1.5 text-xs text-brand-blue/50 dark:text-slate-500 hover:text-red-400 font-bold">×</button>
                        </form>
                    ) : (
                        <button onClick={() => setShowCustomInput(true)} className="px-3 h-full rounded-full text-xs font-bold border border-brand-blue/20 dark:border-slate-600 text-brand-blue dark:text-slate-300 hover:bg-brand-blue hover:text-white dark:hover:bg-brand-blue dark:hover:text-white transition-colors flex items-center gap-1">
                            <Settings2 size={10} /> Custom
                        </button>
                    )}
                 </>
             ) : (
                 <>
                    <button onClick={() => setTimerMode('BREAK', 5)} className="px-3 h-full rounded-full text-xs font-bold border border-brand-brown/20 dark:border-slate-600 text-brand-brown dark:text-slate-300 hover:bg-brand-brown hover:text-white dark:hover:bg-brand-brown dark:hover:text-white transition-colors">5m</button>
                    <button onClick={() => setTimerMode('BREAK', 15)} className="px-3 h-full rounded-full text-xs font-bold border border-brand-brown/20 dark:border-slate-600 text-brand-brown dark:text-slate-300 hover:bg-brand-brown hover:text-white dark:hover:bg-brand-brown dark:hover:text-white transition-colors">15m</button>
                 </>
             )}
        </div>

        {/* Timer Display */}
        <div className={`font-serif text-8xl md:text-9xl font-bold tracking-tighter mb-12 select-none tabular-nums transition-colors ${
            mode === 'FOCUS' ? 'text-brand-darkBlue dark:text-brand-white' : 'text-brand-brown dark:text-brand-brown'
        }`}>
          {formatTime(timeLeft)}
        </div>

        {/* Controls */}
        <div className="flex items-center gap-6">
          <button
            onClick={toggleTimer}
            className={`p-6 rounded-full shadow-xl transition-all hover:scale-105 active:scale-95 ${
              isActive 
                ? 'bg-white dark:bg-slate-700 text-slate-700 dark:text-white border border-slate-200 dark:border-slate-600' 
                : mode === 'FOCUS' ? 'bg-brand-blue text-white' : 'bg-brand-brown text-white'
            }`}
          >
            {isActive ? <Pause size={32} fill="currentColor" /> : <Play size={32} fill="currentColor" className="ml-1" />}
          </button>

          <button
            onClick={resetTimer}
            className="p-6 rounded-full bg-white dark:bg-slate-800 text-slate-400 dark:text-slate-400 border border-slate-200 dark:border-slate-700 hover:text-slate-600 dark:hover:text-slate-200 hover:border-slate-300 dark:hover:border-slate-500 shadow-sm transition-all hover:scale-105 active:scale-95"
          >
            <RotateCcw size={32} />
          </button>
        </div>
      </div>

      {/* Stats / History Sidebar */}
      <div className="w-full md:w-80 flex flex-col gap-6">
        <div className="bg-white/60 dark:bg-slate-800/60 backdrop-blur-md rounded-3xl border border-white dark:border-slate-700 p-6 shadow-sm transition-colors">
           <h3 className="font-serif text-xl font-bold text-brand-darkBlue dark:text-slate-200 mb-4 flex items-center gap-2">
             <History size={20} /> Today's Sessions
           </h3>
           <div className="space-y-3 max-h-[400px] overflow-y-auto custom-scrollbar pr-2">
              {sessions.length === 0 && (
                  <p className="text-sm text-slate-400 italic">No sessions completed yet.</p>
              )}
              {sessions.slice().reverse().map(session => (
                <div key={session.id} className="flex justify-between items-center p-3 rounded-xl bg-white/50 dark:bg-slate-700/50 border border-white dark:border-slate-600 hover:bg-white dark:hover:bg-slate-700 transition-colors">
                    <div className="flex items-center gap-3">
                        <div className={`w-2 h-2 rounded-full ${session.type === 'FOCUS' ? 'bg-brand-blue' : 'bg-brand-brown'}`}></div>
                        <span className="font-bold text-slate-700 dark:text-slate-200 text-sm">{session.durationMinutes}m</span>
                    </div>
                    <span className="text-xs text-slate-400 dark:text-slate-500">
                        {new Date(session.completedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                </div>
              ))}
           </div>
        </div>

        <div className="bg-brand-blue/10 dark:bg-slate-800 rounded-3xl p-6 border border-brand-blue/5 dark:border-slate-700 transition-colors">
             <div className="text-center">
                 <span className="block text-brand-blue dark:text-slate-400 text-xs font-bold uppercase tracking-wider mb-1">Total Focus</span>
                 <span className="font-serif text-4xl font-bold text-brand-darkBlue dark:text-white">
                     {sessions.filter(s => s.type === 'FOCUS').reduce((acc, curr) => acc + curr.durationMinutes, 0)}
                     <span className="text-lg text-brand-blue/60 dark:text-slate-500 ml-1">min</span>
                 </span>
             </div>
        </div>
      </div>
    </div>
  );
};