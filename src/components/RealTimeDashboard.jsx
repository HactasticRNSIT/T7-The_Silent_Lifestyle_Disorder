import React from 'react';
import { LineChart, Line, ResponsiveContainer, YAxis } from 'recharts';
import { Activity, Heart, Thermometer, Wind } from 'lucide-react';

const MetricCard = ({ title, value, unit, icon: Icon, data, dataKey, colorClass, strokeColor }) => (
  <div className="glass-card p-5 flex flex-col h-36 relative overflow-hidden group hover:shadow-md hover:border-white/80">
    <div className="flex justify-between items-start z-10">
      <div className="flex items-center space-x-2 text-slate-500">
        <div className={`p-2 rounded-lg bg-white/80 shadow-sm ${colorClass}`}>
          <Icon size={18} />
        </div>
        <span className="text-xs font-bold uppercase tracking-wider">{title}</span>
      </div>
    </div>
    <div className="mt-3 z-10 flex items-baseline space-x-1 pl-1">
      <span className="text-3xl font-bold text-slate-800 tabular-nums tracking-tight">{value}</span>
      <span className="text-sm text-slate-500 font-semibold">{unit}</span>
    </div>
    
    <div className="absolute bottom-0 left-0 right-0 h-16 opacity-30 group-hover:opacity-60 transition-opacity duration-500">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <YAxis domain={['auto', 'auto']} hide />
          <Line type="monotone" dataKey={dataKey} stroke={strokeColor} strokeWidth={2.5} dot={false} isAnimationActive={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  </div>
);

export function RealTimeDashboard({ currentData, historyData }) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 w-full">
      <MetricCard 
        title="Heart Rate" 
        value={currentData.heart_rate} 
        unit="bpm" 
        icon={Heart} 
        data={historyData} 
        dataKey="heart_rate" 
        colorClass="text-accent-electric"
        strokeColor="#3B82F6"
      />
      <MetricCard 
        title="HRV" 
        value={currentData.hrv} 
        unit="ms" 
        icon={Activity} 
        data={historyData} 
        dataKey="hrv" 
        colorClass="text-success"
        strokeColor="#28A745"
      />
      <MetricCard 
        title="Skin Temp" 
        value={currentData.skin_temp} 
        unit="°C" 
        icon={Thermometer} 
        data={historyData} 
        dataKey="skin_temp" 
        colorClass="text-warning"
        strokeColor="#F59E0B"
      />
      <MetricCard 
        title="Stress" 
        value={currentData.stress_index} 
        unit="/100" 
        icon={Wind} 
        data={historyData} 
        dataKey="stress_index" 
        colorClass="text-primary"
        strokeColor="#0057B7"
      />
    </div>
  );
}
