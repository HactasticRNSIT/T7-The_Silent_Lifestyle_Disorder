import math
import random
from datetime import datetime, timezone

SCENARIO_DURATION_SEC = 300  # 5-minute scenario window

# ─── Baseline snapshot emitted on client connect ─────────────────────────────
BASELINES = {
    "heart_rate":         60,
    "hrv":                80,
    "skin_temp":          36.5,
    "stress_index":       20,
    "blood_oxygen":       98,
    "blood_pressure_sys": 120,
    "blood_pressure_dia": 80,
    "sleep_score":        88,
    "recovery_score":     95,
    "burnout_risk":       10,
    "biological_age":     None,   # anchored to user profile at connect
    "wellness_score":     100.0,
    "progress":           0,
    "month":              1,
}


class PhysiologicNarrative:
    """
    Server-side single source of truth for all physiological simulation.
    Replaces the frontend setInterval dummy logic with a clinically-grounded
    Physiologic Narrative that drives the HealthSense Digital Twin.
    """

    def __init__(self):
        self.tick = 0
        self.chronological_age = 30
        self.height = 175
        self.weight = 70

    # ── Profile anchor ────────────────────────────────────────────────────────
    def update_profile(self, height: float, weight: float, chronological_age: float):
        self.height = height
        self.weight = weight
        self.chronological_age = chronological_age

    # ── Scenario clock ────────────────────────────────────────────────────────
    @property
    def progress(self) -> float:
        return min(self.tick / SCENARIO_DURATION_SEC, 1.0)

    @property
    def month(self) -> int:
        return max(1, math.ceil(self.progress * 12))

    def tick_advance(self):
        self.tick += 1

    # ── Noise helper ──────────────────────────────────────────────────────────
    @staticmethod
    def _noise(amplitude: float) -> float:
        return (random.random() - 0.5) * 2 * amplitude

    # ── Biomarker models ──────────────────────────────────────────────────────

    def compute_stress(self, drift: float) -> int:
        """Stress Index: 20 → 85"""
        base = 20 + drift * 65
        return int(round(min(100, max(0, base + self._noise(4)))))

    def compute_heart_rate(self, drift: float) -> int:
        """Heart Rate: 60 → 88 bpm"""
        base = 60 + drift * 28
        return int(round(min(130, max(45, base + self._noise(3)))))

    def compute_hrv(self, stress_index: int) -> int:
        """
        Autonomic Stress: strict inverse mapping.
        As Stress rises from 20 → 85, HRV drops from 80 → 35 ms.
        Formula: HRV = 80 - (stress - 20) * (45 / 65)
        """
        hrv = 80 - (stress_index - 20) * (45.0 / 65.0)
        return int(round(min(100, max(25, hrv + self._noise(3)))))

    def compute_skin_temp(self, drift: float) -> float:
        """Skin Temp: 36.5 → 37.3 °C"""
        base = 36.5 + drift * 0.8
        return round(min(39.0, max(35.5, base + self._noise(0.1))), 1)

    def compute_recovery_score(self, drift: float) -> int:
        """Recovery Score: 95 → 30"""
        base = 95 - drift * 65
        return int(round(min(100, max(0, base + self._noise(3)))))

    def compute_blood_oxygen(self, drift: float, stress_index: int) -> int:
        """
        Scripted Hypoxic Events — Silent Sleep Apnea simulation.
        Baseline: 98% → 95% gradual drift.
        Event 1 (20–25% progress): acute dip → 92%.
        Event 2 (50–55% progress): deep dip → 88%.
        Event 3 (75–82% progress): prolonged dip → 88%.
        """
        p = self.progress
        baseline = 98 - drift * 3
        apnea_drop = 0.0

        if 0.20 <= p <= 0.25:
            phase = (p - 0.20) / 0.05
            apnea_drop = math.sin(phase * math.pi) * 6      # max –6 %

        elif 0.50 <= p <= 0.55:
            phase = (p - 0.50) / 0.05
            apnea_drop = math.sin(phase * math.pi) * 10     # max –10 %

        elif 0.75 <= p <= 0.82:
            phase = (p - 0.75) / 0.07
            apnea_drop = math.sin(phase * math.pi) * 10     # max –10 %

        stress_dip = max(0, (stress_index - 50) / 100) * 3
        spo2 = baseline - apnea_drop - stress_dip + self._noise(0.4)
        return int(round(min(100, max(80, spo2))))

    def compute_blood_pressure(self, drift: float, stress_index: int):
        """
        Vascular Decay: sigmoid progression 120/80 → 150/95 mmHg.
        Stress adds an acute sympathetic spike on top.
        """
        sigmoid = 1 / (1 + math.exp(-10 * (drift - 0.5)))

        sys_base  = 120 + sigmoid * 30
        sys_spike = max(0, (stress_index - 40) / 100) * 12
        systolic  = int(round(min(185, max(100, sys_base + sys_spike + self._noise(3)))))

        dia_base  = 80 + sigmoid * 15
        dia_spike = max(0, (stress_index - 40) / 100) * 6
        diastolic = int(round(min(120, max(60, dia_base + dia_spike + self._noise(2)))))

        return systolic, diastolic

    def compute_sleep_score(self, drift: float, stress_index: int, recovery_score: int) -> int:
        """Sleep Score: 88 → 42, degraded by stress accumulation and poor recovery."""
        base            = 88 - drift * 46
        stress_effect   = -max(0, stress_index - 50) * 0.15
        recovery_effect =  recovery_score * 0.05
        return int(round(min(100, max(0, base + stress_effect + recovery_effect + self._noise(2)))))

    def compute_burnout_risk(self, stress_index: int, sleep_score: int) -> int:
        """
        Burnout = (stress contribution 60%) + (sleep deficit contribution 40%).
        """
        stress_contrib = (stress_index / 100) * 60
        sleep_deficit  = max(0, 80 - sleep_score)
        sleep_contrib  = (sleep_deficit / 80) * 40
        return int(round(min(100, max(0, stress_contrib + sleep_contrib + self._noise(2)))))

    def compute_biological_age(self) -> float:
        """Bio Age = ChronologicalAge + (ScenarioProgress * 15)"""
        age_gap = self.progress * 15
        return round(self.chronological_age + age_gap, 1)

    def compute_wellness_score(
        self, sleep_score: int, recovery_score: int,
        blood_oxygen: int, biological_age: float
    ) -> float:
        """(Sleep*0.4) + (Recovery*0.3) + (Oxygen*0.2) - (AgeGap*2)"""
        age_gap = biological_age - self.chronological_age
        score = (
            (sleep_score    * 0.4) +
            (recovery_score * 0.3) +
            (max(0, blood_oxygen - 80) / 20 * 100 * 0.2) -
            (age_gap * 2)
        )
        return round(max(0, min(100, score)), 1)

    # ── XAI Narratives ────────────────────────────────────────────────────────

    def generate_xai_narratives(self, frame: dict) -> list:
        """
        SHAP-inspired narrative: identify top physiological contributors
        and generate human-readable explanations for ExplainableRiskSystem.
        """
        narratives = []
        age_gap = frame["biological_age"] - self.chronological_age
        spo2    = frame["blood_oxygen"]
        bp_sys  = frame["blood_pressure_sys"]
        bp_dia  = frame["blood_pressure_dia"]

        # ── Hypoxic events (highest priority) ────────────────────────────────
        if spo2 < 92:
            narratives.append({
                "id": "hypoxic_event", "severity": "warning",
                "title": "Silent Apnea Event Detected",
                "description": (
                    f"Your biological age is tracking +{age_gap:.1f} years ahead of your profile. "
                    f"This is primarily driven by a {98 - spo2}% drop in Blood Oxygen "
                    f"({spo2}%), indicating a potential silent apnea event."
                ),
            })
        elif spo2 < 95:
            narratives.append({
                "id": "low_oxygen", "severity": "warning",
                "title": "Subclinical Hypoxia",
                "description": (
                    f"Blood oxygen at {spo2}% — below the 95% clinical threshold. "
                    f"Cumulative low-grade hypoxia is accelerating vascular stress markers."
                ),
            })

        # ── Vascular / BP ─────────────────────────────────────────────────────
        if bp_sys >= 140:
            narratives.append({
                "id": "hypertension", "severity": "warning",
                "title": "Stage 2 Hypertension Pattern",
                "description": (
                    f"Blood pressure at {bp_sys}/{bp_dia} mmHg. Sustained vascular wall stress "
                    f"at this level is the leading driver of your +{age_gap:.1f}y biological age gap."
                ),
            })
        elif bp_sys >= 130:
            narratives.append({
                "id": "elevated_bp", "severity": "warning",
                "title": "Elevated Blood Pressure",
                "description": (
                    f"Systolic at {bp_sys} mmHg — the stress-cortisol loop is sustaining "
                    f"sympathetic vasoconstriction. Recovery at {frame['recovery_score']}% "
                    f"is insufficient to counter this vascular load."
                ),
            })

        # ── HRV / Autonomic ───────────────────────────────────────────────────
        if frame["hrv"] < 40:
            narratives.append({
                "id": "hrv_drop", "severity": "warning",
                "title": "Autonomic Imbalance",
                "description": (
                    f"HRV at {frame['hrv']}ms reflects dominant sympathetic activity. "
                    f"With Stress Index at {frame['stress_index']}/100, parasympathetic "
                    f"recovery is effectively suppressed."
                ),
            })

        # ── Sleep ─────────────────────────────────────────────────────────────
        if frame["sleep_score"] < 50:
            narratives.append({
                "id": "sleep_deficit", "severity": "warning",
                "title": "Chronic Sleep Disruption",
                "description": (
                    f"Sleep score at {frame['sleep_score']}/100. Deep-stage sleep fragmentation "
                    f"is preventing glymphatic clearance — the brain's overnight detox cycle."
                ),
            })

        # ── Biological Age milestone ──────────────────────────────────────────
        if age_gap >= 10:
            narratives.append({
                "id": "bio_age_critical", "severity": "warning",
                "title": "Accelerated Biological Aging",
                "description": (
                    f"Biological age is {frame['biological_age']}y — +{age_gap:.1f}y ahead "
                    f"of your chronological age. Primary drivers: cumulative SpO₂ deficits "
                    f"and sustained HRV depression."
                ),
            })
        elif age_gap >= 5:
            narratives.append({
                "id": "bio_age_warning", "severity": "warning",
                "title": "Moderate Aging Acceleration",
                "description": (
                    f"Biological age tracking at {frame['biological_age']}y (+{age_gap:.1f}y). "
                    f"HRV and sleep quality are the highest-leverage biomarkers to target now."
                ),
            })

        # ── Optimal fallback ──────────────────────────────────────────────────
        if not narratives:
            narratives.append({
                "id": "optimal", "severity": "success",
                "title": "Optimal Physiological State",
                "description": (
                    f"All biomarkers are within healthy ranges. SpO₂ {spo2}%, "
                    f"BP {bp_sys}/{bp_dia} mmHg, HRV {frame['hrv']}ms — "
                    f"your autonomic system is balanced."
                ),
            })

        return narratives

    # ── Master frame generator ────────────────────────────────────────────────

    def generate_frame(self) -> dict:
        """Produce one complete telemetry payload."""
        drift = self.progress

        stress_index   = self.compute_stress(drift)
        heart_rate     = self.compute_heart_rate(drift)
        hrv            = self.compute_hrv(stress_index)
        skin_temp      = self.compute_skin_temp(drift)
        recovery_score = self.compute_recovery_score(drift)
        blood_oxygen   = self.compute_blood_oxygen(drift, stress_index)
        bp_sys, bp_dia = self.compute_blood_pressure(drift, stress_index)
        sleep_score    = self.compute_sleep_score(drift, stress_index, recovery_score)
        burnout_risk   = self.compute_burnout_risk(stress_index, sleep_score)
        biological_age = self.compute_biological_age()
        wellness_score = self.compute_wellness_score(sleep_score, recovery_score, blood_oxygen, biological_age)

        frame = {
            "timestamp":          datetime.now(timezone.utc).isoformat(),
            "heart_rate":         heart_rate,
            "hrv":                hrv,
            "skin_temp":          skin_temp,
            "stress_index":       stress_index,
            "blood_oxygen":       blood_oxygen,
            "blood_pressure_sys": bp_sys,
            "blood_pressure_dia": bp_dia,
            "sleep_score":        sleep_score,
            "biological_age":     biological_age,
            "burnout_risk":       burnout_risk,
            "recovery_score":     recovery_score,
            "wellness_score":     wellness_score,
            "progress":           int(round(self.progress * 100)),
            "month":              self.month,
        }

        frame["xai_narratives"] = self.generate_xai_narratives(frame)
        return frame
