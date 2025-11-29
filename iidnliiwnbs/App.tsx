import React, { useState, useEffect, useRef } from 'react';
import { Menu } from 'lucide-react';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { Pomodoro } from './components/Pomodoro';
import { DraggableTimerWidget } from './components/DraggableTimerWidget';
import { Checklists } from './components/Checklists';
import { QuickLinks } from './components/QuickLinks';
import { Chat } from './components/Chat';
import { Calendar } from './components/Calendar';
import { Journal } from './components/Journal';
import { Notes } from './components/Notes';
import { BackgroundBlobs } from './components/BackgroundBlobs';
import { DataSync } from './components/DataSync';
import { NavItemType, Task, PomodoroSession, CalendarEvent, Note, TimerState } from './types';

// Header component with conditional interactivity
const AcrosticHeader: React.FC<{ isActive: boolean }> = ({ isActive }) => {
    const sentence = [
        { char: 'I', word: 'If' },
        { char: 'I', word: 'I' },
        { char: 'D', word: 'Do' },
        { char: 'N', word: 'Not' },
        { char: 'L', word: 'Lock' },
        { char: 'I', word: 'In' },
        { char: 'I', word: 'I' },
        { char: 'W', word: 'Will' },
        { char: 'N', word: 'Not' },
        { char: 'B', word: 'Be' },
        { char: 'S', word: 'Someone' },
    ];

    return (
        <div className={`flex gap-2 md:gap-3 cursor-default ${isActive ? 'group' : ''}`}>
            {sentence.map((item, idx) => {
                // Split the rest of the word into characters for vertical stacking
                const restOfWord = item.word.substring(1).split('');
                
                return (
                    <div key={idx} className="flex flex-col items-center">
                        {/* The Acronym Letter */}
                        <div className={`font-serif text-brand-blue/50 dark:text-brand-blue/70 text-sm md:text-base font-medium uppercase transition-colors duration-300 font-bold ${isActive ? 'group-hover:text-brand-blue dark:group-hover:text-brand-white' : ''}`}>
                            {item.char}
                        </div>
                        
                        {/* The Waterfall Dropdown - Only show if active */}
                        <div className={`flex flex-col items-center transition-all duration-500 ease-out pointer-events-none ${
                            isActive 
                            ? 'opacity-0 -translate-y-2 group-hover:opacity-100 group-hover:translate-y-0' 
                            : 'opacity-0 hidden'
                        }`} style={{ transitionDelay: `${idx * 50}ms` }}>
                            {restOfWord.map((char, charIdx) => (
                                <span 
                                    key={charIdx} 
                                    className="font-serif text-brand-blue/60 dark:text-brand-blue/80 text-xs md:text-sm mt-0.5"
                                >
                                    {char}
                                </span>
                            ))}
                        </div>
                    </div>
                );
            })}
        </div>
    );
};

