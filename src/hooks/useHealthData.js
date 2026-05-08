import { useState, useEffect, useRef, useCallback } from 'react';
import { io } from 'socket.io-client';

const BACKEND_URL = 'http://localhost:5000';

// ─── Field name bridge ────────────────────────────────────────────────────────
// The backend uses the spec-mandated names (blood_oxygen, blood_pressure_sys …).
// We map them here so every existing frontend component stays unchanged.
function mapFrame(raw) {
  return {
    ...raw,
    spo2:        raw.blood_oxygen       ?? raw.spo2       ?? 99,
    bp_systolic: raw.blood_pressure_sys ?? raw.bp_systolic ?? 115,
    bp_diastolic:raw.blood_pressure_dia ?? raw.bp_diastolic ?? 75,
    // backend drives the scenario clock — keep month available at top level
    month:       raw.month ?? 1,
  };
}

const INITIAL_STATE = {
  timestamp:      new Date().toISOString(),
  heart_rate:     60,
  hrv:            80,
  skin_temp:      36.5,
  stress_index:   20,
  biological_age: 30,
  burnout_risk:   10,
  recovery_score: 95,
  spo2:           98,
  bp_systolic:    120,
  bp_diastolic:   80,
  sleep_score:    88,
  wellness_score: 100,
  progress:       0,
  month:          1,
  xai_narratives: [],
};

export function useHealthData(chronologicalAge = 30) {
  const [data,      setData]      = useState({ ...INITIAL_STATE, biological_age: chronologicalAge });
  const [history,   setHistory]   = useState([]);
  const [baselines, setBaselines] = useState(null);
  const [connected, setConnected] = useState(false);

  // Keep a stable ref to chronologicalAge so the POST callback never stales
  const chronoRef = useRef(chronologicalAge);
  useEffect(() => { chronoRef.current = chronologicalAge; }, [chronologicalAge]);

  // ── POST profile to backend whenever chronologicalAge changes ──────────────
  const postProfile = useCallback((profile) => {
    fetch(`${BACKEND_URL}/v1/user/profile`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify(profile),
    }).catch(() => {/* backend not yet running — silently ignore */});
  }, []);

  // ── Socket.IO connection ───────────────────────────────────────────────────
  useEffect(() => {
    const socket = io(BACKEND_URL, {
      transports:        ['websocket', 'polling'],
      reconnectionDelay: 1000,
      reconnectionAttempts: Infinity,
    });

    socket.on('connect', () => {
      setConnected(true);
      console.log('[HealthSense] Connected to AI backend');
    });

    socket.on('disconnect', () => {
      setConnected(false);
      console.warn('[HealthSense] Disconnected — waiting to reconnect…');
    });

    // ── BASELINES: populate "BASE" reference badges ────────────────────────
    socket.on('baselines', (raw) => {
      setBaselines(mapFrame(raw));
    });

    // ── TELEMETRY: 1 Hz stream from the Physiologic Narrative engine ───────
    socket.on('telemetry', (raw) => {
      const frame = mapFrame(raw);

      setData(frame);
      setHistory(prev => {
        const next = [...prev, frame];
        if (next.length > 20) next.shift();
        return next;
      });
    });

    return () => socket.disconnect();
  }, []); // socket created once; chronoRef handles age updates without restart

  // ── Send profile on age change ─────────────────────────────────────────────
  useEffect(() => {
    postProfile({ chronologicalAge });
  }, [chronologicalAge, postProfile]);

  return {
    data,
    history,
    baselines,
    connected,
    chronological_age: chronologicalAge,
  };
}
