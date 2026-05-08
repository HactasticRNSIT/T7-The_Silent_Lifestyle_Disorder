import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BrainCircuit, Wind, Droplets, Moon, Activity,
  Heart, Gauge, AlertTriangle, CheckCircle2, ArrowRight, Zap
} from 'lucide-react';

// ─── Nudge derivation from all real-time metrics ──────────────────────────────
function deriveNudges(data) {
  const nudges = [];

  // ── SpO2 / Blood Oxygen ──────────────────────────────────────────────────
  if ((data.spo2 ?? 99) < 93) {
    nudges.push({
      id: 'spo2_critical',
      priority: 1,
      icon: Droplets,
      iconColor: 'text-cyan-500',
      accentColor: 'from-cyan-500/15 to-blue-500/5 border-cyan-400/30',
      tagColor: 'bg-red-50 text-red-600',
      tag: 'Critical Alert',
      title: 'Oxygen Dip Detected',
      message: `Your SpO₂ has dipped to ${data.spo2}%. Consider a 4-7-8 recovery breathing session now. Sit upright, breathe deeply through your nose for 4 counts, hold for 7, exhale slowly for 8.`,
      action: 'Start Breathing Exercise',
    });
  } else if ((data.spo2 ?? 99) < 96) {
    nudges.push({
      id: 'spo2_low',
      priority: 2,
      icon: Droplets,
      iconColor: 'text-cyan-500',
      accentColor: 'from-cyan-500/10 to-transparent border-cyan-300/20',
      tagColor: 'bg-amber-50 text-amber-600',
      tag: 'Watch',
      title: 'Oxygen Slightly Low',
      message: `SpO₂ at ${data.spo2}% — just below optimal. Step outside for 5 minutes of fresh air or try slow, deliberate nasal breathing.`,
      action: 'Log Breathing Session',
    });
  }

  // ── Blood Pressure ───────────────────────────────────────────────────────
  if ((data.bp_systolic ?? 115) >= 140 || (data.bp_diastolic ?? 75) >= 90) {
    nudges.push({
      id: 'bp_high',
      priority: 1,
      icon: Gauge,
      iconColor: 'text-rose-500',
      accentColor: 'from-rose-500/15 to-pink-500/5 border-rose-400/30',
      tagColor: 'bg-red-50 text-red-600',
      tag: 'High Priority',
      title: 'Elevated Blood Pressure',
      message: `BP at ${data.bp_systolic}/${data.bp_diastolic} mmHg. Avoid stimulants, reduce sodium intake, and take a slow 10-minute walk. Persistent readings above 140/90 warrant clinical review.`,
      action: 'Schedule Check-In',
    });
  } else if ((data.bp_systolic ?? 115) >= 130) {
    nudges.push({
      id: 'bp_elevated',
      priority: 2,
      icon: Gauge,
      iconColor: 'text-rose-400',
      accentColor: 'from-rose-400/10 to-transparent border-rose-300/20',
      tagColor: 'bg-amber-50 text-amber-600',
      tag: 'Elevated',
      title: 'Blood Pressure Rising',
      message: `Systolic at ${data.bp_systolic} mmHg. Your stress index correlates with this rise. A brief mindfulness pause or cold water on your wrists can trigger a parasympathetic reset.`,
      action: 'Start Mindfulness',
    });
  }

  // ── Stress ───────────────────────────────────────────────────────────────
  if (data.stress_index > 70) {
    nudges.push({
      id: 'stress_high',
      priority: 2,
      icon: Wind,
      iconColor: 'text-amber-500',
      accentColor: 'from-amber-500/10 to-yellow-400/5 border-amber-400/25',
      tagColor: 'bg-amber-50 text-amber-600',
      tag: 'Stress Spike',
      title: 'Nervous System Overload',
      message: `Stress index at ${data.stress_index}/100. Your nervous system is in overdrive. A 5-minute progressive muscle relaxation — tense each muscle group for 5s, then release — can measurably lower cortisol.`,
      action: 'Begin Relaxation',
    });
  } else if (data.stress_index > 50) {
    nudges.push({
      id: 'stress_moderate',
      priority: 3,
      icon: Wind,
      iconColor: 'text-amber-400',
      accentColor: 'from-amber-400/8 to-transparent border-amber-300/20',
      tagColor: 'bg-yellow-50 text-yellow-700',
      tag: 'Moderate Stress',
      title: 'Stress Creeping Up',
      message: `Stress at ${data.stress_index}/100. It looks like your nervous system is working overtime. A short 5-minute breathing exercise could help reset your baseline.`,
      action: 'View Recommendation',
    });
  }

  // ── Sleep Score ──────────────────────────────────────────────────────────
  if ((data.sleep_score ?? 88) < 50) {
    nudges.push({
      id: 'sleep_poor',
      priority: 2,
      icon: Moon,
      iconColor: 'text-indigo-500',
      accentColor: 'from-indigo-500/12 to-purple-500/5 border-indigo-400/25',
      tagColor: 'bg-indigo-50 text-indigo-600',
      tag: 'Sleep Deficit',
      title: 'Sleep Architecture Fragmented',
      message: `Sleep score at ${data.sleep_score}/100. Poor sleep is compounding your recovery deficit. Power down screens 90 minutes before bed. Your biological clock responds to light — even dim light suppresses melatonin.`,
      action: 'Set Wind-Down Reminder',
    });
  } else if ((data.sleep_score ?? 88) < 65) {
    nudges.push({
      id: 'sleep_fair',
      priority: 3,
      icon: Moon,
      iconColor: 'text-indigo-400',
      accentColor: 'from-indigo-400/8 to-transparent border-indigo-300/20',
      tagColor: 'bg-purple-50 text-purple-600',
      tag: 'Fair Sleep',
      title: 'Sleep Quality Below Target',
      message: `Sleep score ${data.sleep_score}/100. Prioritising an earlier bedtime tonight will support your body's restorative processes and help recover tomorrow's HRV.`,
      action: 'Log Sleep Goal',
    });
  }

  // ── HRV / Recovery ───────────────────────────────────────────────────────
  if (data.hrv < 35 && data.recovery_score < 50) {
    nudges.push({
      id: 'recovery_crash',
      priority: 2,
      icon: Activity,
      iconColor: 'text-success',
      accentColor: 'from-green-500/10 to-teal-400/5 border-green-400/25',
      tagColor: 'bg-green-50 text-green-700',
      tag: 'Recovery Alert',
      title: 'Autonomic Fatigue',
      message: `HRV at ${data.hrv}ms with recovery score ${data.recovery_score}%. Your body is signalling under-recovery. Prioritise a low-intensity recovery walk and aim for 8+ hours tonight.`,
      action: 'Plan Recovery',
    });
  }

  // ── Burnout ──────────────────────────────────────────────────────────────
  if (data.burnout_risk > 75) {
    nudges.push({
      id: 'burnout',
      priority: 2,
      icon: Heart,
      iconColor: 'text-rose-400',
      accentColor: 'from-rose-400/10 to-pink-400/5 border-rose-300/25',
      tagColor: 'bg-red-50 text-red-600',
      tag: 'Burnout Risk',
      title: 'Burnout Probability Rising',
      message: `Burnout risk at ${data.burnout_risk}%. Your recovery, HRV, and stress patterns are converging toward physiological burnout. Block at least 30 minutes today for complete mental disengagement.`,
      action: 'Schedule Recovery Block',
    });
  }

  // ── Optimal state ────────────────────────────────────────────────────────
  if (nudges.length === 0) {
    nudges.push({
      id: 'optimal',
      priority: 5,
      icon: CheckCircle2,
      iconColor: 'text-success',
      accentColor: 'from-green-500/12 to-teal-400/5 border-green-400/25',
      tagColor: 'bg-green-50 text-green-700',
      tag: 'All Systems Optimal',
      title: 'Prime Physiological State',
      message: `All biomarkers are stable. HRV at ${data.hrv}ms, SpO₂ at ${data.spo2 ?? 99}%, and stress at ${data.stress_index}/100 — your nervous system is balanced. An excellent window for deep focus or a performance training session.`,
      action: 'Log Peak State',
    });
  }

  // Sort by priority ascending (1 = most critical first)
  return nudges.sort((a, b) => a.priority - b.priority);
}

