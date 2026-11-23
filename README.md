# 🦯 SmartSight AI — Closed-Loop Edge ML & IoT White Cane Training Prototype

**Course:** ITT569 (Internet of Things)  
**Interactive Live Demo & Simulator:** [https://nurewnn.github.io/smartsight-ai/](https://nurewnn.github.io/smartsight-ai/)

---

## ✨ Overview
**SmartSight AI** is a supervised closed-loop Internet of Things (IoT) and Edge Machine Learning training prototype designed for first-time young white-cane learners (aged 5–8 years) in a controlled classroom environment.

### What's Inside the Interactive Web App (`index.html`):
1. **🧒 Tab 1: 2D Student Cane Simulator**
   - Step A: Choose Curriculum Training Level (**Level 1: Hold & Basic**, **Level 2: Sweep Only**, **Level 3: Sweep + Obstacle Distance**, **Final Assessment**).
   - Step B: Simulate the 4 Edge ML Movement Classifications (**`C1` Target Sweep [PASS]**, **`C2` Incomplete Sweep [ERROR]**, **`C3` Reversed Sweep [ERROR]**, **`C4` Irregular Sweep [ERROR]**).
   - Real-time 50 Hz MPU-6050 gyroscope/accelerometer waveform, VL53L0X laser ranging slider (`40–70 cm` target band), haptic vibration alert (`GPIO 25`), and 5-consecutive-success Teacher Progression Gate.
2. **🦯 Tab 2: Physical White Cane Hardware Assembly**
   - Interactive Exploded View vs. Assembled View on the physical white cane showing ergonomic placement across Zone 1 (Rubber Grip), Zone 2 (Upper Shaft Smart Box), and Zone 3 (Lower Shaft Tip).
3. **⚡ Tab 3: How a Cane Sweep Travels (End-to-End Packet Journey)**
   - Step-by-step animated data flow from physical I²C sensors (`0x68` MPU-6050 & `0x29` VL53L0X) → 2-second sliding window → ESP32 C++ Decision Tree → Haptic Feedback → Firebase Realtime Database → Teacher Dashboard.
4. **🔌 Tab 4: Cirkit Designer Wiring Guide**
   - Component-by-component breakdown of the ESP32 DevKit V1, MPU-6050, VL53L0X, Motor Driver, and Coin Vibration Motor schematic.
