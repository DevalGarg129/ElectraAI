import React, { useState, useEffect } from 'react';
import { Timer, Calendar } from 'lucide-react';

const ElectionCountdown = () => {
  const [timeLeft, setTimeLeft] = useState({});
  const electionDate = new Date('2026-11-03T00:00:00').getTime();

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date().getTime();
      const distance = electionDate - now;

      setTimeLeft({
        days: Math.floor(distance / (1000 * 60 * 60 * 24)),
        hours: Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
        minutes: Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((distance % (1000 * 60)) / 1000)
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [electionDate]);

  return (
    <div className="glass-panel p-6 rounded-[2rem] border-primary/10 shadow-lg relative overflow-hidden">
      <div className="absolute top-0 right-0 p-4 opacity-10">
        <Calendar size={60} className="text-primary" />
      </div>
      
      <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-primary mb-4 flex items-center gap-2">
        <Timer size={14} /> Election Countdown
      </h3>

      <div className="grid grid-cols-4 gap-2">
        {Object.entries(timeLeft).map(([unit, value]) => (
          <div key={unit} className="flex flex-col items-center bg-white/5 rounded-2xl py-3 border border-white/5">
            <span className="text-xl font-bold text-white">{value || 0}</span>
            <span className="text-[8px] uppercase text-slate-500 font-bold">{unit}</span>
          </div>
        ))}
      </div>
      
      <p className="mt-4 text-[10px] text-slate-500 text-center font-medium italic">
        General Election: Nov 3, 2026
      </p>
    </div>
  );
};

export default ElectionCountdown;
