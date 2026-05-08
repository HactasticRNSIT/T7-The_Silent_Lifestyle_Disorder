Here is the updated Engineering Specification for the development team. This document transitions the project from the current frontend-simulated "dummy" logic to a robust AI-driven backend architecture.

# File 1: AI Engineering Specification

**Focus:** Replacing frontend placeholders with the "Physiologic Narrative" and Inference Brain for the Digital Twin.

### 1. The Synthetic Deterioration Engine

The frontend currently uses linear drift formulas in `useHealthData.js` to simulate decay. The AI backend must replace these dummy increments with a sophisticated **Physiologic Narrative** using Synthea or custom time-series modeling to reflect sub-clinical decay.

**Logic Requirements for Transition:**

* **Vascular Decay:** Instead of simple math, implement a model that increases **Blood Pressure** from the baseline ($120/80$ mmHg) toward a hypertensive state ($150/95$ mmHg) based on sedentary user profiles.
* **Hypoxic Events:** Replace the current random drift with a scripted "Silent" Sleep Apnea event where **Blood Oxygen (SpO2)** drops from $98\%$ to $88\%$ during specific simulation timestamps.
* **Autonomic Stress:** Calculate the inverse relationship between **Stress Index** and **HRV**, ensuring that as stress climbs toward $85/100$, the HRV reflects a corresponding drop to $\approx35$ ms.

### 2. The Biomarker Algorithms (The Math)

Replace frontend constants with server-side calculations that drive the **Biological Age Compass** rings.

* **Dynamic Age Gap:** $Age_{Gap} = \text{Scenario\_Progress} \times 15$.
* **Total Biological Age:** $Age_{Biological} = Age_{Chronological\_Input} + Age_{Gap}$.
* **Burnout Risk Score:** Aggregate the **Stress Index** and **Sleep Score** into a 0–100 probability index.
* **Wellness Score:** Implement the weighted formula: $(Sleep \times 0.4) + (Recovery \times 0.3) + (Oxygen \times 0.2) - (Age\_Gap \times 2)$.

### 3. The Explainable Storyteller (XAI)

The **Explainable Risk System** component requires a **SHAP-based Narrative** to replace hardcoded strings.

* **Logic:** Identify the #1 contributing delta (e.g., dropping SpO2).
* **Output Requirement:** "Your biological age is tracking +12 years ahead of your profile. This is primarily driven by a 10% drop in Blood Oxygen levels, indicating potential silent apnea events."

---

# File 2: Backend Engineering Specification

**Focus:** Replacing the frontend's local state generation with real-time **Telemetry Pipes** and a **Profile-Driven API**.

### 1. Real-Time Telemetry Layer (WebSockets)

The backend must take over the `setInterval` logic currently found in `useHealthData.js` and broadcast data at **1Hz**.

**Payload Contract (Replacing Dummy State):**

```json
example: 
{
  "timestamp": "ISO-8601",
  "heart_rate": 72,
  "hrv": 54,
  "blood_oxygen": 94,
  "blood_pressure_sys": 135,
  "blood_pressure_dia": 88,
  "sleep_score": 62,
  "biological_age": 42.5,
  "burnout_risk": 35,
  "recovery_score": 70,
  "progress": 40
}

```

* **Baseline Sync:** On connection, the backend must send the `BASELINES` object (e.g., $60$ BPM, $98\%$ SpO2, $120/80$ mmHg) to populate the "BASE" badges in the HUD.

### 2. The Digital Twin Profile API (REST)

The `HealthSandbox` component now captures user data via a glassmorphic form instead of sliders.

* **Endpoint:** `POST /v1/user/profile`.
* **Inputs:** `height (cm)`, `weight (kg)`, `chronologicalAge (Years)`.
* **Function:** The backend must receive these values to re-calculate the "starting point" for all AI drift models and anchor the **Biological Age Compass**.

### 3. Integration Roadmap

* **Variable Consistency:** Ensure the backend uses the exact keys established in the refactored frontend: `blood_pressure_sys`, `blood_pressure_dia`, `blood_oxygen`, and `sleep_score`.
* **Source of Truth:** All "Month X/12" progress calculations must be moved from the frontend `App.jsx` header to the backend's scenario clock.
* **Reporting:** Maintain the logic for the **Live Report** wellness score weights and ensure data is provided to support the "Generate Clinical PDF" (native print) functionality.