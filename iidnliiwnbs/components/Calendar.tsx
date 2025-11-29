import React, { useState, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, Plus, X, Clock, Repeat, Calendar as CalendarIcon, RotateCw, ArrowRight } from 'lucide-react';
import { CalendarEvent, RecurrenceType } from '../types';
import { APP_COLORS } from '../constants';

interface CalendarProps {
  events: CalendarEvent[];
  setEvents: React.Dispatch<React.SetStateAction<CalendarEvent[]>>;
}

// Mini Calendar Component for Date Picker Popup
const MiniCalendarPopup = ({ 
    selectedDate, 
    onSelect, 
    onClose, 
    minDate 
}: { 
    selectedDate: string | undefined, 
    onSelect: (date: string) => void, 
    onClose: () => void,
    minDate?: string
}) => {
    const [viewDate, setViewDate] = useState(selectedDate ? new Date(selectedDate + 'T00:00:00') : new Date());

    const getDaysInMonth = (date: Date) => {
        return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
    };

    const getFirstDayOfMonth = (date: Date) => {
        return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
    };

    const prevMonth = () => setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1));
    const nextMonth = () => setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1));

    const daysInMonth = getDaysInMonth(viewDate);
    const firstDay = getFirstDayOfMonth(viewDate);
    
    // Formatting helper
    const toIsoDate = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

    return (
        <div className="absolute top-full left-0 mt-2 bg-white dark:bg-slate-800 rounded-xl shadow-2xl border border-brand-blue/10 dark:border-slate-700 p-4 z-50 animate-in fade-in zoom-in-95 duration-200 w-[280px]">
            {/* Header */}
            <div className="flex justify-between items-center mb-3">
                <button onClick={(e) => { e.preventDefault(); prevMonth(); }} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full text-brand-blue dark:text-slate-400"><ChevronLeft size={16} /></button>
                <span className="font-serif font-bold text-brand-darkBlue dark:text-slate-200 text-sm">
                    {viewDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                </span>
                <button onClick={(e) => { e.preventDefault(); nextMonth(); }} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full text-brand-blue dark:text-slate-400"><ChevronRight size={16} /></button>
            </div>

            {/* Grid */}
            <div className="grid grid-cols-7 gap-1 text-center mb-1">
                 {['S','M','T','W','T','F','S'].map(d => (
                     <span key={d} className="text-[10px] font-bold text-slate-400 dark:text-slate-500">{d}</span>
                 ))}
            </div>
            <div className="grid grid-cols-7 gap-1">
                {Array.from({ length: firstDay }).map((_, i) => <div key={`empty-${i}`} />)}
                {Array.from({ length: daysInMonth }).map((_, i) => {
                    const day = i + 1;
                    const dateObj = new Date(viewDate.getFullYear(), viewDate.getMonth(), day);
                    const dateStr = toIsoDate(dateObj);
                    const isSelected = selectedDate === dateStr;
                    const isToday = toIsoDate(new Date()) === dateStr;
                    const isDisabled = minDate && dateStr < minDate;

                    return (
                        <button
                            key={day}
                            disabled={isDisabled}
                            onClick={(e) => { e.preventDefault(); onSelect(dateStr); }}
                            className={`
                                w-8 h-8 flex items-center justify-center rounded-lg text-xs font-medium transition-all
                                ${isDisabled ? 'opacity-30 cursor-not-allowed text-slate-400' : 'hover:bg-brand-blue/10 dark:hover:bg-slate-700'}
                                ${isSelected ? 'bg-brand-blue text-white shadow-md font-bold hover:bg-brand-blue dark:bg-brand-blue' : isToday ? 'text-brand-blue dark:text-brand-blue border border-brand-blue/30' : 'text-slate-600 dark:text-slate-300'}
                            `}
                        >
                            {day}
                        </button>
                    );
                })}
            </div>
            
            {/* Footer */}
            <div className="flex justify-between items-center mt-3 pt-3 border-t border-slate-100 dark:border-slate-700">
                 <button onClick={(e) => { e.preventDefault(); onClose(); }} className="text-xs text-slate-400 hover:text-red-400">Cancel</button>
            </div>
        </div>
    );
};

