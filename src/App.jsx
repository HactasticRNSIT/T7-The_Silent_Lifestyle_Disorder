import React, { useState, useCallback } from 'react';
import { useHealthData } from './hooks/useHealthData';
import { BiologicalAgeCompass } from './components/BiologicalAgeCompass';
import { RealTimeDashboard } from './components/RealTimeDashboard';
import { ExplainableRiskSystem } from './components/ExplainableRiskSystem';
import { HealthSandbox } from './components/HealthSandbox';
import { BehavioralNudges } from './components/BehavioralNudges';
import { HealthReport } from './components/HealthReport';
import { Activity, Wifi, WifiOff } from 'lucide-react';

const BACKEND_URL = 'http://localhost:5000';

function App() {
  // ── Profile state (owned here, sent to backend via hook + HealthSandbox) ──
  const [profile, setProfile] = useState({
    height: 175,
    weight: 70,
    chronologicalAge: 30,
  });

  const { data, history, baselines, connected, chronological_age } =
    useHealthData(profile.chronologicalAge);

  // POST full profile (height + weight + age) whenever any field changes
  const handleProfileChange = useCallback((newProfile) => {
    setProfile(newProfile);
    fetch(`${BACKEND_URL}/v1/user/profile`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify(newProfile),
    }).catch(() => {/* backend offline — hook will reconnect */});
  }, []);

  // Month X/12 now driven by backend scenario clock
  const month = data.month ?? Math.max(1, Math.ceil((data.progress / 100) * 12));

  return (
    <div className="min-h-screen bg-background bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-50/50 via-background to-background p-4 md:p-8 font-sans">
      <div className="max-w-[1600px] mx-auto">

        {/* ── Header ── */}
        <header className="flex items-center justify-between mb-8 glass-panel px-6 py-4 border-none shadow-sm">
          <div className="flex items-center space-x-3">
            <div className="bg-primary text-white p-2.5 rounded-xl shadow-lg shadow-primary/20">
              <Activity size={24} />
            </div>
            <div>
              <h1 className="text-2xl font-black text-slate-800 tracking-tight">HealthSense</h1>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-0.5">Preventive Intelligence</p>
            </div>
          </div>

          <div className="flex items-center space-x-6">
            {/* Backend connection badge */}
            <div className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest transition-colors duration-500 ${
              connected
                ? 'bg-green-50 text-green-600 border border-green-200'
                : 'bg-amber-50 text-amber-600 border border-amber-200'
            }`}>
              {connected
                ? <Wifi size={12} />
                : <WifiOff size={12} />
              }
              <span>{connected ? 'AI Backend Live' : 'Connecting…'}</span>
            </div>

            {/* Scenario Timeline — source of truth: backend month */}
            <div className="flex items-center space-x-4">
              <div className="flex flex-col items-end">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Scenario Timeline</span>
                <span className="text-sm font-bold text-primary tabular-nums">Month {month} / 12</span>
              </div>
              <div className="w-48 h-2 bg-slate-200 rounded-full overflow-hidden shadow-inner">
                <div
                  className="h-full bg-primary transition-all duration-1000 ease-linear rounded-full"
                  style={{ width: `${data.progress}%` }}
                />
              </div>
            </div>
          </div>
        </header>

        {/* ── Main Grid ── */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">

          {/* Top Row: 7-metric Real-Time HUD */}
          <div className="xl:col-span-12">
            <RealTimeDashboard currentData={data} historyData={history} baselines={baselines} />
          </div>

          {/* Middle Left: Biological Age Compass + Risk (4/12) */}
          <div className="xl:col-span-4 flex flex-col space-y-6">
            <div className="h-[340px]">
              <BiologicalAgeCompass
                chronologicalAge={chronological_age}
                biologicalAge={data.biological_age}
              />
            </div>
            <div className="flex-1 min-h-[300px]">
              <ExplainableRiskSystem data={data} />
            </div>
          </div>

          {/* Middle Center: AI Action Hub (5/12) */}
          <div className="xl:col-span-5 flex flex-col">
            <BehavioralNudges data={data} />
          </div>

          {/* Middle Right: Patient Profile + Live Report (3/12) */}
          <div className="xl:col-span-3 flex flex-col space-y-6">
            <div className="flex-1">
              <HealthSandbox profile={profile} onProfileChange={handleProfileChange} />
            </div>
            <div>
              <HealthReport data={data} />
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

export default App;
