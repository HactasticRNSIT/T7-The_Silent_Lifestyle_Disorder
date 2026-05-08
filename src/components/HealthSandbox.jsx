import React from 'react';
import { motion } from 'framer-motion';
import { User, Ruler, Weight, Calendar, Activity } from 'lucide-react';

const InputField = ({ label, icon: Icon, value, onChange, unit, min, max, step = 1, colorClass }) => (
  <motion.div
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.4 }}
    className="group"
  >
    <label className="flex items-center space-x-2 text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">
      <Icon size={14} className={colorClass} />
      <span>{label}</span>
    </label>
    <div className="relative">
      <input
        type="number"
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        min={min}
        max={max}
        step={step}
        className="w-full bg-white/60 backdrop-blur-md border border-white/70 rounded-xl px-4 py-3 text-lg font-bold text-slate-800 tabular-nums tracking-tight shadow-sm outline-none transition-all duration-300 focus:ring-2 focus:ring-primary/30 focus:border-primary/50 focus:bg-white/80 hover:border-slate-300/80 placeholder:text-slate-300"
        placeholder="—"
      />
      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 uppercase tracking-widest pointer-events-none">
        {unit}
      </span>
    </div>
  </motion.div>
);

export function HealthSandbox({ profile, onProfileChange }) {
  const { height, weight, chronologicalAge } = profile;

  // Derived BMI
  const bmi = height > 0 && weight > 0
    ? (weight / ((height / 100) ** 2)).toFixed(1)
    : '—';

  const bmiCategory = (val) => {
    const n = parseFloat(val);
    if (isNaN(n)) return { label: 'Enter data', color: 'text-slate-400' };
    if (n < 18.5) return { label: 'Underweight', color: 'text-accent-cyan' };
    if (n < 25) return { label: 'Healthy', color: 'text-success' };
    if (n < 30) return { label: 'Overweight', color: 'text-warning' };
    return { label: 'Obese', color: 'text-red-500' };
  };

  const cat = bmiCategory(bmi);

  return (
    <div className="glass-panel p-6 h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center space-x-3 mb-8">
        <div className="p-2.5 bg-gradient-to-br from-primary/15 to-accent-cyan/10 rounded-xl shadow-sm">
          <User className="text-primary" size={22} />
        </div>
        <div>
          <h3 className="text-sm font-bold text-slate-500 tracking-wider uppercase">Patient Profile</h3>
          <p className="text-xs font-medium text-slate-400 mt-0.5">Biometric input parameters</p>
        </div>
      </div>

      {/* Input Fields */}
      <div className="space-y-5 flex-1 flex flex-col justify-center">
        <InputField
          label="Height"
          icon={Ruler}
          value={height}
          onChange={(val) => onProfileChange({ ...profile, height: val })}
          unit="cm"
          min={100}
          max={250}
          colorClass="text-accent-electric"
        />
        <InputField
          label="Weight"
          icon={Weight}
          value={weight}
          onChange={(val) => onProfileChange({ ...profile, weight: val })}
          unit="kg"
          min={30}
          max={250}
          colorClass="text-success"
        />
        <InputField
          label="Chronological Age"
          icon={Calendar}
          value={chronologicalAge}
          onChange={(val) => onProfileChange({ ...profile, chronologicalAge: val })}
          unit="yrs"
          min={10}
          max={120}
          colorClass="text-primary"
        />
      </div>

      {/* Derived BMI Readout */}
      <motion.div
        layout
        className="mt-6 pt-5 border-t border-slate-200/50"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="p-1.5 bg-white/70 rounded-lg shadow-sm">
              <Activity size={14} className="text-slate-500" />
            </div>
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Derived BMI</span>
          </div>
          <div className="flex items-baseline space-x-2">
            <motion.span
              key={bmi}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-2xl font-black text-slate-800 tabular-nums tracking-tighter"
            >
              {bmi}
            </motion.span>
            <span className={`text-xs font-bold ${cat.color}`}>{cat.label}</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
