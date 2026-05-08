import React from 'react';
import { LineChart, Line, ResponsiveContainer, YAxis } from 'recharts';
import { Activity, Heart, Thermometer, Wind, Droplets, Moon, Gauge } from 'lucide-react';
import { motion } from 'framer-motion';

// ─── Standard metric card ─────────────────────────────────────────────────────
const MetricCard = ({
  title, value, unit, icon: Icon,
  data, dataKey, colorClass, strokeColor,
  badge, badgeColor,
  baseline,          // e.g. "60–100 bpm"
  isAlert,           // true → tint background amber/red
}) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.4 }}
    className={`glass-card p-5 flex flex-col h-40 relative overflow-hidden group hover:shadow-md hover:border-white/80 ${isAlert ? 'border-amber-300/60' : ''}`}
  >
    {/* Top row: icon + title + optional badge */}
    <div className="flex justify-between items-start z-10">
      <div className="flex items-center space-x-2 text-slate-500">
        <div className={`p-2 rounded-lg bg-white/80 shadow-sm ${colorClass}`}>
          <Icon size={18} />
        </div>
        <span className="text-xs font-bold uppercase tracking-wider">{title}</span>
      </div>
      {badge && (
        <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${badgeColor}`}>
          {badge}
        </span>
      )}
    </div>

    {/* Value */}
    <div className="mt-2 z-10 flex items-baseline space-x-1 pl-1">
      <span className="text-3xl font-bold text-slate-800 tabular-nums tracking-tight">{value}</span>
      <span className="text-sm text-slate-500 font-semibold">{unit}</span>
    </div>

    {/* Baseline reference */}
    {baseline && (
      <div className="mt-auto z-10 flex items-center space-x-1.5 pl-1">
        <div className="w-1.5 h-1.5 rounded-full bg-slate-300 shrink-0" />
        <span className="text-[10px] font-semibold text-slate-400 tracking-wide">
          Normal: {baseline}
        </span>
      </div>
    )}

    {/* Sparkline */}
    {data && dataKey && (
      <div className="absolute bottom-0 left-0 right-0 h-14 opacity-20 group-hover:opacity-45 transition-opacity duration-500">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <YAxis domain={['auto', 'auto']} hide />
            <Line type="monotone" dataKey={dataKey} stroke={strokeColor} strokeWidth={2.5} dot={false} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    )}
  </motion.div>
);

// ─── Blood Pressure card ──────────────────────────────────────────────────────
const BPCard = ({ systolic, diastolic, data }) => {
  const stage =
    systolic >= 140 || diastolic >= 90 ? { label: 'High',     bg: 'bg-red-50 text-red-600'     } :
    systolic >= 130 || diastolic >= 80 ? { label: 'Elevated', bg: 'bg-amber-50 text-amber-600' } :
                                         { label: 'Normal',   bg: 'bg-green-50 text-green-600'  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.15 }}
      className="glass-card p-5 flex flex-col h-40 relative overflow-hidden group hover:shadow-md hover:border-white/80"
    >
      <div className="flex justify-between items-start z-10">
        <div className="flex items-center space-x-2 text-slate-500">
          <div className="p-2 rounded-lg bg-white/80 shadow-sm text-rose-500">
            <Gauge size={18} />
          </div>
          <span className="text-xs font-bold uppercase tracking-wider">Blood Pressure</span>
        </div>
        <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${stage.bg}`}>
          {stage.label}
        </span>
      </div>

      <div className="mt-2 z-10 flex items-baseline space-x-1 pl-1">
        <span className="text-3xl font-bold text-slate-800 tabular-nums tracking-tight">{systolic}</span>
        <span className="text-2xl font-bold text-slate-400 tabular-nums">/</span>
        <span className="text-2xl font-bold text-slate-600 tabular-nums">{diastolic}</span>
        <span className="text-sm text-slate-500 font-semibold ml-1">mmHg</span>
      </div>

      {/* Baseline */}
      <div className="mt-auto z-10 flex items-center space-x-1.5 pl-1">
        <div className="w-1.5 h-1.5 rounded-full bg-slate-300 shrink-0" />
        <span className="text-[10px] font-semibold text-slate-400 tracking-wide">
          Normal: &lt;120/80 mmHg
        </span>
      </div>

      {/* Sparkline on systolic */}
      {data && (
        <div className="absolute bottom-0 left-0 right-0 h-14 opacity-20 group-hover:opacity-45 transition-opacity duration-500">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data}>
              <YAxis domain={['auto', 'auto']} hide />
              <Line type="monotone" dataKey="bp_systolic" stroke="#F43F5E" strokeWidth={2.5} dot={false} isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </motion.div>
  );
};