export const Calendar: React.FC<CalendarProps> = ({ events, setEvents }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'month' | 'week'>('month');
  
  // Creation Form State
  const [newEventTitle, setNewEventTitle] = useState('');
  const [newEventTime, setNewEventTime] = useState<string>(''); // HH:mm
  const [newEventRecurrence, setNewEventRecurrence] = useState<RecurrenceType>('none');
  const [newEventColor, setNewEventColor] = useState<string>('blue');
  
  // New: End Date & Recurrence End
  const [newEventEndDate, setNewEventEndDate] = useState<string>(''); // YYYY-MM-DD
  const [newEventRecurrenceEnds, setNewEventRecurrenceEnds] = useState<string>(''); // YYYY-MM-DD
  const [showEndDateInput, setShowEndDateInput] = useState(false);

  // Popups State
  const [isTimePickerOpen, setIsTimePickerOpen] = useState(false);
  const [isRecurrenceOpen, setIsRecurrenceOpen] = useState(false);
  const [isColorPickerOpen, setIsColorPickerOpen] = useState(false);
  const [isEndDatePickerOpen, setIsEndDatePickerOpen] = useState(false);
  const [isRecurEndDatePickerOpen, setIsRecurEndDatePickerOpen] = useState(false);

  // Clock State
  const [clockMode, setClockMode] = useState<'hours' | 'minutes'>('hours');
  const [clockPeriod, setClockPeriod] = useState<'AM' | 'PM'>('AM');

  // Reset form when date changes
  useEffect(() => {
      if (selectedDate) {
          setNewEventEndDate(selectedDate);
      }
  }, [selectedDate]);

  // Date Helpers
  const toIsoDate = (date: Date) => {
      return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  };

  const getWeekStart = (date: Date) => {
      const d = new Date(date);
      const day = d.getDay();
      const diff = d.getDate() - day;
      return new Date(d.setDate(diff));
  };

  const getWeekDays = (baseDate: Date) => {
      const start = getWeekStart(baseDate);
      const days = [];
      for (let i = 0; i < 7; i++) {
          const d = new Date(start);
          d.setDate(start.getDate() + i);
          days.push(d);
      }
      return days;
  };

  // Navigation
  const prevPeriod = () => {
    if (viewMode === 'month') {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
    } else {
        const d = new Date(currentDate);
        d.setDate(d.getDate() - 7);
        setCurrentDate(d);
    }
  };

  const nextPeriod = () => {
    if (viewMode === 'month') {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
    } else {
        const d = new Date(currentDate);
        d.setDate(d.getDate() + 7);
        setCurrentDate(d);
    }
  };

  const handleAddEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDate || !newEventTitle.trim()) return;
    
    // Validate Dates
    let finalEndDate: string | undefined = undefined;
    if (showEndDateInput && newEventEndDate && newEventEndDate >= selectedDate) {
        finalEndDate = newEventEndDate;
    }

    let finalRecurrenceEnds: string | undefined = undefined;
    if (newEventRecurrence !== 'none' && newEventRecurrenceEnds) {
        finalRecurrenceEnds = newEventRecurrenceEnds;
    }

    const newEvent: CalendarEvent = {
        id: Date.now().toString(),
        date: selectedDate,
        endDate: finalEndDate,
        title: newEventTitle,
        time: newEventTime || undefined,
        recurrence: newEventRecurrence,
        recurrenceEnds: finalRecurrenceEnds,
        color: newEventColor
    };
    
    setEvents([...events, newEvent]);
    
    // Reset Form
    setNewEventTitle('');
    setNewEventTime('');
    setNewEventRecurrence('none');
    setNewEventColor('blue');
    setNewEventEndDate(selectedDate);
    setNewEventRecurrenceEnds('');
    setShowEndDateInput(false);

    setIsTimePickerOpen(false);
    setIsRecurrenceOpen(false);
    setIsColorPickerOpen(false);
    setIsEndDatePickerOpen(false);
    setIsRecurEndDatePickerOpen(false);
  };

  const deleteEvent = (id: string) => {
    setEvents(events.filter(ev => ev.id !== id));
  };

  // Helper to check if an event occurs on a given date
  const isEventOnDate = (event: CalendarEvent, targetDateStr: string) => {
      const target = new Date(targetDateStr + 'T00:00:00');
      const start = new Date(event.date + 'T00:00:00');
      const end = event.endDate ? new Date(event.endDate + 'T00:00:00') : start;
      const recEnd = event.recurrenceEnds ? new Date(event.recurrenceEnds + 'T00:00:00') : null;

      // Global Bounds Check
      if (target < start) return false;
      if (recEnd && target > recEnd) return false;

      // 1. Non-Recurring Multi-day Logic
      if (event.recurrence === 'none') {
          return target >= start && target <= end;
      }

      // 2. Recurrence Logic
      switch (event.recurrence) {
          case 'daily':
              return true;
          case 'weekly':
              return target.getDay() === start.getDay();
          case 'monthly':
              return target.getDate() === start.getDate();
          case 'yearly':
              return target.getMonth() === start.getMonth() && target.getDate() === start.getDate();
          default:
              return false;
      }
  };

  const getRecurrenceLabel = (rec: RecurrenceType) => {
      if (rec === 'none') return 'Once';
      return rec.charAt(0).toUpperCase() + rec.slice(1);
  };

  const toggleViewMode = () => {
      setViewMode(prev => prev === 'month' ? 'week' : 'month');
  };

  const selectedDayEvents = selectedDate 
    ? events.filter(e => isEventOnDate(e, selectedDate)) 
    : [];

  // Month Grid Data
  const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay();

  // Title Logic
  const getHeaderTitle = () => {
      if (viewMode === 'month') {
          return currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
      } else {
          const weekStart = getWeekStart(currentDate);
          const weekEnd = new Date(weekStart);
          weekEnd.setDate(weekEnd.getDate() + 6);
          
          if (weekStart.getMonth() === weekEnd.getMonth()) {
              return `${weekStart.toLocaleDateString('en-US', { month: 'short' })} ${weekStart.getDate()} - ${weekEnd.getDate()}, ${weekEnd.getFullYear()}`;
          } else if (weekStart.getFullYear() === weekEnd.getFullYear()) {
              return `${weekStart.toLocaleDateString('en-US', { month: 'short' })} ${weekStart.getDate()} - ${weekEnd.toLocaleDateString('en-US', { month: 'short' })} ${weekEnd.getDate()}, ${weekEnd.getFullYear()}`;
          } else {
              return `${weekStart.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })} - ${weekEnd.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}`;
          }
      }
  };

  // Clock UI Logic
  const handleClockSelect = (val: number) => {
      let h = newEventTime ? parseInt(newEventTime.split(':')[0]) : 12;
      let m = newEventTime ? parseInt(newEventTime.split(':')[1]) : 0;
      
      // Sync period with current selection
      let currentPeriod = clockPeriod;
      if (newEventTime) {
          currentPeriod = h >= 12 ? 'PM' : 'AM';
      }

      if (clockMode === 'hours') {
          if (currentPeriod === 'PM' && val !== 12) h = val + 12;
          else if (currentPeriod === 'AM' && val === 12) h = 0;
          else h = val;
          setClockMode('minutes');
      } else {
          m = val;
      }

      setNewEventTime(`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`);
  };

  const toggleClockPeriod = () => {
      // If we have a time, derive current period from it to ensure sync
      let currentP = clockPeriod;
      if (newEventTime) {
          const h = parseInt(newEventTime.split(':')[0]);
          currentP = h >= 12 ? 'PM' : 'AM';
      }
      
      const newPeriod = currentP === 'AM' ? 'PM' : 'AM';
      setClockPeriod(newPeriod);
      
      if (newEventTime) {
          let [h, m] = newEventTime.split(':').map(Number);
          if (newPeriod === 'PM' && h < 12) h += 12;
          else if (newPeriod === 'AM' && h >= 12) h -= 12;
          setNewEventTime(`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`);
      }
  };

  const closeAllPopups = () => {
    setIsTimePickerOpen(false); 
    setIsRecurrenceOpen(false); 
    setIsColorPickerOpen(false);
    setIsEndDatePickerOpen(false);
    setIsRecurEndDatePickerOpen(false);
  }

  return (
    <div className="w-full h-full pt-24 px-6 max-w-6xl mx-auto flex flex-col lg:flex-row gap-8 pointer-events-auto pb-20">
        {/* Calendar Grid */}
        <div className="flex-1 bg-white/60 dark:bg-slate-800/60 backdrop-blur-md rounded-3xl shadow-sm border border-white dark:border-slate-700 p-6 md:p-10 flex flex-col transition-colors">
            <div className="flex justify-between items-center mb-6">
                <h2 className="font-serif text-2xl md:text-3xl font-bold text-brand-darkBlue dark:text-slate-200">
                    {getHeaderTitle()}
                </h2>
                <div className="flex gap-2">
                    <button onClick={prevPeriod} className="p-2 hover:bg-brand-blue/10 dark:hover:bg-slate-700 rounded-full text-brand-blue dark:text-slate-400 transition-colors"><ChevronLeft /></button>
                    <button onClick={nextPeriod} className="p-2 hover:bg-brand-blue/10 dark:hover:bg-slate-700 rounded-full text-brand-blue dark:text-slate-400 transition-colors"><ChevronRight /></button>
                </div>
            </div>

            {/* View Toggle / Header */}
            <div 
                onClick={toggleViewMode}
                title="Click to switch view"
                className="grid grid-cols-7 gap-2 md:gap-4 mb-4 text-center cursor-pointer hover:bg-brand-blue/5 dark:hover:bg-slate-700 p-2 rounded-xl transition-all group"
            >
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d, i) => (
                    <div key={d} className="flex flex-col items-center">
                        <span className="text-xs font-bold text-brand-brown dark:text-slate-500 uppercase tracking-widest group-hover:text-brand-blue dark:group-hover:text-brand-white transition-colors">{d}</span>
                        {/* Visual indicator */}
                        <div className="h-0.5 w-0 group-hover:w-4 bg-brand-blue/30 dark:bg-brand-blue/50 rounded-full mt-1 transition-all duration-300"></div>
                    </div>
                ))}
            </div>

            {/* Grid Content */}
            {viewMode === 'month' ? (
                <div className="grid grid-cols-7 gap-2 md:gap-4 animate-in fade-in zoom-in-95 duration-300">
                    {Array.from({ length: firstDayOfMonth }).map((_, i) => (
                        <div key={`empty-${i}`} className="aspect-square"></div>
                    ))}
                    {Array.from({ length: daysInMonth }).map((_, i) => {
                        const day = i + 1;
                        const dateObj = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
                        const dateStr = toIsoDate(dateObj);
                        
                        const dayEvents = events.filter(e => isEventOnDate(e, dateStr));
                        
                        const isToday = new Date().toDateString() === dateObj.toDateString();
                        const isSelected = selectedDate === dateStr;

                        return (
                            <div 
                                key={day}
                                onClick={() => {
                                    setSelectedDate(dateStr);
                                    setNewEventTitle('');
                                    setNewEventTime('');
                                    setNewEventRecurrence('none');
                                    setNewEventRecurrenceEnds('');
                                    setNewEventColor('blue');
                                    setShowEndDateInput(false);
                                    closeAllPopups();
                                }}
                                className={`aspect-square rounded-xl border flex flex-col items-center justify-start pt-2 cursor-pointer transition-all hover:scale-105 relative overflow-hidden ${
                                    isSelected 
                                        ? 'border-brand-blue bg-brand-blue/10 dark:bg-brand-blue/20' 
                                        : isToday 
                                            ? 'border-brand-brown bg-brand-brown/5 dark:border-brand-brown/50 dark:bg-brand-brown/10' 
                                            : 'border-white/50 dark:border-slate-700 bg-white/40 dark:bg-slate-800/40 hover:bg-white/80 dark:hover:bg-slate-700'
                                }`}
                            >
                                <span className={`text-sm font-bold ${isToday ? 'text-brand-brown dark:text-brand-blue' : 'text-slate-600 dark:text-slate-400'}`}>{day}</span>
                                <div className="mt-1 flex gap-1 flex-wrap justify-center px-1">
                                    {dayEvents.slice(0, 4).map((ev, idx) => {
                                        const color = APP_COLORS.find(c => c.id === (ev.color || 'blue')) || APP_COLORS[10];
                                        return (
                                            <div key={idx} className={`w-1.5 h-1.5 rounded-full ${color.dot}`}></div>
                                        );
                                    })}
                                    {dayEvents.length > 4 && <div className="w-1.5 h-1.5 rounded-full bg-slate-400"></div>}
                                </div>
                            </div>
                        );
                    })}
                </div>
            ) : (
                <div className="grid grid-cols-7 gap-2 md:gap-4 h-full flex-1 min-h-[400px] animate-in fade-in zoom-in-95 duration-300">
                     {getWeekDays(currentDate).map((date, i) => {
                         const dateStr = toIsoDate(date);
                         const dayEvents = events.filter(e => isEventOnDate(e, dateStr));
                         const isToday = new Date().toDateString() === date.toDateString();
                         const isSelected = selectedDate === dateStr;

                         return (
                            <div 
                                key={i}
                                onClick={() => {
                                    setSelectedDate(dateStr);
                                    setNewEventTitle('');
                                    setNewEventTime('');
                                    setNewEventRecurrence('none');
                                    setNewEventRecurrenceEnds('');
                                    setNewEventColor('blue');
                                    setShowEndDateInput(false);
                                    closeAllPopups();
                                }}
                                className={`rounded-xl border flex flex-col items-center py-2 cursor-pointer transition-all relative overflow-hidden ${
                                    isSelected 
                                        ? 'border-brand-blue bg-brand-blue/10 dark:bg-brand-blue/20 shadow-inner' 
                                        : isToday 
                                            ? 'border-brand-brown bg-brand-brown/5 dark:border-brand-brown/50 dark:bg-brand-brown/10' 
                                            : 'border-white/50 dark:border-slate-700 bg-white/40 dark:bg-slate-800/40 hover:bg-white/80 dark:hover:bg-slate-700'
                                }`}
                            >
                                <span className={`text-sm font-bold mb-2 ${isToday ? 'text-brand-brown dark:text-brand-blue' : 'text-slate-600 dark:text-slate-400'}`}>
                                    {date.getDate()}
                                </span>
                                
                                <div className="w-full px-1 flex flex-col gap-1 overflow-y-auto custom-scrollbar flex-1 max-h-[350px]">
                                    {dayEvents.length === 0 && <div className="flex-1"></div>}
                                    {dayEvents
                                        .sort((a, b) => (a.time || '23:59').localeCompare(b.time || '23:59'))
                                        .map((ev, idx) => {
                                            const color = APP_COLORS.find(c => c.id === (ev.color || 'blue')) || APP_COLORS[10];
                                            return (
                                                <div key={idx} className={`w-full p-1 rounded-md border text-[10px] truncate shadow-sm ${color.bg} ${color.border} ${color.text} dark:brightness-110`}>
                                                    {ev.time && <span className="font-bold opacity-80 block text-[9px]">{ev.time}</span>}
                                                    {ev.title}
                                                </div>
                                            );
                                        })}
                                </div>
                            </div>
                         );
                     })}
                </div>
            )}
        </div>

        {/* Event Sidebar */}
        <div className="w-full lg:w-96 bg-white/60 dark:bg-slate-800/60 backdrop-blur-md rounded-3xl border border-white dark:border-slate-700 p-6 flex flex-col h-[600px] lg:h-auto transition-colors">
            <h3 className="font-serif font-bold text-xl text-brand-darkBlue dark:text-slate-200 mb-4 flex items-center gap-2">
                <CalendarIcon size={20} className="text-brand-blue"/>
                {selectedDate ? new Date(selectedDate + 'T00:00').toLocaleDateString(undefined, {weekday: 'long', month:'short', day:'numeric'}) : 'Select a date'}
            </h3>

            {selectedDate ? (
                <>
                    {/* Event Creation Form */}
                    <div className="bg-white/50 dark:bg-slate-700/50 rounded-2xl p-4 border border-brand-blue/10 dark:border-slate-600 mb-6 space-y-3 relative z-20 transition-colors">
                         {/* Title */}
                         <div className="flex gap-2">
                            <input 
                                type="text" 
                                value={newEventTitle}
                                onChange={(e) => setNewEventTitle(e.target.value)}
                                className="flex-1 bg-white dark:bg-slate-800 border border-brand-blue/20 dark:border-slate-600 rounded-lg px-3 py-2 text-sm outline-none focus:border-brand-blue dark:text-slate-200 transition-colors"
                                placeholder="Event title..."
                            />
                         </div>

                         {/* End Date Input with Popup */}
                         {showEndDateInput && newEventRecurrence === 'none' && (
                            <div className="flex items-center gap-2 animate-in slide-in-from-top-2 fade-in relative">
                                <span className="text-xs text-brand-blue dark:text-brand-white font-bold uppercase w-12">Ends:</span>
                                
                                <button
                                    onClick={() => { setIsEndDatePickerOpen(!isEndDatePickerOpen); closeAllPopups(); setIsEndDatePickerOpen(!isEndDatePickerOpen); }}
                                    className="flex-1 bg-white dark:bg-slate-800 border border-brand-blue/20 dark:border-slate-600 rounded-lg px-2 py-1.5 text-xs text-slate-600 dark:text-slate-300 text-left flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-700"
                                >
                                    <span>{newEventEndDate ? new Date(newEventEndDate + 'T00:00').toLocaleDateString() : 'Select Date'}</span>
                                    <CalendarIcon size={12} className="opacity-50" />
                                </button>

                                {isEndDatePickerOpen && (
                                    <MiniCalendarPopup 
                                        selectedDate={newEventEndDate}
                                        onSelect={(date) => { setNewEventEndDate(date); setIsEndDatePickerOpen(false); }}
                                        onClose={() => setIsEndDatePickerOpen(false)}
                                        minDate={selectedDate}
                                    />
                                )}

                                <button onClick={() => setShowEndDateInput(false)} className="text-xs text-brand-blue hover:underline dark:text-slate-400">
                                    <X size={14}/>
                                </button>
                            </div>
                         )}

                         {/* Recurrence End Input with Popup */}
                         {newEventRecurrence !== 'none' && (
                             <div className="flex items-center gap-2 animate-in slide-in-from-top-2 fade-in relative">
                                <span className="text-xs text-brand-blue dark:text-brand-white font-bold uppercase w-12">Until:</span>
                                
                                <button
                                    onClick={() => { setIsRecurEndDatePickerOpen(!isRecurEndDatePickerOpen); closeAllPopups(); setIsRecurEndDatePickerOpen(!isRecurEndDatePickerOpen); }}
                                    className="flex-1 bg-white dark:bg-slate-800 border border-brand-blue/20 dark:border-slate-600 rounded-lg px-2 py-1.5 text-xs text-slate-600 dark:text-slate-300 text-left flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-700"
                                >
                                    <span>{newEventRecurrenceEnds ? new Date(newEventRecurrenceEnds + 'T00:00').toLocaleDateString() : 'Forever'}</span>
                                    <CalendarIcon size={12} className="opacity-50" />
                                </button>

                                {isRecurEndDatePickerOpen && (
                                    <MiniCalendarPopup 
                                        selectedDate={newEventRecurrenceEnds || undefined}
                                        onSelect={(date) => { setNewEventRecurrenceEnds(date); setIsRecurEndDatePickerOpen(false); }}
                                        onClose={() => setIsRecurEndDatePickerOpen(false)}
                                        minDate={selectedDate}
                                    />
                                )}
                             </div>
                         )}
                         
                         <div className="flex gap-2 items-center">
                             {/* Time Picker Trigger */}
                             <div className="relative flex-1">
                                 <button 
                                    type="button"
                                    onClick={() => { closeAllPopups(); setIsTimePickerOpen(!isTimePickerOpen); }}
                                    className={`w-full flex items-center gap-2 px-3 py-2 text-sm border rounded-lg transition-colors ${newEventTime ? 'text-brand-darkBlue bg-brand-blue/5 border-brand-blue/30 dark:text-brand-white dark:bg-slate-600 dark:border-slate-500' : 'text-slate-400 border-brand-blue/20 dark:border-slate-600 hover:bg-white dark:hover:bg-slate-700'}`}
                                 >
                                     <Clock size={14} />
                                     {newEventTime || "Set Time"}
                                 </button>
                                 
                                 {/* New Modern Clock Popup */}
                                 {isTimePickerOpen && (
                                    <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 bg-white/95 dark:bg-slate-800/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-brand-blue/10 dark:border-slate-700 p-4 z-50 animate-in fade-in zoom-in-95 duration-200 w-[280px] flex flex-col">
                                        
                                        {/* Header: Digital Clock Display with Tabs */}
                                        <div className="flex items-center justify-center gap-1 mb-4 p-2 bg-brand-blue/5 dark:bg-slate-700/50 rounded-xl border border-brand-blue/10 dark:border-slate-600">
                                            <button 
                                                onClick={() => setClockMode('hours')}
                                                className={`w-16 text-3xl font-serif font-bold p-1 rounded-lg text-center transition-all ${clockMode === 'hours' ? 'text-brand-darkBlue bg-white dark:bg-slate-600 dark:text-white shadow-sm ring-1 ring-black/5' : 'text-brand-blue/40 dark:text-slate-500 hover:text-brand-blue/60 dark:hover:text-slate-400'}`}
                                            >
                                                {newEventTime ? (parseInt(newEventTime.split(':')[0]) % 12 || 12) : '12'}
                                            </button>
                                            <span className="text-2xl font-bold text-brand-blue/30 dark:text-slate-600 pb-1">:</span>
                                            <button 
                                                onClick={() => setClockMode('minutes')}
                                                className={`w-16 text-3xl font-serif font-bold p-1 rounded-lg text-center transition-all ${clockMode === 'minutes' ? 'text-brand-darkBlue bg-white dark:bg-slate-600 dark:text-white shadow-sm ring-1 ring-black/5' : 'text-brand-blue/40 dark:text-slate-500 hover:text-brand-blue/60 dark:hover:text-slate-400'}`}
                                            >
                                                {newEventTime ? newEventTime.split(':')[1] : '00'}
                                            </button>
                                            
                                            {/* AM/PM Toggles */}
                                            <div className="flex flex-col gap-1 ml-2">
                                                {(() => {
                                                    const h = newEventTime ? parseInt(newEventTime.split(':')[0]) : 0;
                                                    const isPM = h >= 12;
                                                    const effectivePeriod = newEventTime ? (isPM ? 'PM' : 'AM') : clockPeriod;

                                                    return (
                                                        <>
                                                            <button 
                                                                onClick={() => { if(effectivePeriod !== 'AM') toggleClockPeriod(); }}
                                                                className={`text-[10px] font-bold px-2 py-1 rounded transition-colors ${effectivePeriod === 'AM' ? 'bg-brand-blue text-white shadow-sm' : 'text-brand-blue/40 dark:text-slate-500 hover:bg-brand-blue/10 dark:hover:bg-slate-600'}`}
                                                            >
                                                                AM
                                                            </button>
                                                            <button 
                                                                onClick={() => { if(effectivePeriod !== 'PM') toggleClockPeriod(); }}
                                                                className={`text-[10px] font-bold px-2 py-1 rounded transition-colors ${effectivePeriod === 'PM' ? 'bg-brand-brown text-white shadow-sm' : 'text-brand-blue/40 dark:text-slate-500 hover:bg-brand-blue/10 dark:hover:bg-slate-600'}`}
                                                            >
                                                                PM
                                                            </button>
                                                        </>
                                                    );
                                                })()}
                                            </div>
                                        </div>

                                        {/* Selection Grid */}
                                        <div className="grid grid-cols-4 gap-2 mb-2">
                                            {clockMode === 'hours' ? (
                                                // Hours 1-12
                                                [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(h => {
                                                     const currentH = newEventTime ? parseInt(newEventTime.split(':')[0]) : 12;
                                                     const displayH = currentH > 12 ? currentH - 12 : (currentH === 0 ? 12 : currentH);
                                                     const isSelected = displayH === h;
                                                     
                                                     return (
                                                        <button
                                                            key={h}
                                                            onClick={() => handleClockSelect(h)}
                                                            className={`h-10 rounded-lg text-sm font-bold transition-all ${isSelected ? 'bg-brand-blue text-white shadow-md transform scale-105' : 'bg-slate-50 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-brand-blue/10 dark:hover:bg-slate-600 hover:text-brand-blue'}`}
                                                        >
                                                            {h}
                                                        </button>
                                                     );
                                                })
                                            ) : (
                                                // Minutes 00-55
                                                [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55].map(m => {
                                                    const currentM = newEventTime ? parseInt(newEventTime.split(':')[1]) : 0;
                                                    const isSelected = currentM === m;
                                                    return (
                                                        <button
                                                            key={m}
                                                            onClick={() => handleClockSelect(m)}
                                                            className={`h-10 rounded-lg text-sm font-bold transition-all ${isSelected ? 'bg-brand-blue text-white shadow-md transform scale-105' : 'bg-slate-50 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-brand-blue/10 dark:hover:bg-slate-600 hover:text-brand-blue'}`}
                                                        >
                                                            {String(m).padStart(2, '0')}
                                                        </button>
                                                    );
                                                })
                                            )}
                                        </div>

                                        {/* Footer Actions */}
                                        <div className="flex justify-between items-center pt-3 border-t border-slate-100 dark:border-slate-700 mt-2">
                                             <button onClick={() => { setNewEventTime(''); setIsTimePickerOpen(false); }} className="text-xs font-medium text-slate-400 hover:text-red-400 transition-colors px-2 py-1">Clear</button>
                                             <button onClick={() => setIsTimePickerOpen(false)} className="text-xs font-bold text-white bg-brand-darkBlue hover:bg-brand-blue px-4 py-2 rounded-lg transition-colors shadow-sm">Done</button>
                                        </div>
                                    </div>
                                )}
                             </div>

                             {/* Recurrence Trigger */}
                             <div className="relative">
                                <button
                                    type="button"
                                    onClick={() => { closeAllPopups(); setIsRecurrenceOpen(!isRecurrenceOpen); }}
                                    className={`flex items-center justify-center p-2 border rounded-lg transition-colors ${newEventRecurrence !== 'none' ? 'bg-brand-blue text-white border-brand-blue' : 'text-slate-400 border-brand-blue/20 dark:border-slate-600 hover:bg-white dark:hover:bg-slate-700 hover:text-brand-blue'}`}
                                    title="Repeat"
                                >
                                    <Repeat size={16} />
                                </button>
                                {isRecurrenceOpen && (
                                    <div className="absolute top-full right-0 mt-2 w-48 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-brand-blue/10 dark:border-slate-700 py-1 z-50 animate-in fade-in zoom-in-95 duration-200">
                                        <div className="px-3 py-2 text-xs font-bold text-slate-400 uppercase tracking-wider border-b border-slate-50 dark:border-slate-700 mb-1">
                                            Repeats
                                        </div>
                                        {[
                                            { id: 'none', label: 'Does not repeat' },
                                            { id: 'daily', label: 'Daily' },
                                            { id: 'weekly', label: 'Weekly' },
                                            { id: 'monthly', label: 'Monthly' },
                                            { id: 'yearly', label: 'Yearly' },
                                        ].map((opt) => (
                                            <button
                                                key={opt.id}
                                                onClick={() => { 
                                                    setNewEventRecurrence(opt.id as RecurrenceType); 
                                                    if(opt.id !== 'none') {
                                                        // Reset multi-day end date if enabling recurrence
                                                        setShowEndDateInput(false);
                                                        setNewEventEndDate(selectedDate);
                                                    }
                                                    setIsRecurrenceOpen(false); 
                                                }}
                                                className={`w-full text-left px-4 py-2 text-sm hover:bg-brand-blue/5 dark:hover:bg-slate-700 transition-colors ${newEventRecurrence === opt.id ? 'text-brand-blue dark:text-brand-white font-bold bg-brand-blue/5 dark:bg-slate-700' : 'text-slate-600 dark:text-slate-300'}`}
                                            >
                                                {opt.label}
                                            </button>
                                        ))}
                                    </div>
                                )}
                             </div>

                             {/* Multi-day Trigger (Arrow Icon) - Only if no recurrence */}
                             {newEventRecurrence === 'none' && !showEndDateInput && (
                                <button
                                    type="button"
                                    onClick={() => setShowEndDateInput(true)}
                                    className="flex items-center justify-center p-2 border border-brand-blue/20 dark:border-slate-600 rounded-lg text-slate-400 hover:text-brand-blue hover:bg-white dark:hover:bg-slate-700"
                                    title="Multi-day event"
                                >
                                    <ArrowRight size={16} />
                                </button>
                             )}

                             {/* Color Picker Trigger */}
                             <div className="relative">
                                <button
                                    type="button"
                                    onClick={() => { closeAllPopups(); setIsColorPickerOpen(!isColorPickerOpen); }}
                                    className={`flex items-center justify-center p-2 border rounded-lg transition-colors border-brand-blue/20 dark:border-slate-600 hover:bg-white dark:hover:bg-slate-700`}
                                >
                                    <div className={`w-4 h-4 rounded-full ${APP_COLORS.find(c => c.id === newEventColor)?.dot}`}></div>
                                </button>
                                {isColorPickerOpen && (
                                    <div className="absolute top-full right-0 mt-2 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-brand-blue/10 dark:border-slate-700 p-2 z-50 animate-in fade-in zoom-in-95 duration-200 grid grid-cols-5 gap-2 w-64">
                                        {APP_COLORS.map(c => (
                                            <button
                                                key={c.id}
                                                onClick={() => { setNewEventColor(c.id); setIsColorPickerOpen(false); }}
                                                className={`w-8 h-8 rounded-full ${c.dot} border-2 transition-transform hover:scale-110 ${newEventColor === c.id ? 'border-brand-darkBlue scale-110' : 'border-transparent'} shadow-sm`}
                                                title={c.id}
                                            />
                                        ))}
                                    </div>
                                )}
                             </div>

                             {/* Add Button */}
                             <button 
                                onClick={handleAddEvent}
                                disabled={!newEventTitle.trim()}
                                className="bg-brand-blue disabled:opacity-50 disabled:cursor-not-allowed text-white p-2 rounded-lg hover:bg-brand-darkBlue transition-colors shadow-sm"
                            >
                                <Plus size={20} />
                            </button>
                         </div>
                         
                         {/* Selection Chips */}
                         <div className="flex gap-2 flex-wrap">
                            {newEventTime && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-brand-blue/10 dark:bg-slate-700 text-brand-blue dark:text-slate-200 text-xs font-bold">
                                    <Clock size={10} /> {newEventTime}
                                </span>
                            )}
                            {newEventRecurrence !== 'none' && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-purple-100 dark:bg-purple-900/40 text-purple-600 dark:text-purple-300 text-xs font-bold">
                                    <Repeat size={10} /> {getRecurrenceLabel(newEventRecurrence)}
                                </span>
                            )}
                            {showEndDateInput && newEventEndDate > selectedDate && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-orange-100 dark:bg-orange-900/40 text-orange-600 dark:text-orange-300 text-xs font-bold">
                                    <ArrowRight size={10} /> Until {new Date(newEventEndDate + 'T00:00').toLocaleDateString(undefined, {month:'short', day:'numeric'})}
                                </span>
                            )}
                         </div>
                    </div>

                    {/* Events List */}
                    <div className="flex-1 overflow-y-auto space-y-2 pr-2 custom-scrollbar">
                        {selectedDayEvents.length === 0 && (
                            <div className="text-center text-sm text-slate-400 italic mt-4">No events for this day.</div>
                        )}
                        {selectedDayEvents
                            .sort((a, b) => (a.time || '23:59').localeCompare(b.time || '23:59'))
                            .map(ev => {
                                const color = APP_COLORS.find(c => c.id === (ev.color || 'blue')) || APP_COLORS[10];
                                return (
                                    <div key={ev.id} className={`p-3 rounded-xl border flex justify-between items-start group shadow-sm hover:shadow-md transition-all ${color.bg} ${color.border} dark:bg-opacity-20 dark:border-opacity-20`}>
                                        <div>
                                            <div className="flex items-center gap-2 mb-0.5">
                                                {ev.time && (
                                                    <span className={`text-xs font-mono font-bold px-1.5 py-0.5 rounded bg-white/50 dark:bg-slate-900/30 ${color.text} dark:brightness-110`}>
                                                        {ev.time}
                                                    </span>
                                                )}
                                                {ev.recurrence !== 'none' && (
                                                    <RotateCw size={12} className={`${color.text} dark:brightness-110`} />
                                                )}
                                                {ev.endDate && ev.endDate > ev.date && (
                                                    <span className={`text-[10px] px-1.5 py-0.5 rounded bg-white/50 dark:bg-slate-900/30 font-bold ${color.text} dark:brightness-110`}>
                                                        Multi-day
                                                    </span>
                                                )}
                                            </div>
                                            <span className={`font-medium block leading-tight ${color.text} dark:brightness-110`}>{ev.title}</span>
                                            {ev.recurrence !== 'none' && (
                                                <span className={`text-[10px] mt-1 block opacity-70 ${color.text} dark:brightness-110`}>
                                                    {getRecurrenceLabel(ev.recurrence)}
                                                </span>
                                            )}
                                        </div>
                                        <button onClick={() => deleteEvent(ev.id)} className={`opacity-0 group-hover:opacity-100 p-1 transition-all hover:bg-white/50 dark:hover:bg-slate-900/30 rounded ${color.text} dark:brightness-110`}>
                                            <X size={16} />
                                        </button>
                                    </div>
                                );
                            })
                        }
                    </div>
                </>
            ) : (
                <div className="flex-1 flex items-center justify-center text-slate-400 italic text-sm text-center">
                    Pick a day to view or add events.
                </div>
            )}
        </div>
    </div>
  );
};