// ─── Component ────────────────────────────────────────────────────────────────
export function BehavioralNudges({ data }) {
  const nudges = deriveNudges(data);
  const primary = nudges[0];
  const secondary = nudges.slice(1);
  const [activeSecondary, setActiveSecondary] = useState(0);

  // Auto-cycle secondary nudges every 5 seconds
  useEffect(() => {
    if (secondary.length <= 1) return;
    const t = setInterval(() => {
      setActiveSecondary(i => (i + 1) % secondary.length);
    }, 5000);
    return () => clearInterval(t);
  }, [secondary.length]);

  return (
    <div className="glass-panel p-7 flex flex-col h-full relative overflow-hidden">

      {/* Ambient glow */}
      <div className="absolute -top-10 -right-10 w-56 h-56 bg-primary/6 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-accent-cyan/6 rounded-full blur-3xl pointer-events-none" />

      {/* ── Header ── */}
      <div className="flex items-center justify-between mb-8 relative z-10">
        <div className="flex items-center space-x-4">
          <div className="relative">
            <div className="p-3 bg-gradient-to-br from-primary/20 to-accent-cyan/10 rounded-2xl shadow-sm">
              <BrainCircuit className="text-primary" size={28} />
            </div>
            {/* Live pulse dot */}
            <span className="absolute -top-1 -right-1 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-60" />
              <span className="relative inline-flex rounded-full h-3 w-3 bg-primary" />
            </span>
          </div>
          <div>
            <h2 className="text-lg font-black text-slate-800 tracking-tight">AI Action Hub</h2>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-0.5">
              {nudges.length} Active {nudges.length === 1 ? 'Recommendation' : 'Recommendations'}
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-1.5 px-3 py-1.5 bg-primary/8 rounded-full">
          <Zap size={12} className="text-primary" />
          <span className="text-[10px] font-bold text-primary uppercase tracking-widest">Live</span>
        </div>
      </div>

      {/* ── Primary Spotlight Nudge ── */}
      <AnimatePresence mode="wait">
        <motion.div
          key={primary.id}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -16 }}
          transition={{ duration: 0.5 }}
          className={`relative z-10 rounded-2xl border bg-gradient-to-br p-6 mb-6 ${primary.accentColor}`}
        >
          <div className="flex items-start space-x-4">
            <div className="p-3 bg-white/70 rounded-xl shadow-sm shrink-0">
              <primary.icon size={24} className={primary.iconColor} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center space-x-2 mb-2">
                <span className={`text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full ${primary.tagColor}`}>
                  {primary.tag}
                </span>
              </div>
              <h3 className="text-xl font-black text-slate-800 tracking-tight leading-tight mb-3">
                {primary.title}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed font-medium">
                {primary.message}
              </p>
              <button className="mt-4 inline-flex items-center space-x-2 text-sm font-bold text-white bg-primary hover:bg-primary-dark active:scale-95 transition-all px-5 py-2.5 rounded-xl shadow-sm shadow-primary/20">
                <span>{primary.action}</span>
                <ArrowRight size={15} />
              </button>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* ── Secondary Nudges ── */}
      {secondary.length > 0 && (
        <div className="relative z-10 flex-1">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">
            Also Watching
          </p>
          <div className="space-y-3">
            <AnimatePresence mode="popLayout">
              {secondary.map((nudge, i) => (
                <motion.div
                  key={nudge.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  transition={{ duration: 0.35, delay: i * 0.05 }}
                  className={`flex items-start space-x-3 p-4 rounded-xl border bg-gradient-to-r ${nudge.accentColor}`}
                >
                  <div className="p-2 bg-white/70 rounded-lg shadow-sm shrink-0 mt-0.5">
                    <nudge.icon size={16} className={nudge.iconColor} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-sm font-bold text-slate-700 truncate">{nudge.title}</span>
                      <span className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full shrink-0 ${nudge.tagColor}`}>
                        {nudge.tag}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 leading-relaxed line-clamp-2 font-medium">
                      {nudge.message}
                    </p>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      )}

      {/* ── Footer hint ── */}
      <p className="relative z-10 text-[10px] text-slate-300 font-semibold text-center mt-6 tracking-wide">
        Recommendations update in real-time · Powered by HealthSense AI
      </p>
    </div>
  );
}
