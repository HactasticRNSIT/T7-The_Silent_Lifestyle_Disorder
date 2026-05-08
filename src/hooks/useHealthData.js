import { useState, useEffect, useRef } from 'react';

const TOTAL_SCENARIO_DURATION_SEC = 300; // 5 minutes

/**
 * AI-derived "Age Gap" from real-time telemetry.
 * Higher stress, lower HRV, elevated HR, poor recovery → increased biological age.
 * Max possible gap: ~15 years.
 */
function calculateAgeGap(heartRate, hrv, stressIndex, recoveryScore) {
  const stressContribution   = Math.max(0, (stressIndex - 30) / 70) * 5;
  const hrvContribution      = Math.max(0, (60 - hrv) / 60) * 5;
  const hrContribution       = Math.max(0, (heartRate - 65) / 35) * 3;
  const recoveryContribution = Math.max(0, (80 - recoveryScore) / 80) * 2;
  return Number((stressContribution + hrvContribution + hrContribution + recoveryContribution).toFixed(1));
}

export function useHealthData(chronologicalAge = 30) {
  const [data, setData] = useState({
    timestamp:      new Date().toISOString(),
    heart_rate:     60,
    hrv:            80,
    skin_temp:      36.5,
    stress_index:   20,
    biological_age: chronologicalAge,
    burnout_risk:   10,
    recovery_score: 95,
    // New metrics
    spo2:           99,          // Blood Oxygen %
    bp_systolic:    115,         // mmHg
    bp_diastolic:   75,          // mmHg
    sleep_score:    88,          // 0–100 quality index
    progress:       0,
  });

  const [history, setHistory] = useState([]);

  // Use a ref so the interval always reads the latest chronologicalAge
  // without restarting setInterval.
  const chronoAgeRef = useRef(chronologicalAge);
  useEffect(() => {
    chronoAgeRef.current = chronologicalAge;
  }, [chronologicalAge]);

  const tickRef = useRef(0);

  useEffect(() => {
    const interval = setInterval(() => {
      tickRef.current += 1;
      const progress = Math.min(tickRef.current / TOTAL_SCENARIO_DURATION_SEC, 1);
      const drift = progress;

      // ── Heart Rate: 60 → 85 ──────────────────────────────────
      const hr = Math.round(
        60 + drift * 25 + (Math.random() - 0.5) * 4
      );

      // ── HRV: 80 → 35 ─────────────────────────────────────────
      const hrv = Math.round(
        80 - drift * 45 + (Math.random() - 0.5) * 5
      );

      // ── Skin Temp: 36.5 → 37.3 ───────────────────────────────
      const temp = Number(
        (36.5 + drift * 0.8 + (Math.random() - 0.5) * 0.2).toFixed(1)
      );

      // ── Stress Index: 20 → 85 ────────────────────────────────
      const stress = Math.round(
        Math.min(100, Math.max(0, 20 + drift * 65 + (Math.random() - 0.5) * 5))
      );

      // ── Burnout Risk: 10% → 90% ──────────────────────────────
      const burnout = Math.round(Math.min(100, Math.max(0, 10 + drift * 80)));

      // ── Recovery Score: 95 → 30 ──────────────────────────────
      const recovery = Math.round(Math.min(100, Math.max(0, 95 - drift * 65)));

      // ── Blood Oxygen SpO2: 99% → 94% ─────────────────────────
      // Dips during high-stress phases, mimicking silent apnea/hypoventilation.
      // Adds a small physiological noise and a stress-driven dip.
      const stressDip = Math.max(0, (stress - 50) / 100) * 3; // up to -3% at max stress
      const spo2 = Number(
        Math.min(100, Math.max(90, 99 - drift * 3 - stressDip + (Math.random() - 0.5) * 0.6)).toFixed(1)
      );

      // ── Blood Pressure: Systolic 115→140, Diastolic 75→92 ────
      // Rises with stress and HR drift — classic sympathetic activation pattern.
      const bpSystolic  = Math.round(
        Math.min(180, Math.max(100, 115 + drift * 25 + (stress - 20) * 0.12 + (Math.random() - 0.5) * 4))
      );
      const bpDiastolic = Math.round(
        Math.min(120, Math.max(60,  75  + drift * 17 + (stress - 20) * 0.06 + (Math.random() - 0.5) * 3))
      );

      // ── Sleep Score: 88 → 42 ─────────────────────────────────
      // Degrades with burnout, stress accumulation, and poor recovery.
      // Research: sleep architecture fragments under chronic stress load.
      const sleepScore = Math.round(
        Math.min(100, Math.max(0,
          88 - drift * 46
          - Math.max(0, stress - 50) * 0.15
          + recovery * 0.05
          + (Math.random() - 0.5) * 3
        ))
      );

      // ── Biological Age: chrono + AI gap ──────────────────────
      const ageGap = calculateAgeGap(hr, hrv, stress, recovery);
      const bioAge = Number((chronoAgeRef.current + ageGap).toFixed(1));

      const newDataPoint = {
        timestamp:      new Date().toISOString(),
        timeLabel:      new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        heart_rate:     hr,
        hrv,
        skin_temp:      temp,
        stress_index:   stress,
        biological_age: bioAge,
        burnout_risk:   burnout,
        recovery_score: recovery,
        spo2,
        bp_systolic:    bpSystolic,
        bp_diastolic:   bpDiastolic,
        sleep_score:    sleepScore,
        progress:       Math.round(progress * 100),
      };

      setData(newDataPoint);
      setHistory(prev => {
        const next = [...prev, newDataPoint];
        if (next.length > 20) next.shift();
        return next;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  return {
    data,
    history,
    chronological_age: chronologicalAge,
  };
}