// ─── Badge helpers ────────────────────────────────────────────────────────────
function spo2Badge(val) {
  if (val >= 97) return { label: 'Optimal',  bg: 'bg-green-50 text-green-600'  };
  if (val >= 95) return { label: 'Normal',   bg: 'bg-green-50 text-green-700'  };
  if (val >= 92) return { label: 'Low',      bg: 'bg-amber-50 text-amber-600'  };
  return              { label: 'Critical',   bg: 'bg-red-50 text-red-600'      };
}

function sleepBadge(val) {
  if (val >= 80) return { label: 'Excellent', bg: 'bg-indigo-50 text-indigo-600' };
  if (val >= 65) return { label: 'Good',      bg: 'bg-green-50 text-green-600'   };
  if (val >= 50) return { label: 'Fair',      bg: 'bg-amber-50 text-amber-600'   };
  return              { label: 'Poor',        bg: 'bg-red-50 text-red-600'       };
}

// ─── Dashboard ────────────────────────────────────────────────────────────────
export function RealTimeDashboard({ currentData, historyData }) {
  const spoBadge = spo2Badge(currentData.spo2 ?? 99);
  const slpBadge = sleepBadge(currentData.sleep_score ?? 88);

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-4 w-full">

      {/* Heart Rate */}
      <MetricCard
        title="Heart Rate"
        value={currentData.heart_rate}
        unit="bpm"
        icon={Heart}
        data={historyData}
        dataKey="heart_rate"
        colorClass="text-accent-electric"
        strokeColor="#3B82F6"
        baseline="60–100 bpm"
        isAlert={currentData.heart_rate > 100 || currentData.heart_rate < 50}
      />

      {/* HRV */}
      <MetricCard
        title="HRV"
        value={currentData.hrv}
        unit="ms"
        icon={Activity}
        data={historyData}
        dataKey="hrv"
        colorClass="text-success"
        strokeColor="#28A745"
        baseline="50–100 ms"
        isAlert={currentData.hrv < 40}
      />

      {/* Skin Temp */}
      <MetricCard
        title="Skin Temp"
        value={currentData.skin_temp}
        unit="°C"
        icon={Thermometer}
        data={historyData}
        dataKey="skin_temp"
        colorClass="text-warning"
        strokeColor="#F59E0B"
        baseline="36.1–37.2 °C"
        isAlert={currentData.skin_temp > 37.5}
      />

      {/* Stress */}
      <MetricCard
        title="Stress"
        value={currentData.stress_index}
        unit="/100"
        icon={Wind}
        data={historyData}
        dataKey="stress_index"
        colorClass="text-primary"
        strokeColor="#0057B7"
        baseline="< 30 (low)"
        isAlert={currentData.stress_index > 60}
      />

      {/* Blood Oxygen */}
      <MetricCard
        title="Blood Oxygen"
        value={currentData.spo2 ?? 99}
        unit="%"
        icon={Droplets}
        data={historyData}
        dataKey="spo2"
        colorClass="text-cyan-500"
        strokeColor="#06B6D4"
        badge={spoBadge.label}
        badgeColor={spoBadge.bg}
        baseline="≥ 97 %"
        isAlert={(currentData.spo2 ?? 99) < 95}
      />

      {/* Blood Pressure */}
      <BPCard
        systolic={currentData.bp_systolic ?? 115}
        diastolic={currentData.bp_diastolic ?? 75}
        data={historyData}
      />

      {/* Sleep Score */}
      <MetricCard
        title="Sleep Score"
        value={currentData.sleep_score ?? 88}
        unit="/100"
        icon={Moon}
        data={historyData}
        dataKey="sleep_score"
        colorClass="text-indigo-500"
        strokeColor="#6366F1"
        badge={slpBadge.label}
        badgeColor={slpBadge.bg}
        baseline="≥ 80 (excellent)"
        isAlert={(currentData.sleep_score ?? 88) < 50}
      />

    </div>
  );
}