const App: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeItem, setActiveItem] = useState<NavItemType>(NavItemType.DASHBOARD);
  
  // App State
  const [mood, setMood] = useState("Calm");
  const [tasks, setTasks] = useState<Task[]>([]);
  const [sessions, setSessions] = useState<PomodoroSession[]>([]);
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [initialChatQuery, setInitialChatQuery] = useState('');
  
  // Theme & Sync State
  const [isNightMode, setIsNightMode] = useState(false);
  const [isSyncOpen, setIsSyncOpen] = useState(false);

  // Global Timer State
  const [timerState, setTimerState] = useState<TimerState>({
    timeLeft: 25 * 60,
    isActive: false,
    mode: 'FOCUS',
    initialTime: 25 * 60
  });

  // Initialize Theme
  useEffect(() => {
    const savedTheme = localStorage.getItem('clustered_theme');
    if (savedTheme === 'dark') {
      setIsNightMode(true);
      document.documentElement.classList.add('dark');
    } else {
      setIsNightMode(false);
      document.documentElement.classList.remove('dark');
    }
  }, []);

  const toggleNightMode = () => {
    const newMode = !isNightMode;
    setIsNightMode(newMode);
    if (newMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('clustered_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('clustered_theme', 'light');
    }
  };
  
  // Load All Data
  useEffect(() => {
    const savedEvents = localStorage.getItem('clustered_events');
    if (savedEvents) setEvents(JSON.parse(savedEvents));

    const savedNotes = localStorage.getItem('clustered_notes');
    if (savedNotes) setNotes(JSON.parse(savedNotes));

    const savedTasks = localStorage.getItem('clustered_tasks');
    if (savedTasks) setTasks(JSON.parse(savedTasks));

    const savedSessions = localStorage.getItem('clustered_sessions');
    if (savedSessions) {
        // Need to convert date strings back to Date objects
        const parsedSessions = JSON.parse(savedSessions).map((s: any) => ({
            ...s,
            completedAt: new Date(s.completedAt)
        }));
        setSessions(parsedSessions);
    }
  }, []);

  // Persistence Effects
  useEffect(() => {
    localStorage.setItem('clustered_events', JSON.stringify(events));
  }, [events]);

  useEffect(() => {
    localStorage.setItem('clustered_notes', JSON.stringify(notes));
  }, [notes]);

  useEffect(() => {
    localStorage.setItem('clustered_tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem('clustered_sessions', JSON.stringify(sessions));
  }, [sessions]);

  // Derived State
  const tasksCompleted = tasks.filter(t => t.completed).length;
  const focusTimeMinutes = sessions.filter(s => s.type === 'FOCUS').reduce((acc, curr) => acc + curr.durationMinutes, 0);

  const handleSessionComplete = (duration: number, type: 'FOCUS' | 'BREAK') => {
    setSessions(prev => [
      ...prev,
      {
        id: Date.now().toString(),
        durationMinutes: duration,
        completedAt: new Date(),
        type
      }
    ]);
  };

  // Timer Logic
  useEffect(() => {
    let interval: number | null = null;
    if (timerState.isActive && timerState.timeLeft > 0) {
      interval = window.setInterval(() => {
        setTimerState(prev => {
          if (prev.timeLeft <= 1) {
            // Timer Complete
            handleSessionComplete(Math.floor(prev.initialTime / 60), prev.mode);
            // Request Notification permission if possible
            if("Notification" in window && Notification.permission === "granted") {
                new Notification(prev.mode === 'FOCUS' ? "Focus session complete!" : "Break is over!");
            }
            return { ...prev, timeLeft: 0, isActive: false };
          }
          return { ...prev, timeLeft: prev.timeLeft - 1 };
        });
      }, 1000);
    } else if (timerState.timeLeft === 0) {
      // Just to ensure it stops
      if(interval) clearInterval(interval);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [timerState.isActive, timerState.timeLeft]);

  // Request notification permission on mount
  useEffect(() => {
    if ("Notification" in window && Notification.permission === "default") {
        Notification.requestPermission();
    }
  }, []);

  const toggleTimer = () => {
    setTimerState(prev => {
        if (prev.timeLeft === 0) {
            // Restart if 0
            return { ...prev, timeLeft: prev.initialTime, isActive: true };
        }
        return { ...prev, isActive: !prev.isActive };
    });
  };

  const resetTimer = () => {
    setTimerState(prev => ({ ...prev, timeLeft: prev.initialTime, isActive: false }));
  };

  const setTimerMode = (mode: 'FOCUS' | 'BREAK', minutes: number) => {
    setTimerState({
      mode,
      timeLeft: minutes * 60,
      initialTime: minutes * 60,
      isActive: false
    });
  };

  const handleStartChat = (message: string) => {
    setInitialChatQuery(message);
    setActiveItem(NavItemType.CHAT);
  };

  const renderContent = () => {
    switch (activeItem) {
      case NavItemType.POMODORO:
        return (
            <Pomodoro 
                sessions={sessions} 
                timerState={timerState}
                toggleTimer={toggleTimer}
                resetTimer={resetTimer}
                setTimerMode={setTimerMode}
            />
        );
      case NavItemType.CHECKLISTS:
        return <Checklists tasks={tasks} setTasks={setTasks} />;
      case NavItemType.NOTES:
        return <Notes notes={notes} setNotes={setNotes} />;
      case NavItemType.QUICK_LINKS:
        return <QuickLinks />;
      case NavItemType.CHAT:
        return <Chat initialMessage={initialChatQuery} onClearInitialMessage={() => setInitialChatQuery('')} />;
      case NavItemType.CALENDAR:
        return <Calendar events={events} setEvents={setEvents} />;
      case NavItemType.JOURNAL:
        return <Journal mood={mood} />;
      case NavItemType.DASHBOARD:
      default:
        return (
          <Dashboard 
            focusTimeMinutes={focusTimeMinutes}
            tasksCompleted={tasksCompleted}
            mood={mood}
            setMood={setMood}
            events={events}
            onNavigate={setActiveItem}
            onStartChat={handleStartChat}
          />
        );
    }
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-brand-white dark:bg-slate-950 selection:bg-brand-brown/30 selection:text-brand-darkBlue transition-colors duration-300">
      
      {/* Dynamic Background - Only on Dashboard */}
      {activeItem === NavItemType.DASHBOARD && (
        <BackgroundBlobs mood={mood} isNightMode={isNightMode} />
      )}

      {/* Global Draggable Timer Widget (When not on Pomodoro page) */}
      {activeItem !== NavItemType.POMODORO && (
          <DraggableTimerWidget 
            timerState={timerState} 
            toggleTimer={toggleTimer} 
            resetTimer={resetTimer}
            onNavigateToPomodoro={() => setActiveItem(NavItemType.POMODORO)}
          />
      )}

      {/* Main Layout */}
      <div className="relative z-10 flex h-full min-h-screen flex-col pointer-events-none">
        
        {/* Top Bar */}
        <header className="fixed top-0 left-0 w-full p-6 flex justify-between items-start z-30 pointer-events-none">
          <button 
            onClick={() => setSidebarOpen(true)}
            className="pointer-events-auto p-3 rounded-xl bg-white/50 dark:bg-slate-800/50 backdrop-blur-md border border-white/60 dark:border-slate-700 text-brand-darkBlue dark:text-slate-200 hover:bg-white/80 dark:hover:bg-slate-700/80 hover:scale-105 transition-all shadow-sm group"
            aria-label="Open menu"
          >
            <Menu size={24} className="group-hover:text-brand-brown dark:group-hover:text-brand-blue transition-colors" />
          </button>
          
          <div className="pointer-events-auto mr-4 md:mr-8 mt-2">
             <AcrosticHeader isActive={activeItem === NavItemType.DASHBOARD} />
          </div>
        </header>

        {/* Content Area */}
        <main className="flex-1 flex flex-col relative overflow-y-auto pointer-events-none">
          {/* 
             Crucial Fix: Use pointer-events-none on the wrapper only when on Dashboard.
          */}
          <div className={activeItem === NavItemType.DASHBOARD ? "w-full h-full pointer-events-none" : "w-full h-full pointer-events-auto"}>
             {/* Wrap content in animation container */}
             <div key={activeItem} className="w-full h-full animate-in fade-in slide-in-from-bottom-4 duration-500 ease-out">
                {renderContent()}
             </div>
          </div>
        </main>
      </div>

      {/* Sidebar Overlay */}
      <Sidebar 
        isOpen={sidebarOpen} 
        onClose={() => setSidebarOpen(false)}
        activeItem={activeItem}
        onSelect={setActiveItem}
        isNightMode={isNightMode}
        toggleNightMode={toggleNightMode}
        onOpenSync={() => setIsSyncOpen(true)}
      />

      {/* Data Sync Modal */}
      <DataSync 
        isOpen={isSyncOpen}
        onClose={() => setIsSyncOpen(false)}
      />
    </div>
  );
};

export default App;
