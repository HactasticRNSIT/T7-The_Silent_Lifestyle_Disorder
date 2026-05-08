import React, { useState } from 'react';
import { Sliders, Moon, Wind, Activity, Droplet } from 'lucide-react';

const SliderControl = ({ label, icon: Icon, value, onChange, min, max, step, colorClass }) => (
  <div className="space-y-2">
    <div className="flex justify-between items-center text-sm font-bold text-slate-600">
      <div className="flex items-center space-x-2">
        <Icon size={16} className={colorClass} />
        <span>{label}</span>
      </div>
      <span className="tabular-nums bg-white/50 px-2 py-0.5 rounded shadow-sm">
        {value > 0 ? `+${value}` : value}
      </span>
    </div>
    <input 
      type="range" 
      min={min} max={max} step={step} 
      value={value} 
      onChange={(e) => onChange(Number(e.target.value))}
      className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-primary"
    />
  </div>
);

export function HealthSandbox({ onSimulate }) {
  const [modifiers, setModifiers] = useState({
    sleep: 0,
    stress: 0,
    activity: 0,
    hydration: 0,
  });

  const handleChange = (key, value) => {
    const newModifiers = { ...modifiers, [key]: value };
    setModifiers(newModifiers);
    onSimulate(newModifiers);
  };

  return (
    <div className="glass-panel p-6 h-full flex flex-col">
      <div className="flex items-center space-x-3 mb-8">
        <div className="p-2 bg-primary/10 rounded-lg">
          <Sliders className="text-primary" size={24} />
        </div>
        <div>
          <h3 className="text-sm font-bold text-slate-500 tracking-wider uppercase">Health Sandbox</h3>
          <p className="text-xs font-medium text-slate-400 mt-0.5">Simulate future health outcomes</p>
        </div>
      </div>
      
      <div className="space-y-6 flex-1 flex flex-col justify-center">
        <SliderControl 
          label="Sleep Quality" 
          icon={Moon} 
          value={modifiers.sleep} 
          onChange={(val) => handleChange('sleep', val)} 
          min={-5} max={5} step={1}
          colorClass="text-primary-light"
        />
        <SliderControl 
          label="Stress Level" 
          icon={Wind} 
          value={modifiers.stress} 
          onChange={(val) => handleChange('stress', val)} 
          min={-5} max={5} step={1}
          colorClass="text-warning"
        />
        <SliderControl 
          label="Physical Activity" 
          icon={Activity} 
          value={modifiers.activity} 
          onChange={(val) => handleChange('activity', val)} 
          min={-5} max={5} step={1}
          colorClass="text-success"
        />
        <SliderControl 
          label="Hydration" 
          icon={Droplet} 
          value={modifiers.hydration} 
          onChange={(val) => handleChange('hydration', val)} 
          min={-5} max={5} step={1}
          colorClass="text-accent-cyan"
        />
      </div>
    </div>
  );
}
