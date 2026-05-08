import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '../lib/utils';

export function BiologicalAgeCompass({ chronologicalAge, biologicalAge }) {
  const isAcceleratedAging = biologicalAge > chronologicalAge;

  // Calculate circumference for ring fill
  const radiusOuter = 70;
  const radiusInner = 50;
  const circumferenceOuter = 2 * Math.PI * radiusOuter;
  const circumferenceInner = 2 * Math.PI * radiusInner;

  // Calculate offset based on max age of say, 100
  const outerOffset = circumferenceOuter - (biologicalAge / 100) * circumferenceOuter;
  const innerOffset = circumferenceInner - (chronologicalAge / 100) * circumferenceInner;

  return (
    <div className="glass-panel p-6 flex flex-col items-center justify-center space-y-4 h-full">
      <h3 className="text-sm font-bold text-slate-500 tracking-wider uppercase">Biological Age Compass</h3>
      
      <div className="relative w-48 h-48 flex items-center justify-center">
        <svg className="absolute inset-0 w-full h-full transform -rotate-90 drop-shadow-md">
          {/* Outer Ring Background */}
          <circle cx="96" cy="96" r={radiusOuter} className="stroke-slate-200/50" strokeWidth="8" fill="none" />
          {/* Outer Ring Progress (Biological) */}
          <motion.circle 
            cx="96" cy="96" r={radiusOuter} 
            className={cn("transition-colors duration-1000", isAcceleratedAging ? "stroke-warning" : "stroke-success")} 
            strokeWidth="8" fill="none" strokeLinecap="round"
            strokeDasharray={circumferenceOuter}
            animate={{ strokeDashoffset: outerOffset }}
            transition={{ duration: 1, ease: "easeOut" }}
          />
          
          {/* Inner Ring Background */}
          <circle cx="96" cy="96" r={radiusInner} className="stroke-slate-200/50" strokeWidth="6" fill="none" />
          {/* Inner Ring Progress (Chronological) */}
          <motion.circle 
            cx="96" cy="96" r={radiusInner} 
            className="stroke-primary" 
            strokeWidth="6" fill="none" strokeLinecap="round"
            strokeDasharray={circumferenceInner}
            animate={{ strokeDashoffset: innerOffset }}
            transition={{ duration: 1, ease: "easeOut" }}
          />
        </svg>

        <div className="flex flex-col items-center text-center z-10">
          <motion.div 
            key={biologicalAge}
            initial={{ scale: 0.9, opacity: 0.5 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-4xl font-bold text-slate-800 tabular-nums"
          >
            {biologicalAge.toFixed(1)}
          </motion.div>
          <div className="text-[10px] text-slate-500 uppercase tracking-widest font-bold mt-1">Bio Age</div>
        </div>
      </div>

      <div className="flex justify-between w-full text-sm px-4 pt-4">
        <div className="flex flex-col items-center">
          <div className="w-3 h-3 rounded-full bg-primary mb-1 shadow-sm"></div>
          <span className="text-slate-600 font-semibold text-xs tracking-wide">CHRONO: {chronologicalAge}y</span>
        </div>
        <div className="flex flex-col items-center">
          <div className={cn("w-3 h-3 rounded-full mb-1 shadow-sm", isAcceleratedAging ? "bg-warning" : "bg-success")}></div>
          <span className="text-slate-600 font-semibold text-xs tracking-wide">BIO: {biologicalAge.toFixed(1)}y</span>
        </div>
      </div>
    </div>
  );
}
