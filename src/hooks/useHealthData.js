import { useState, useEffect, useCallback, useRef } from 'react';

const TOTAL_SCENARIO_DURATION_SEC = 300; // 5 minutes

export function useHealthData() {
  const [data, setData] = useState({
    timestamp: new Date().toISOString(),
    heart_rate: 60,
    hrv: 80,
    skin_temp: 36.5,
    stress_index: 20,
    biological_age: 30, // Chronological is 30
    burnout_risk: 10,
    recovery_score: 95,
    progress: 0,
  });

  // historical data for charts
  const [history, setHistory] = useState([]);

  const [modifiers, setModifiers] = useState({
    sleep: 0,
    activity: 0,
    stress: 0,
    hydration: 0,
  });

  const tickRef = useRef(0);

  useEffect(() => {
    const interval = setInterval(() => {
      tickRef.current += 1;
      const progress = Math.min(tickRef.current / TOTAL_SCENARIO_DURATION_SEC, 1);
      
      // Calculate drift (0 to 1)
      const drift = progress;

      // Base values + drift + modifier effects + slight random noise
      
      // Heart Rate: 60 -> 85
      const baseHr = 60 + (drift * 25);
      const hrNoise = (Math.random() - 0.5) * 4;
      const hr = Math.round(baseHr + hrNoise - (modifiers.activity * 5) - (modifiers.sleep * 2) + (modifiers.stress * 5));

      // HRV: 80 -> 35
      const baseHrv = 80 - (drift * 45);
      const hrvNoise = (Math.random() - 0.5) * 5;
      const hrv = Math.round(baseHrv + hrvNoise + (modifiers.sleep * 10) + (modifiers.activity * 2) - (modifiers.stress * 10));

      // Skin Temp: 36.5 -> 37.3
      const baseTemp = 36.5 + (drift * 0.8);
      const tempNoise = (Math.random() - 0.5) * 0.2;
      const temp = Number((baseTemp + tempNoise).toFixed(1));

      // Stress Index: 20 -> 85
      const baseStress = 20 + (drift * 65);
      const stressNoise = (Math.random() - 0.5) * 5;
      const stress = Math.round(Math.min(100, Math.max(0, baseStress + stressNoise - (modifiers.sleep * 10) + (modifiers.stress * 15))));

      // Biological Age: 30 -> 45
      const baseBioAge = 30 + (drift * 15);
      const bioAge = Number((baseBioAge - (modifiers.activity * 2) - (modifiers.sleep * 1) + (modifiers.stress * 2)).toFixed(1));

      // Burnout Risk: 10% -> 90%
      const baseBurnout = 10 + (drift * 80);
      const burnout = Math.round(Math.min(100, Math.max(0, baseBurnout - (modifiers.sleep * 15) + (modifiers.stress * 20))));

      // Recovery Score: 95 -> 30
      const baseRecovery = 95 - (drift * 65);
      const recovery = Math.round(Math.min(100, Math.max(0, baseRecovery + (modifiers.sleep * 20) + (modifiers.hydration * 10))));

      const newDataPoint = {
        timestamp: new Date().toISOString(),
        timeLabel: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        heart_rate: hr,
        hrv,
        skin_temp: temp,
        stress_index: stress,
        biological_age: bioAge,
        burnout_risk: burnout,
        recovery_score: recovery,
        progress: Math.round(progress * 100)
      };

      setData(newDataPoint);
      setHistory(prev => {
        const newHistory = [...prev, newDataPoint];
        if (newHistory.length > 20) {
          newHistory.shift(); // keep last 20 ticks
        }
        return newHistory;
      });

    }, 1000);

    return () => clearInterval(interval);
  }, [modifiers]);

  // Simulate API POST /simulate
  const simulate = useCallback((newModifiers) => {
    // newModifiers could be e.g. { sleep: 1, activity: 0.5, stress: -1, hydration: 1 }
    setModifiers(prev => ({ ...prev, ...newModifiers }));
    
    return {
      status: 'success',
      message: 'Simulation applied successfully',
    };
  }, []);

  return {
    data,
    history,
    simulate,
    chronological_age: 30 // fixed for the demo
  };
}
