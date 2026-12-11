# 🔥 Physics-Based Boiler Digital Twin

## 🚀 Overview

The **Physics-Based Boiler Digital Twin** is a real-time industrial boiler simulation and monitoring platform built using **first-principles thermodynamics, heat transfer, fluid dynamics, and control engineering**. Unlike traditional machine learning models, this digital twin predicts boiler behavior by solving the actual governing equations of mass, energy, and momentum conservation.

The system continuously estimates and forecasts **temperature, pressure, water level, steam quality, and thermal performance** using a high-fidelity Differential-Algebraic Equation (DAE) model integrated with real hardware sensors and a modern web dashboard.

---

## 🎯 Key Features

* Real-time boiler state estimation
* Physics-based digital twin (No black-box ML)
* Temperature, pressure, and water-level prediction
* Extended Kalman Filter (EKF) sensor fusion
* Live industrial dashboard
* Predictive maintenance capabilities
* Industrial safety monitoring
* Steam-table based thermodynamic calculations
* High-speed simulation engine
* Hardware-in-the-loop integration

---

## 📊 Performance Metrics

| Metric             | Result           |
| ------------------ | ---------------- |
| Temperature RMSE   | 2.01 °C          |
| Temperature MAPE   | 0.46%            |
| Pressure MAPE      | 1.16%            |
| Mass Conservation  | 100%             |
| Entropy Compliance | 100%             |
| Validation Tests   | 1000/1000 Passed |
| Prediction Speed   | 12.6 ms          |

---

## 🏗️ System Architecture

```text
ESP32 Sensors
      │
      ▼
Serial Communication
      │
      ▼
Python Physics Engine
      │
      ├── Thermodynamic Solver
      ├── Steam Property Engine
      ├── Extended Kalman Filter
      └── Data Logger
      │
      ▼
REST API
      │
      ▼
Next.js Dashboard
      │
      ├── Live Monitoring
      ├── Forecasting
      ├── Heat Maps
      └── Predictive Analytics
```

---

## ⚙️ Governing Physics Equations

### 1. Mass Conservation

```math
\frac{dM_{total}}{dt} = \dot{m}_{fw} - \dot{m}_{s}
```

### 2. Energy Conservation

```math
\frac{dE_{total}}{dt}
=
Q_{heater}
-
Q_{loss}
-
\dot{m}_{s}h_{s}
+
\dot{m}_{fw}h_{fw}
```

### 3. Metal Wall Energy Balance

```math
M_mC_m\frac{dT_{wall}}{dt}
=
Q_{heater}
-
Q_{transfer}
-
Q_{wall-loss}
```

Heat Transfer:

```math
Q_{transfer}
=
U_{eff}A_{heater}(T_{wall}-T_{water})
```

Effective Heat Transfer Coefficient:

```math
U_{eff}
=
\frac{1}
{
\frac{1}{H_{total}}
+
R_{fouling}
}
```

---

### 4. DAE Matrix Formulation

The complete boiler dynamics are represented as:

```math
C \cdot X = D
```

where

```math
X=
\begin{bmatrix}
dP/dt\\
dV_{dw}/dt\\
d\phi/dt\\
\dot{m}_{g}
\end{bmatrix}
```

State Variables:

| Symbol | Description      |
| ------ | ---------------- |
| P      | Boiler Pressure  |
| Vdw    | Downcomer Volume |
| φ      | Steam Quality    |
| Twall  | Wall Temperature |

---

### 5. Void Fraction Model

Based on the Zuber-Findlay Drift Flux Correlation:

```math
\alpha
=
\frac{\rho_w}
{\rho_w-\rho_s}
\left(
1
-
\frac{\ln(1+\phi\gamma)}
{\phi\gamma}
\right)
```

where

```math
\gamma=
\frac{\rho_w-\rho_s}
{\rho_s}
```

---

### 6. Critical Heat Flux (CHF)

