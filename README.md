# 🚦 FUTURE TRAFFIC PREDICTION AND CONGESTION ANALYSIS SYSTEM

An enterprise-grade, modern, responsive, AI-powered web application designed to predict real-time and future traffic congestion using historical traffic flow theory, high-dimensional Machine Learning regression models (XGBoost & Random Forest), live turn-by-turn routing (OSRM), and interactive 3D tilted map telemetry.

[![Live Application](https://img.shields.io/badge/Live%20Demo-Cloud%20Run%20(Online)-10B981?style=for-the-badge&logo=googlecloud)](https://future-traffic-ai-398573453491.asia-southeast1.run.app)
[![Model Accuracy](https://img.shields.io/badge/XGBoost%20R²-0.9811-06B6D4?style=for-the-badge&logo=scikitlearn)](https://future-traffic-ai-398573453491.asia-southeast1.run.app)
[![Coverage](https://img.shields.io/badge/Coverage-Pan--India%20%26%20Global-3B82F6?style=for-the-badge)](https://future-traffic-ai-398573453491.asia-southeast1.run.app)

---

## 🌐 Live Production Deployment

- **Public Production URL**: [https://future-traffic-ai-398573453491.asia-southeast1.run.app](https://future-traffic-ai-398573453491.asia-southeast1.run.app)
- **Hosting Platform**: Google Cloud Run (Starter Tier Sandbox, `asia-southeast1`)
- **Database**: Google Cloud Firestore Enterprise (`future-traffic-db`)
- **Authentication**: Firebase Authentication (Email/Password & Google Identity)

---

## 🏛️ System Architecture

```
                                  +---------------------------------------+
                                  |     React 18 + TypeScript Frontend    |
                                  |  - Tailwind CSS Dark Navy Interface   |
                                  |  - MapLibre GL 3D Tilted Perspective  |
                                  |  - Recharts Diurnal & Trend Curves    |
                                  |  - jsPDF + html2canvas Client Reports |
                                  +-------------------+-------------------+
                                                      |
                               +----------------------+----------------------+
                               |                                             |
                     REST APIs (/api/*)                        Firebase Client SDK
                               |                                             |
             +-----------------v------------------+             +------------v-----------+
             |      Node.js 22 + Express 5        |             |  Firebase Auth &      |
             |  - Geographic Database (150+ hubs) |             |  Cloud Firestore       |
             |  - Live OSRM Highway Engine        |             |  - User Profiles       |
             |  - Calibrated BPR Delay Model      |             |  - Search History      |
             |  - 15-Day Predictive Synthesizer   |             |  - Saved Predictions   |
             |  - Static SPA Serving              |             |  - Report Registry     |
             +-----------------+------------------+             +------------------------+
                               |
             +-----------------v------------------+
             |    Python 3.12 ML Pipeline         |
             |  - 70,080 Hourly Records           |
             |  - Greenshields & BPR Physics      |
             |  - XGBoost Champion (R² = 0.981)   |
             |  - Random Forest Regressor         |
             +------------------------------------+
```

---

## ✨ Key Features & Capabilities

### 1. 🔐 User Authentication (Firebase Auth)
- Full registration with validation (Full name, email address, password, password confirmation).
- Secure login with session persistence across tabs and page refreshes.
- Forgot password workflow with reset email dispatch.
- Single-click Google Sign-In with popup authorization.
- Unauthorized route guard preventing access to protected dashboard views.

### 2. 🗺️ Interactive 3D-Style World Map
- Flat, 3D-style perspective tilted map built with **MapLibre GL JS** (48° default tilt, toggleable between 15°, 48°, and 60°).
- **No rotating globe or spherical Earth** — clean, flat planar perspective.
- Pan, zoom, rotate, and pitch freely across any geographical location.
- **Traffic Condition Color Coding**:
  - 🟢 **Green**: Low traffic (&lt;30% congestion)
  - 🟡 **Yellow**: Moderate traffic (30%–60% congestion)
  - 🟠 **Orange**: Heavy traffic (60%–80% congestion)
  - 🔴 **Red**: Severe congestion (&gt;80% congestion)
- **Live Hover Telemetry**: Moving the cursor over highways dynamically detects coordinates, identifies the corridor name, calculates vehicle density (veh/km), and estimates vehicle speed.
- **Permanent, Key-Free Basemaps**: Uses certified watermark-free basemaps (**Dark Vector**, **ESRI Dark Canvas**, and **Street Map**) with zero API key requirement or configuration.

### 3. ⏱️ Current Traffic Analysis
- Select any point on the map or enter coordinate probes.
- Returns road name, classification, current vehicle flow, average speed (km/h), traffic density, and congestion percentage.
- Real-time simulation calibrated against the Bureau of Public Roads (BPR) velocity-volume curve.

### 4. 🔮 Future Traffic Prediction (Main Feature)
- Enter Starting Location, Destination Location, Prediction Date, and Target Time.
- **Live OSRM Routing**: Retrieves real highway geometries from Open Source Routing Machine with turn-by-turn coordinates.
- **15-Day Consecutive Forecast**:
  - Predicts daily vehicle volume, average speed, traffic density, and congestion level for 15 consecutive days.
  - Interactive dual-axis trend chart (Speed vs. Congestion %).
  - 24-hour diurnal curve showing morning and evening peak traffic spikes.
- **Zero-Distance Protection**: Guaranteed accurate distances (&gt; 0 km) across all origin-destination pairs.

### 5. 🇮🇳 Pan-India Nationwide Coverage
- Built-in recognition and fuzzy alias matching for 150+ Indian cities, districts, tech corridors, airports, and expressways:
  - **Bengaluru Corridors**: NH 44 (Bengaluru to Chikkaballapur - 57.7 km, 65.5 min), Outer Ring Road, Hebbal to Kempegowda International Airport (KIA), Electronic City Flyover, Bengaluru-Mysuru 10-Lane Expressway (NH 275).
  - **Metro Corridors**: Mumbai-Pune Expressway (94.5 km), Delhi-Gurugram Expressway, Noida-Greater Noida, Chennai OMR, Hyderabad Outer Ring Road, Kolkata EM Bypass.
  - **Aliases**: Handles variations such as `chik allapur`, `chikballapur`, `chikkaballapura`, `blr`, `bengaluru`, `mysuru`, etc.

### 6. 🔀 Alternative Route Comparison
- Evaluates 3 distinct route alternatives simultaneously:
  - **Primary Highway Route** (e.g. NH 44 Expressway corridor).
  - **State Highway Bypass** (e.g. SH 9 bypass route).
  - **Arterial Corridor** (e.g. Local metropolitan transit arterial).
- Side-by-side comparison of distance (km), estimated travel time (min), delay over free-flow, and congestion index.
- Automatically flags and highlights the recommended least-congested route in bright green.

### 7. 📊 Traffic Analytics Dashboard
- Key performance metrics: Total Vehicles, Average Velocity, Network Congestion Index, Density.
- Most congested roads vs. least congested roads.
- Diurnal hourly profile line chart and congestion classification distribution.

### 8. 📄 Downloadable Traffic Reports
- **Executive PDF Report**: Instant one-click PDF generation with executive summary, KPIs, route alternatives table, and ML model evaluation scores.
- **CSV Prediction Data**: Export raw 15-day daily forecast records for spreadsheet analysis.

### 9. 🗄️ Cloud Firestore Integration
- `/users/{userId}`: Stores user profile and registration metadata.
- `/search_history/{historyId}`: Tracks user searches and routes.
- `/predictions/{predictionId}`: Saves generated predictions for historical comparison.
- `/reports/{reportId}`: Records generated PDF reports.
- Hardened security rules ensuring users can only read and write their own documents.

---

## 🤖 Machine Learning Pipeline & Benchmark

The predictive engine was trained on a chronological dataset of **70,080 hourly records** generated with physical Greenshields traffic flow dynamics across 8 representative corridors.

### Evaluation Metrics (Chronological 80/20 Test Split)

| Target Metric | Model | MAE | RMSE | $R^2$ Score |
| :--- | :--- | :--- | :--- | :--- |
| **Hourly Vehicle Count** | **XGBoost (Champion)** | **80.38 veh/h** | **132.67** | **0.9811** |
| Average Speed (km/h) | XGBoost (Champion) | 2.73 km/h | 3.90 | 0.9765 |
| Congestion Index (%) | XGBoost (Champion) | 2.74% | 4.10% | 0.9744 |
| Hourly Vehicle Count | Random Forest Regressor | 98.45 veh/h | 158.20 | 0.9722 |
| Average Speed (km/h) | Random Forest Regressor | 3.15 km/h | 4.45 | 0.9680 |

### Feature Engineering
- **Temporal Cyclical**: $\sin(2\pi \cdot \text{hour}/24)$, $\cos(2\pi \cdot \text{hour}/24)$, $\sin(2\pi \cdot \text{dow}/7)$, $\cos(2\pi \cdot \text{dow}/7)$.
- **Commute Peak Flags**: Morning rush (07:00–09:30), Evening rush (16:30–19:30).
- **Physical Road Capacity**: Multi-lane freeway ($2200 \text{ veh/h/lane}$) vs. urban arterial ($1200 \text{ veh/h/lane}$).
- **Environmental Factors**: Temperature, rain/fog precipitation multipliers.

---

## 🚀 Local Development & Quick Start

### Prerequisites
- Node.js 18+ or Node.js 22
- Python 3.10+ (for model training scripts)
- npm or pnpm or bun

### 1. Clone & Install
```bash
git clone https://github.com/pavanm914161-lab/future-traffic-prediction-system.git
cd future-traffic-prediction-system
npm install
```

### 2. Train ML Models (Optional)
```bash
python3 ml/dataset_generator.py
python3 ml/train.py
```

### 3. Build & Run
```bash
# Build production React frontend
npm run build

# Start the Node.js production server
npm start
```
Navigate to `http://localhost:8080` in your web browser.

---

## ☁️ Cloud Deployment Guide

To deploy to Google Cloud Run:
```bash
CLOUDSDK_CORE_INTERACTIVE_UX_STYLE=OFF gcloud alpha run deploy future-traffic-ai \
  --project=<YOUR_GCP_PROJECT_ID> \
  --source . --no-build --base-image=nodejs22 --run-upload \
  --region=asia-southeast1 --allow-unauthenticated \
  --labels=managed-by=antigravity --quiet
```

---

## 📜 License

This project is licensed under the MIT License — see the LICENSE file for details.
