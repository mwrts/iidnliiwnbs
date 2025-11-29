import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, X, GripHorizontal } from 'lucide-react';
import { DraggableTimerWidgetProps } from '../types';

export const DraggableTimerWidget: React.FC<DraggableTimerWidgetProps> = ({
  timerState,
  toggleTimer,
  resetTimer,
  onNavigateToPomodoro
}) => {
  const [position, setPosition] = useState({ x: window.innerWidth - 280, y: window.innerHeight - 100 });
  const [isDragging, setIsDragging] = useState(false);
  const dragRef = useRef<{ startX: number; startY: number; initialX: number; initialY: number } | null>(null);
  
  // Ensure widget stays within bounds on resize
  useEffect(() => {
      const handleResize = () => {
          setPosition(prev => ({
              x: Math.min(prev.x, window.innerWidth - 220),
              y: Math.min(prev.y, window.innerHeight - 80)
          }));
      };
      window.addEventListener('resize', handleResize);
      return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return; // Only left click
    e.preventDefault();
    setIsDragging(true);
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      initialX: position.x,
      initialY: position.y
    };
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging || !dragRef.current) return;
      
      const dx = e.clientX - dragRef.current.startX;
      const dy = e.clientY - dragRef.current.startY;
      
      setPosition({
        x: dragRef.current.initialX + dx,
        y: dragRef.current.initialY + dy
      });
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      dragRef.current = null;
    };

    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Only show if the timer has been interacted with (not full initial time) or is active
  const shouldShow = timerState.isActive || timerState.timeLeft !== timerState.initialTime;

  if (!shouldShow) return null;

  return (
    <div 
      className="fixed z-50 pointer-events-auto"
      style={{ 
        left: position.x, 
        top: position.y,
        touchAction: 'none'
      }}
    >
      <div className={`
        flex items-center gap-3 p-3 rounded-2xl shadow-xl border border-white/50 backdrop-blur-md transition-all
        ${timerState.mode === 'FOCUS' ? 'bg-brand-blue/90 text-white' : 'bg-brand-brown/90 text-white'}
        ${isDragging ? 'cursor-grabbing scale-105' : 'cursor-grab'}
      `}>
        
        {/* Drag Handle */}
        <div 
            onMouseDown={handleMouseDown}
            className="cursor-grab active:cursor-grabbing p-1 hover:bg-white/20 rounded-md"
        >
            <GripHorizontal size={16} />
        </div>

        <div onClick={onNavigateToPomodoro} className="flex flex-col cursor-pointer select-none">
            <span className="text-xs font-bold opacity-80 uppercase tracking-wider">{timerState.mode}</span>
            <span className="font-serif text-xl font-bold leading-none">
                {formatTime(timerState.timeLeft)}
            </span>
        </div>

        <div className="h-8 w-px bg-white/20 mx-1"></div>

        <div className="flex items-center gap-1">
            <button 
                onClick={toggleTimer}
                className="p-2 hover:bg-white/20 rounded-xl transition-colors"
            >
                {timerState.isActive ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" />}
            </button>
            <button 
                onClick={resetTimer}
                className="p-2 hover:bg-white/20 rounded-xl transition-colors"
            >
                <RotateCcw size={18} />
            </button>
        </div>
      </div>
    </div>
  );
};