Zuber Correlation:

```math
q''_{CHF}
=
0.131 h_{fg}\rho_s
\left[
\frac{\sigma g(\rho_w-\rho_s)}
{\rho_s^2}
\right]^{0.25}
```

---

### 7. Nucleate Boiling Correlation

Thom (1966):

```math
\Delta T
=
22.65
\left(
\frac{q''}{10^6}
\right)^{0.5}
e^{-P/8.7\times10^6}
```

---

### 8. Extended Kalman Filter

State Vector:

```math
x=[T,P,V]
```

Jacobian Approximation:

```math
F_{ij}
=
\frac
{
f_i(x+\delta e_j)
-
f_i(x-\delta e_j)
}
{2\delta}
```

---

## 🌡️ Thermodynamic Modeling

The digital twin uses **IAPWS-97 International Steam Tables** for:

* Saturation Temperature
* Density
* Enthalpy
* Internal Energy
* Entropy
* Specific Volume
* Latent Heat of Vaporization

Features:

* Cubic spline interpolation
* Analytical derivatives
* High-speed lookup engine
* 100× faster than direct steam-table calls

---

## 🛠️ Hardware Components

| Component           | Purpose              |
| ------------------- | -------------------- |
| ESP32 DevKit        | Main Controller      |
| PT100 RTD           | Temperature Sensor   |
| MAX31865            | RTD Interface        |
| ADS1115             | 16-bit ADC           |
| Pressure Transducer | Pressure Measurement |
| Hall Flow Meter     | Flow Measurement     |
| SSR Relay           | Heater Control       |
| Float Switches      | Safety Protection    |

---

## 💻 Technology Stack

### Firmware

* C++
* Arduino Framework
* java

### Physics Engine

* Python
* NumPy
* SciPy
* IAPWS-97

### Sensor Fusion

* Extended Kalman Filter (EKF)

### Communication

* PySerial
* REST APIs

### Frontend

* Next.js
* React
* TypeScript

### Visualization

* Recharts
* Real-Time Charts
* 3D Heatmaps

### Deployment

* Vercel
* GitHub

---

## 📂 Project Structure

```bash
Physics-Based-Boiler-Digital-Twin/
│
├── boiler-model/
│   ├── config/
│   ├── core/
│   ├── physics/
│   ├── engine/
│   ├── tests/
│   └── results/
│
├── boiler-dashboard/
│   ├── serial_proxy.py
│   ├── esp32_boiler.ino
│   └── app/
│
├── docs/
├── assets/
├── README.md
└── requirements.txt
```

---

## 🧪 Validation Results

### Automated Testing

✅ 1000/1000 Test Cases Passed

Coverage Includes:

* Matrix Solver Verification
* Energy Conservation
* Mass Conservation
* Entropy Production
* Pressure Prediction
* Temperature Prediction
* Void Fraction Calculations

---

## 🌍 Industrial Applications

### Predictive Maintenance

Detect efficiency degradation, fouling, and scaling before failure occurs.

### Virtual Commissioning

Test control strategies digitally before deployment.

### Operator Training

Enable safe and realistic training environments.

### Process Optimization

Improve efficiency while reducing operational costs.

### Industry 4.0 Integration

Connect physical assets with intelligent digital replicas.

---

## 🔮 Future Enhancements

* AI-Assisted Fault Prediction
* Cloud-Based Digital Twin Platform
* Reinforcement Learning Control
* CFD Combustion Modeling
* Industrial IoT Connectivity
* Multi-Boiler Simulation
* Edge AI Deployment on ESP32

---

## 📜 License

This project is developed for educational, research, and industrial digital twin applications.

Contributions, improvements, and collaborations are welcome.

---

### ⭐ If you found this project useful, please consider giving it a star on GitHub.

**Built with Thermodynamics, Numerical Methods, Industrial IoT, and Control Engineering to create a high-fidelity Industrial Boiler Digital Twin.**
