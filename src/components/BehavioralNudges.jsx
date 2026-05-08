import React from 'react';
import { Bell, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export function BehavioralNudges({ data }) {
  const nudges = [];

  if (data.stress_index > 60) {
    nudges.push({
      id: 'stress_nudge',
      message: "It looks like your nervous system is working overtime. A short 5-minute breathing exercise could help reset your baseline."
    });
  } else if (data.recovery_score < 50) {
    nudges.push({
      id: 'recovery_nudge',
      message: "Your recovery is lower than usual today. Prioritizing an earlier bedtime tonight will support your body's restorative processes."
    });
  } else if (data.hrv > 60 && data.stress_index < 40) {
    nudges.push({
      id: 'prime_nudge',
      message: "You are in a prime state of recovery. This is an excellent window for deep, focused work or a more intense training session."
    });
  } else {
    nudges.push({
      id: 'default_nudge',
      message: "Your vitals are steady. Remember to stay hydrated and take brief movement breaks throughout your day."
    });
  }

  return (
    <div className="glass-panel p-6 bg-primary/5 border-primary/20 shadow-none">
      <div className="flex items-center space-x-3 mb-4">
        <div className="p-2 bg-primary/10 rounded-full">
          <Bell className="text-primary-dark" size={18} />
        </div>
        <h3 className="text-xs font-bold text-primary-dark tracking-wider uppercase">Smart Nudges</h3>
      </div>
      
      <div className="relative overflow-hidden h-[88px]">
        <AnimatePresence mode="wait">
          {nudges.map((nudge) => (
            <motion.div 
              key={nudge.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.5 }}
              className="absolute inset-0 flex flex-col justify-center"
            >
              <p className="text-slate-700 text-base leading-relaxed font-medium">
                "{nudge.message}"
              </p>
              <button className="mt-2 flex items-center space-x-1 text-sm font-bold text-primary hover:text-primary-dark transition-colors w-fit">
                <span>View Recommendation</span>
                <ArrowRight size={16} />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
