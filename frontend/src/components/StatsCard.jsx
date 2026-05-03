import React from 'react';
import { motion } from 'framer-motion';

const StatsCard = ({ title, value, subValue, icon: Icon, color = 'primary' }) => {
  return (
    <div className="glass-panel p-6 rounded-[2rem] border-white/5 shadow-xl flex items-center gap-5 hover:border-primary/30 transition-all group">
      <div className={`w-14 h-14 rounded-2xl bg-${color}/10 flex items-center justify-center border border-${color}/20 group-hover:scale-110 transition-transform`}>
        <Icon size={24} className={`text-${color}`} />
      </div>
      <div>
        <h4 className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-1">{title}</h4>
        <div className="flex items-baseline gap-2">
          <span className="text-xl font-bold text-white">{value}</span>
          {subValue && <span className="text-[10px] text-slate-500 font-medium">{subValue}</span>}
        </div>
      </div>
    </div>
  );
};

export default StatsCard;
