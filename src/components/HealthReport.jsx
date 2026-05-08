import React from 'react';
import { FileText, ChevronRight } from 'lucide-react';

export function HealthReport({ data }) {
  // Prefer backend wellness_score (weighted formula); fall back to local estimate
  const wellnessScore = data.wellness_score != null
    ? Math.round(data.wellness_score)
    : Math.round(100 - (data.burnout_risk * 0.5) - ((data.biological_age - 30) * 2));
  
  return (
    <div className="glass-panel p-6 relative overflow-hidden group hover:shadow-lg transition-all duration-300 cursor-pointer h-full flex flex-col justify-between">
      <div className="absolute -right-6 -top-6 w-32 h-32 bg-primary/5 rounded-full blur-2xl group-hover:bg-primary/10 transition-colors duration-500 pointer-events-none"></div>
      
      <div>
        <div className="flex items-center justify-between mb-6 relative z-10">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-white/80 shadow-sm rounded-lg">
              <FileText className="text-slate-700" size={20} />
            </div>
            <h3 className="text-sm font-bold text-slate-700 tracking-wider uppercase">Live Report</h3>
          </div>
          <ChevronRight className="text-slate-400 group-hover:text-primary transition-colors" />
        </div>
        
        <div className="grid grid-cols-2 gap-4 relative z-10">
          <div>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-1">Wellness Score</p>
            <p className="text-4xl font-black text-slate-800 tabular-nums tracking-tighter">{Math.max(0, wellnessScore)}<span className="text-lg text-slate-400 font-semibold tracking-normal">/100</span></p>
          </div>
          <div>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-1">Burnout Risk</p>
            <p className={`text-4xl font-black tabular-nums tracking-tighter ${data.burnout_risk > 60 ? 'text-warning' : 'text-slate-800'}`}>{data.burnout_risk}%</p>
          </div>
        </div>
      </div>
      
      <div className="mt-6 pt-5 border-t border-slate-200/60 flex justify-between items-center relative z-10">
         <div className="flex-1 pr-4">
           <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-2">Recovery Quality</p>
           <div className="flex items-center space-x-3">
              <div className="flex-1 bg-slate-200/80 rounded-full h-1.5 overflow-hidden">
                <div 
                  className={`h-1.5 rounded-full transition-all duration-1000 ${data.recovery_score < 50 ? 'bg-warning' : 'bg-success'}`} 
                  style={{ width: `${data.recovery_score}%` }}
                ></div>
              </div>
              <span className="text-sm font-bold text-slate-700 tabular-nums w-10 text-right">{data.recovery_score}%</span>
           </div>
         </div>
         <button className="text-xs font-bold text-white bg-primary px-4 py-2.5 rounded-lg shadow-sm hover:bg-primary-dark transition-all active:scale-95 whitespace-nowrap">
           View PDF
         </button>
      </div>
    </div>
  );
}
