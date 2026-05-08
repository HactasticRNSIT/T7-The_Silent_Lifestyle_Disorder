import React from 'react';
import { AlertCircle, BrainCircuit, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * Derives risks from live data as a client-side fallback when the
 * backend XAI narratives are not yet available (e.g. connecting).
 */
function deriveLocalRisks(data) {
  const risks = [];

  if (data.burnout_risk > 60) {
    risks.push({
      id: 'burnout', severity: 'warning',
      title: 'High Burnout Probability',
      description: `Your recovery score dropped to ${data.recovery_score}% while stress spiked to ${data.stress_index}. This sustained pattern significantly increases physiological burnout risk.`,
    });
  }
  if (data.hrv < 40) {
    risks.push({
      id: 'hrv', severity: 'warning',
      title: 'Reduced Autonomic Recovery',
      description: `Heart Rate Variability has fallen to ${data.hrv}ms. The nervous system is heavily dominated by sympathetic (fight-or-flight) activity.`,
    });
  }
  if ((data.spo2 ?? 99) < 94) {
    risks.push({
      id: 'hypoxia', severity: 'warning',
      title: 'Blood Oxygen Dip Detected',
      description: `SpO₂ at ${data.spo2}% — below the clinical threshold of 95%. This may indicate a silent apnea event or respiratory stress.`,
    });
  }
  if (data.biological_age > data.chronological_age + 5) {
    risks.push({
      id: 'aging', severity: 'warning',
      title: 'Accelerated Aging Detected',
      description: `Metabolic stress factors have pushed your estimated biological age to ${data.biological_age}y, outpacing your chronological age.`,
    });
  }
  if (risks.length === 0) {
    risks.push({
      id: 'optimal', severity: 'success',
      title: 'Optimal Physiological State',
      description: 'Your biomarkers are stable. Excellent recovery and low stress indices indicate a balanced nervous system.',
    });
  }
  return risks;
}

export function ExplainableRiskSystem({ data }) {
  // Prefer server-side XAI narratives; fall back to local derivation
  const risks =
    Array.isArray(data.xai_narratives) && data.xai_narratives.length > 0
      ? data.xai_narratives
      : deriveLocalRisks(data);

  return (
    <div className="glass-panel p-6 h-full flex flex-col">
      <div className="flex items-center space-x-3 mb-6">
        <div className="p-2 bg-primary/10 rounded-lg">
          <BrainCircuit className="text-primary" size={24} />
        </div>
        <div>
          <h3 className="text-sm font-bold text-slate-500 tracking-wider uppercase">Explainable AI Insights</h3>
          <p className="text-[10px] text-slate-400 font-semibold mt-0.5 uppercase tracking-widest">
            {Array.isArray(data.xai_narratives) && data.xai_narratives.length > 0
              ? 'Backend XAI · SHAP-Driven'
              : 'Local inference · Connecting…'}
          </p>
        </div>
      </div>

      <div className="space-y-4 flex-1 overflow-y-auto pr-2">
        <AnimatePresence mode="popLayout">
          {risks.map((risk) => (
            <motion.div
              key={risk.id}
              initial={{ opacity: 0, x: -20, height: 0 }}
              animate={{ opacity: 1, x: 0, height: 'auto' }}
              exit={{ opacity: 0, scale: 0.9, height: 0 }}
              transition={{ duration: 0.4 }}
              className={`p-4 rounded-xl border-l-4 shadow-sm ${
                risk.severity === 'warning'
                  ? 'bg-warning/5 border-warning'
                  : 'bg-success/5 border-success'
              }`}
            >
              <div className="flex items-start space-x-3">
                {risk.severity === 'warning'
                  ? <AlertCircle  className="mt-0.5 text-warning shrink-0" size={20} />
                  : <CheckCircle2 className="mt-0.5 text-success shrink-0" size={20} />
                }
                <div>
                  <h4 className={`font-bold text-sm tracking-wide ${
                    risk.severity === 'warning' ? 'text-amber-700' : 'text-green-700'
                  }`}>
                    {risk.title}
                  </h4>
                  <p className="text-sm mt-1.5 text-slate-600 leading-relaxed font-medium">
                    {risk.description}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
