import React, { useState, useEffect } from 'react';
import { ArrowRight, Cloud, Search, ChevronDown, RefreshCw, Calendar as CalendarIcon, CheckSquare } from 'lucide-react';
import { GREETINGS, MOODS } from '../constants';
import { CalendarEvent, NavItemType, DashboardProps } from '../types';

export const Dashboard: React.FC<DashboardProps> = ({ 
  focusTimeMinutes, 
  tasksCompleted, 
  mood, 
  setMood,
  events,
  onNavigate,
  onStartChat
}) => {
  const [time, setTime] = useState<string>('');
  const [date, setDate] = useState<string>('');
  const [greeting, setGreeting] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');
  const [weather, setWeather] = useState<{temp: number, desc: string} | null>(null);
  const [loadingWeather, setLoadingWeather] = useState(true);
  const [isMoodOpen, setIsMoodOpen] = useState(false);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
      setDate(now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' }));
    };

    updateTime();
    setGreeting(GREETINGS[Math.floor(Math.random() * GREETINGS.length)]);

    const timer = setInterval(updateTime, 1000 * 60);

    // Weather Fetching (Maringá, PR)
    const fetchWeather = async () => {
      try {
        setLoadingWeather(true);
        const res = await fetch('https://api.open-meteo.com/v1/forecast?latitude=-23.42&longitude=-51.93&current=temperature_2m,weather_code');
        
        if (!res.ok) {
            throw new Error('Weather API unavailable');
        }

        const data = await res.json();
        if (data.current) {
          setWeather({
            temp: Math.round(data.current.temperature_2m),
            desc: getWeatherDesc(data.current.weather_code)
          });
        }
      } catch (e) {
        // Silently fail or log debug
        console.debug("Weather fetch failed, using fallback.");
        setWeather({ temp: 24, desc: "Sunny" }); // Fallback
      } finally {
        setLoadingWeather(false);
      }
    };

    fetchWeather();
    
    return () => clearInterval(timer);
  }, []);

  const getWeatherDesc = (code: number) => {
    if (code === 0) return "Clear Sky";
    if (code >= 1 && code <= 3) return "Partly Cloudy";
    if (code >= 45 && code <= 48) return "Foggy";
    if (code >= 51 && code <= 67) return "Rainy";
    if (code >= 95) return "Thunderstorm";
    return "Variable";
  }

  // Format focus time
  const hours = Math.floor(focusTimeMinutes / 60);
  const mins = focusTimeMinutes % 60;
  const timeString = hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;

  // Get next upcoming event logic handles recurrences simplistically for dashboard
  // For a robust dashboard, we would need the same recurrence logic as Calendar.tsx
  // This version finds the next discrete event
  const getUpcomingEvent = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayStr = today.toISOString().split('T')[0];
    
    // Sort events by date
    const futureEvents = events
      .filter(e => e.date >= todayStr)
      .sort((a, b) => a.date.localeCompare(b.date));
      
    if (futureEvents.length > 0) {
      const evt = futureEvents[0];
      const isToday = evt.date === todayStr;
      return {
        title: evt.title,
        date: isToday ? 'Today' : new Date(evt.date + 'T00:00').toLocaleDateString(undefined, {month: 'short', day:'numeric'})
      };
    }
    return null;
  };

  const upcoming = getUpcomingEvent();

  const handleSearchSubmit = () => {
    if (searchQuery.trim()) {
        onStartChat(searchQuery);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
        handleSearchSubmit();
    }
  };

  return (
    // pointer-events-none on container to let clicks pass through to background blobs
    <div className="w-full max-w-6xl mx-auto px-6 lg:px-8 py-16 md:py-24 flex flex-col h-full justify-center relative z-20 pointer-events-none select-none">
      
      {/* Weather/Status Pill - Pointer events none (Clickthrough) */}
      <div className="self-start md:self-center mb-10 animate-float pointer-events-none">
        <div className="flex items-center gap-3 px-5 py-2.5 bg-white/40 dark:bg-slate-800/40 backdrop-blur-md rounded-full border border-white/50 dark:border-slate-700 text-brand-blue dark:text-slate-200 shadow-sm hover:shadow-md transition-all">
          {loadingWeather ? (
            <RefreshCw size={16} className="animate-spin text-brand-blue dark:text-slate-200" />
          ) : (
            <>
              <Cloud size={16} className="text-brand-blue dark:text-slate-200" />
              <span className="text-sm font-semibold tracking-wide">Maringá, PR • {weather?.temp}°C</span>
            </>
          )}
        </div>
      </div>

      {/* Main Greeting - Pointer events none (Clickthrough) */}
      <div className="text-left md:text-center mb-16 space-y-6 pointer-events-none select-none">
        <h1 className="font-serif text-6xl md:text-8xl text-brand-darkBlue dark:text-white tracking-tight leading-none cursor-default transition-colors duration-300 drop-shadow-sm">
          {time}
        </h1>
        <h2 className="font-sans text-xl md:text-2xl text-brand-brown dark:text-slate-300 font-medium cursor-default transition-colors duration-300">
          {date}
        </h2>
        <p className="font-serif text-xl md:text-2xl text-brand-blue dark:text-slate-400 italic opacity-90 mt-6 max-w-3xl mx-auto cursor-default transition-colors duration-300 leading-relaxed">
          "{greeting}"
        </p>
      </div>

      {/* Quick Focus Input - Pointer events auto (Interactable) */}
      <div className="max-w-2xl w-full mx-auto relative group z-30 pointer-events-auto mb-20">
        <div className="absolute inset-0 bg-brand-blue/20 dark:bg-brand-blue/10 rounded-2xl blur-2xl group-hover:bg-brand-blue/30 dark:group-hover:bg-brand-blue/20 transition-all duration-700"></div>
        <div className="relative bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-2xl shadow-xl border border-white/80 dark:border-slate-600 p-2 pl-6 flex items-center transition-transform duration-300 hover:scale-[1.01]">
           <Search className="text-brand-brown dark:text-slate-400 w-6 h-6" />
           <input 
            type="text"
            placeholder="What is your main focus today?"
            className="w-full bg-transparent border-none outline-none px-4 py-4 text-xl text-brand-darkBlue dark:text-white placeholder:text-brand-blue/50 dark:placeholder:text-slate-500 font-sans select-text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={handleKeyDown}
           />
           <button 
             onClick={handleSearchSubmit}
             className="bg-brand-blue dark:bg-slate-700 text-white p-4 rounded-xl hover:bg-brand-darkBlue dark:hover:bg-slate-600 transition-colors shadow-lg hover:shadow-xl"
           >
             <ArrowRight size={22} />
           </button>
        </div>
      </div>

      {/* Quick Stats Grid - Pointer events auto (Interactable) */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8 max-w-6xl mx-auto w-full z-20 pointer-events-auto">
         
         {/* Focus Time */}
         <div className="flex flex-col items-center p-6 rounded-3xl bg-white/40 dark:bg-slate-800/40 border border-white/60 dark:border-slate-700 hover:bg-white/60 dark:hover:bg-slate-800/60 transition-all cursor-default group backdrop-blur-md shadow-sm hover:shadow-xl hover:-translate-y-1 duration-300">
           <span className="text-brand-blue/80 dark:text-slate-400 text-xs font-bold uppercase tracking-widest mb-2">Focus Time</span>
           <span className="text-brand-brown dark:text-slate-200 text-2xl font-serif font-bold group-hover:scale-110 transition-transform">{timeString}</span>
         </div>

         {/* Tasks Link */}
         <button 
           onClick={() => onNavigate(NavItemType.CHECKLISTS)}
           className="flex flex-col items-center p-6 rounded-3xl bg-white/40 dark:bg-slate-800/40 border border-white/60 dark:border-slate-700 hover:bg-white/70 dark:hover:bg-slate-800/60 hover:border-brand-blue/30 transition-all cursor-pointer group backdrop-blur-md shadow-sm hover:shadow-xl hover:-translate-y-1 duration-300"
         >
           <div className="flex items-center gap-2 mb-2">
             <span className="text-brand-blue/80 dark:text-slate-400 text-xs font-bold uppercase tracking-widest">Tasks Done</span>
             <CheckSquare size={14} className="text-brand-blue/50 dark:text-slate-500 group-hover:text-brand-blue dark:group-hover:text-brand-white transition-colors" />
           </div>
           <span className="text-brand-brown dark:text-slate-200 text-2xl font-serif font-bold group-hover:scale-110 transition-transform">{tasksCompleted}</span>
         </button>

         {/* Calendar Link */}
         <button
            onClick={() => onNavigate(NavItemType.CALENDAR)}
            className="flex flex-col items-center p-6 rounded-3xl bg-white/40 dark:bg-slate-800/40 border border-white/60 dark:border-slate-700 hover:bg-white/70 dark:hover:bg-slate-800/60 hover:border-brand-blue/30 transition-all cursor-pointer group backdrop-blur-md shadow-sm hover:shadow-xl hover:-translate-y-1 duration-300"
         >
           <div className="flex items-center gap-2 mb-2">
             <span className="text-brand-blue/80 dark:text-slate-400 text-xs font-bold uppercase tracking-widest">Upcoming</span>
             <CalendarIcon size={14} className="text-brand-blue/50 dark:text-slate-500 group-hover:text-brand-blue dark:group-hover:text-brand-white transition-colors" />
           </div>
           {upcoming ? (
             <div className="flex flex-col items-center w-full">
                <span className="text-brand-brown dark:text-slate-200 text-xl font-serif font-bold leading-tight truncate w-full text-center px-2">{upcoming.title}</span>
                <span className="text-xs text-brand-blue/60 dark:text-slate-500 mt-1 font-medium">{upcoming.date}</span>
             </div>
           ) : (
             <span className="text-brand-brown/50 dark:text-slate-600 text-xl font-serif italic">Free</span>
           )}
         </button>

         {/* Interactive Mood Tile */}
         <div className="relative group pointer-events-auto h-full">
           <button 
             onClick={() => setIsMoodOpen(!isMoodOpen)}
             className="w-full h-full flex flex-col items-center p-6 rounded-3xl bg-white/40 dark:bg-slate-800/40 border border-white/60 dark:border-slate-700 hover:bg-white/60 dark:hover:bg-slate-800/50 transition-all cursor-pointer backdrop-blur-md shadow-sm hover:shadow-xl hover:-translate-y-1 duration-300"
           >
             <span className="text-brand-blue/80 dark:text-slate-400 text-xs font-bold uppercase tracking-widest flex items-center gap-1 mb-2">
               Mood <ChevronDown size={14} />
             </span>
             <span className="text-brand-brown dark:text-slate-200 text-2xl font-serif font-bold">{mood}</span>
           </button>

           {isMoodOpen && (
             <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-3 w-40 bg-white/95 dark:bg-slate-800/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-brand-blue/10 dark:border-slate-600 overflow-hidden z-50 animate-in slide-in-from-bottom-2 fade-in duration-200">
               {MOODS.map((m) => (
                 <button
                   key={m.label}
                   onClick={() => {
                     setMood(m.label);
                     setIsMoodOpen(false);
                   }}
                   className={`w-full text-left px-5 py-3 text-sm hover:bg-brand-blue/5 dark:hover:bg-slate-700 transition-colors ${mood === m.label ? 'font-bold text-brand-blue dark:text-brand-white bg-brand-blue/5 dark:bg-slate-700/50' : 'text-slate-600 dark:text-slate-300'}`}
                 >
                   {m.label}
                 </button>
               ))}
             </div>
           )}
         </div>
      </div>
    </div>
  );
};
