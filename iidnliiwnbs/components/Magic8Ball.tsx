import React, { useState, useEffect } from 'react';
import { Stars, Zap, ArrowRight } from 'lucide-react';
import { MAGIC_8_BALL_ANSWERS } from '../constants';

export const Magic8Ball: React.FC = () => {
    const [question, setQuestion] = useState('');
    const [answer, setAnswer] = useState<string | null>(null);
    const [isRolling, setIsRolling] = useState(false);
    const [isRevealed, setIsRevealed] = useState(false);
    
    // For particle effects
    const [particles, setParticles] = useState<{id: number, x: number, y: number, size: number, delay: number}[]>([]);

    useEffect(() => {
        // Generate random static particles
        const newParticles = Array.from({ length: 20 }).map((_, i) => ({
            id: i,
            x: Math.random() * 100,
            y: Math.random() * 100,
            size: Math.random() * 4 + 2,
            delay: Math.random() * 2
        }));
        setParticles(newParticles);
    }, []);

    const handleRoll = (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        if (isRolling || !question.trim()) return;
        
        setIsRolling(true);
        setAnswer(null);
        setIsRevealed(false);

        // Animation timing
        setTimeout(() => {
            const randomAnswer = MAGIC_8_BALL_ANSWERS[Math.floor(Math.random() * MAGIC_8_BALL_ANSWERS.length)];
            setAnswer(randomAnswer);
            setIsRolling(false);
            
            // Short delay before reveal text fades in fully
            setTimeout(() => {
                setIsRevealed(true);
            }, 100);
        }, 1200); // 1.2s rolling duration
    };

    return (
        <div className="w-full h-full min-h-screen flex flex-col items-center justify-center relative overflow-hidden bg-brand-white dark:bg-slate-950 pointer-events-auto transition-colors duration-500">
            <style>{`
                @keyframes shake-hard {
                    0% { transform: translate(0, 0) rotate(0deg); }
                    10% { transform: translate(-10px, -10px) rotate(-5deg); }
                    20% { transform: translate(10px, 10px) rotate(5deg); }
                    30% { transform: translate(-10px, 10px) rotate(-5deg); }
                    40% { transform: translate(10px, -10px) rotate(5deg); }
                    50% { transform: translate(-5px, 5px) rotate(-2deg); }
                    60% { transform: translate(5px, -5px) rotate(2deg); }
                    70% { transform: translate(-2px, 2px) rotate(-1deg); }
                    100% { transform: translate(0, 0) rotate(0deg); }
                }
                @keyframes float-magical {
                    0%, 100% { transform: translateY(0px) scale(1); }
                    50% { transform: translateY(-15px) scale(1.02); }
                }
                @keyframes glow-pulse {
                    0%, 100% { box-shadow: 0 0 20px rgba(118, 150, 183, 0.2); }
                    50% { box-shadow: 0 0 50px rgba(118, 150, 183, 0.6); }
                }
            `}</style>

            {/* Background Atmosphere */}
            <div className="absolute inset-0 z-0 pointer-events-none opacity-30">
                <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-purple-200/40 dark:from-purple-900/20 via-transparent to-transparent"></div>
                {particles.map((p) => (
                    <div 
                        key={p.id}
                        className="absolute bg-brand-blue dark:bg-purple-500 rounded-full animate-pulse"
                        style={{
                            left: `${p.x}%`,
                            top: `${p.y}%`,
                            width: `${p.size}px`,
                            height: `${p.size}px`,
                            opacity: 0.4,
                            animationDelay: `${p.delay}s`,
                            animationDuration: '3s'
                        }}
                    />
                ))}
            </div>

            <div className="z-10 flex flex-col items-center gap-12 w-full max-w-lg px-6">
                <div className="text-center space-y-2">
                    <h2 className="font-serif text-4xl md:text-5xl font-bold text-brand-darkBlue dark:text-slate-100 flex items-center justify-center gap-3 transition-colors">
                        <Stars className="text-purple-400 dark:text-purple-500" size={32} />
                        Mystic Oracle
                        <Stars className="text-purple-400 dark:text-purple-500" size={32} />
                    </h2>
                    <p className="text-brand-blue/60 dark:text-slate-400 font-sans text-lg transition-colors">Focus on your question...</p>
                </div>

                {/* The 8 Ball Container */}
                <div 
                    className="relative group cursor-pointer" 
                    onClick={() => { if(question.trim()) handleRoll(); }}
                >
                    {/* Shadow underneath */}
                    <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 w-48 h-8 bg-black/20 dark:bg-black/50 rounded-[100%] blur-xl transition-all duration-300 group-hover:scale-110"></div>

                    {/* The Ball */}
                    <div 
                        className={`w-72 h-72 md:w-96 md:h-96 rounded-full relative shadow-2xl transition-all duration-500 flex items-center justify-center overflow-hidden
                            bg-[radial-gradient(circle_at_35%_35%,_#4b5563_0%,_#1f2937_30%,_#000000_100%)]
                        `}
                        style={{
                            animation: isRolling ? 'shake-hard 0.5s ease-in-out infinite' : 'float-magical 6s ease-in-out infinite',
                            boxShadow: isRolling ? '0 0 50px rgba(139, 92, 246, 0.5)' : '0 20px 50px -10px rgba(0,0,0,0.5)',
                        }}
                    >
                        {/* Shine Effect (Reflection) */}
                        <div className="absolute top-[15%] left-[15%] w-[40%] h-[30%] bg-gradient-to-br from-white/10 to-transparent rounded-full blur-xl pointer-events-none transform -rotate-45"></div>

                        {/* The Window (Inner Circle) */}
                        <div 
                            className={`w-40 h-40 md:w-48 md:h-48 rounded-full bg-indigo-950 border-4 border-slate-800 shadow-[inset_0_0_40px_rgba(0,0,0,1)] flex items-center justify-center relative transition-all duration-300 ${isRolling ? 'blur-sm opacity-80' : 'blur-0 opacity-100'}`}
                        >
                            {/* The Triangle (SVG) */}
                            <div className={`relative w-32 h-32 md:w-36 md:h-36 transition-all duration-700 ${isRevealed ? 'opacity-100 scale-100 rotate-0' : 'opacity-0 scale-50 rotate-180'}`}>
                                <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-lg filter">
                                    <polygon points="50,5 95,90 5,90" fill="#1e3a8a" className="stroke-indigo-400 stroke-2" />
                                </svg>
                                
                                {/* The Answer Text - Increased size */}
                                <div className="absolute inset-0 flex items-center justify-center pt-6 pb-2 px-4 text-center">
                                    <span className="text-indigo-100 text-[0.85rem] md:text-sm font-bold uppercase tracking-wide leading-none drop-shadow-md select-none">
                                        {answer}
                                    </span>
                                </div>
                            </div>

                            {/* "8" Number for when idle/initially loaded */}
                            {!answer && !isRolling && (
                                <div className="absolute inset-0 flex items-center justify-center opacity-20 pointer-events-none">
                                    <span className="font-serif text-8xl text-indigo-400/30">8</span>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Input Area */}
                <form 
                    onSubmit={handleRoll}
                    className="w-full relative group"
                >
                    <div className="absolute inset-0 bg-brand-blue/20 dark:bg-purple-500/10 rounded-2xl blur-lg opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                    <div className="relative flex items-center bg-white dark:bg-slate-900 rounded-2xl border border-brand-blue/20 dark:border-slate-700 shadow-lg p-2 transition-all focus-within:ring-2 focus-within:ring-brand-blue/20 dark:focus-within:ring-slate-600 focus-within:border-brand-blue/40 dark:focus-within:border-slate-500">
                        <input
                            type="text"
                            value={question}
                            onChange={(e) => setQuestion(e.target.value)}
                            placeholder="Type your yes/no question..."
                            disabled={isRolling}
                            className="flex-1 bg-transparent border-none outline-none px-4 py-3 text-lg text-brand-darkBlue dark:text-slate-100 placeholder:text-brand-blue/30 dark:placeholder:text-slate-500 font-medium disabled:opacity-50 transition-colors"
                        />
                        <button 
                            type="submit"
                            disabled={isRolling || !question.trim()}
                            className="p-3 bg-brand-darkBlue dark:bg-slate-700 text-white rounded-xl hover:bg-brand-blue dark:hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md hover:shadow-lg hover:scale-105 active:scale-95"
                        >
                            {isRolling ? <Zap size={20} className="animate-pulse" /> : <ArrowRight size={20} />}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};