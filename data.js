// =========================================================================
// SMARTSIGHTKIT — HARDWARE BOM, 8 TUTORIAL STEPS, PIN MAPS & FIRMWARE DATA
// =========================================================================

export const PARTS = [
  {
    id: 'cane',
    qty: '1×',
    name: 'White cane — rubber grip, white/red shaft & roller tip',
    shortLabel: 'White cane',
    category: 'MECHANICAL PLATFORM',
    fittedInStep: 2,
    description:
      'A lightweight child-sized folding/rigid white cane (ages 5–8). The safety-critical tip and upper grip ergonomics remain unmodified so the child learns authentic Orientation & Mobility handling.',
    specs: [
      ['LENGTH', '90–105 cm (child-sized O&M baseline)'],
      ['ZONES', 'Zone 1 Grip · Zone 2 Upper Box · Zone 3 Tip Mount'],
      ['BALANCE', 'Electronics placed near top grip to keep tip light'],
      ['EST. COST', 'RM 25–35 (student prototype structure)']
    ]
  },
  {
    id: 'enclosure',
    qty: '1×',
    name: '3D-printed upper shaft enclosure & lower ToF clamp bracket',
    shortLabel: 'Upper box + ToF clamp',
    category: 'MECHANICAL MOUNTING',
    fittedInStep: 3,
    description:
      'Two rigid clamp-on mounts: a compact upper housing right below the rubber grip holding the ESP32, MPU-6050, driver and battery, plus an angled lower collar near the cane tip holding the VL53L0X laser sensor.',
    specs: [
      ['MATERIAL', 'PLA / ABS shell with smooth snag-free edges'],
      ['UPPER BOX', '74 × 44 × 24 mm · snaps beneath rubber handle'],
      ['LOWER CLAMP', '15 cm above roller tip · faces forward along arc'],
      ['EST. COST', 'RM 10–15 (casing & attachments)']
    ]
  },
  {
    id: 'esp32',
    qty: '1×',
    name: 'ESP32 DevKit V1 (30-pin, dual-core Wi-Fi MCU)',
    shortLabel: 'ESP32 DevKit V1',
    category: 'CONTROLLER',
    fittedInStep: 3,
    description:
      'Main edge controller. Reads both I²C sensors at 50 Hz, runs stationary calibration and 2-second window feature extraction, executes the exported C++ Decision Tree classifier locally (< 2 ms), drives the haptic motor, and syncs JSON summaries over Wi-Fi.',
    specs: [
      ['MCU', 'Xtensa Dual-Core 32-bit LX6 @ 240 MHz'],
      ['LOGIC LEVEL', '3.3 V (never apply 5 V to GPIO inputs)'],
      ['I²C PINS', 'GPIO 21 (SDA) · GPIO 22 (SCL)'],
      ['GPIO LIMIT', '12 mA safe per pin (motor needs external driver)'],
      ['CONNECTIVITY', '2.4 GHz Wi-Fi (HTTPS REST to Firebase RTDB)']
    ]
  },
  {
    id: 'mpu6050',
    qty: '1×',
    name: 'MPU-6050 6-axis IMU module (3-axis accel + 3-axis gyro)',
    shortLabel: 'MPU-6050 IMU',
    category: 'MOTION SENSOR',
    fittedInStep: 3,
    description:
      'Supplies three-axis linear acceleration (ax, ay, az) and angular velocity (gx, gy, gz) over I²C for classifying the four sweeping movement patterns (C1 Target, C2 Incomplete, C3 Reversed, C4 Irregular).',
    specs: [
      ['INTERFACE', 'I²C bus (default address 0x68, AD0 → GND)'],
      ['SAMPLE RATE', '50 Hz (100 samples per 2-second ML window)'],
      ['SUPPLY', '3.3 V (GY-521 breakout board)'],
      ['LIFECYCLE NOTE', 'TDK/InvenSense EOL (Jul 2023); lecturer-approved prototype part'],
      ['EST. COST', 'RM 10–15']
    ]
  },
  {
    id: 'vl53l0x',
    qty: '1×',
    name: 'VL53L0X Time-of-Flight (ToF) laser distance sensor',
    shortLabel: 'VL53L0X ToF',
    category: 'OPTICAL RANGING SENSOR',
    fittedInStep: 4,
    description:
      'Measures sensor-to-target distance in millimetres using an eye-safe 940 nm VCSEL laser. Used in Level 3 and Final Assessment to verify the child stops inside the 40–70 cm controlled obstacle target band.',
    specs: [
      ['INTERFACE', 'Shared I²C bus (default address 0x29) + optional XSHUT'],
      ['WORKING RANGE', '20–100 cm classroom station (max 2 m nominal)'],
      ['ACCURACY GOAL', 'MAE ≤ 3 cm validated against a physical ruler'],
      ['SUPPLY', '3.3 V VIN · mounted near lower cane tip'],
      ['EST. COST', 'RM 15–25']
    ]
  },
  {
    id: 'motor',
    qty: '1×',
    name: 'Coin vibration motor (10 mm flat ERM, 3 V)',
    shortLabel: 'Coin vibration motor',
    category: 'HAPTIC ACTUATOR',
    fittedInStep: 2,
    description:
      'Provides immediate, silent tactile correction directly under the learner’s fingers on the rubber grip when a sweep fails (C2, C3, C4) or the distance is out of band—keeping feedback local without depending on cloud latency.',
    specs: [
      ['VOLTAGE', '3.0–3.3 V DC'],
      ['DRAW CURRENT', '60–85 mA (too high for raw ESP32 GPIO)'],
      ['MOUNTING', 'Recessed pad inside rubber handle grip (Zone 1)'],
      ['EST. COST', 'RM 5–8']
    ]
  },
  {
    id: 'driver',
    qty: '1×',
    name: 'MOSFET driver stage (2N7000 + 220 Ω + 10 kΩ + 1N4007) / TB6612FNG',
    shortLabel: 'Motor driver stage',
    category: 'PROTECTION CIRCUIT',
    fittedInStep: 5,
    description:
      'Isolates the ESP32 GPIO 25 pin from inductive motor current spikes. Switches the vibration motor cleanly via PWM—either as a compact N-channel MOSFET + flyback diode (proposal spec) or a red TB6612FNG breakout board (Cirkit spec).',
    specs: [
      ['CONTROL PIN', 'ESP32 GPIO 25 (PWM-capable digital output)'],
      ['PROTECTION', '1N4007 flyback diode suppresses back-EMF spikes'],
      ['PULL-DOWN', '10 kΩ gate resistor keeps motor OFF during boot'],
      ['EST. COST', 'RM 3–5']
    ]
  },
  {
    id: 'battery',
    qty: '1×',
    name: '3.7 V LiPo battery + TP4056 charger & regulator module',
    shortLabel: '3.7V LiPo + TP4056',
    category: 'PORTABLE POWER',
    fittedInStep: 5,
    description:
      'Makes the classroom prototype completely untethered. Includes over-charge/over-discharge protection and regulated output feeding the ESP32 and motor rail with a shared common ground.',
    specs: [
      ['CELL', '3.7 V 1000 mAh protected LiPo pouch'],
      ['CHARGER', 'TP4056 USB-C protected charger + 5 V boost/LDO'],
      ['RUNTIME', '~4–5 hours continuous classroom demo'],
      ['EST. COST', 'RM 20–30']
    ]
  },
  {
    id: 'wires',
    qty: '1×',
    name: '4-core shielded I²C shaft cable, jumper wires & zip clips',
    shortLabel: 'Shaft cable & jumpers',
    category: 'INTERCONNECT',
    fittedInStep: 6,
    description:
      'Color-coded jumper wires inside the upper box plus a slim 4-core cable (3V3, GND, SDA, SCL) routed cleanly down the white shaft to the VL53L0X clamp with strain-relief clips so nothing snags.',
    specs: [
      ['I²C BUS', 'Blue SDA (GPIO 21) · Yellow SCL (GPIO 22)'],
      ['POWER RAILS', 'Red 3.3 V / 5 V · Black Common GND'],
      ['SAFETY', 'Flush cable clips along shaft; zero hanging loops'],
      ['EST. COST', 'RM 10–15']
    ]
  }
];

export const STEPS = [
  {
    id: 'parts',
    num: '01',
    short: 'Parts',
    eyebrow: 'GET READY · STEP 1 OF 8',
    title: 'GATHER THE PARTS',
    badgeTitle: 'WORKBENCH',
    badgeSub: 'Step 1 · Gather the parts',
    intro:
      'Everything for SmartSight AI — a closed-loop IoT white cane with on-device Edge ML sweep classification and laser distance sensing. Lay the parts out on the mat, tick each one off, or click any 3D part for specs.',
    note:
      'Budget target is RM 98–148 (ESP32 already secured). TDK/InvenSense issued an EOL notice for MPU-6050; keep this lifecycle caveat documented in your report.'
  },
  {
    id: 'grip',
    num: '02',
    short: 'Grip & Motor',
    eyebrow: 'BUILD · STEP 2 OF 8',
    title: 'FIT THE HAPTIC GRIP',
    badgeTitle: 'WORKBENCH',
    badgeSub: 'Step 2 · Fit the coin vibration motor',
    intro:
      'Mount the flat 10 mm coin vibration motor inside Zone 1 (the rubber handle grip) where the child’s palm rests. Placing haptic feedback directly under the fingers delivers quiet, immediate correction in under 20 ms.',
    needs: [
      { qty: '1×', label: 'White cane (rubber grip top section)' },
      { qty: '1×', label: '10 mm flat coin vibration motor (3 V)' },
      { qty: '1×', label: 'Thin foam isolator pad & heat-shrink sleeve' }
    ],
    tasks: [
      {
        text: 'Position the flat coin vibration motor flush against the front-side recess of the rubber grip (Zone 1).',
        focus: 'motor'
      },
      {
        text: 'Route the twin red/blue motor leads neatly downward into the Zone 2 collar beneath the handle.',
        focus: 'grip'
      },
      {
        text: 'Wrap the slim grip sleeve securely so the child feels clear vibrations with zero rough edges.',
        focus: 'cane'
      }
    ],
    note:
      'Use brief, gentle PWM pulses (150 ms) so young learners aged 5–8 are guided calmly without being startled.'
  },
  {
    id: 'brain',
    num: '03',
    short: 'ESP32 & IMU',
    eyebrow: 'BUILD · STEP 3 OF 8',
    title: 'MOUNT ESP32 & MPU-6050',
    badgeTitle: 'WORKBENCH',
    badgeSub: 'Step 3 · Mount upper enclosure, ESP32 & IMU',
    intro:
      'Clip the upper electronics housing just beneath the rubber grip (Zone 2) so the cane’s center of gravity stays near the wrist. Fix the MPU-6050 rigidly inside so its yaw axis aligns cleanly with the cane sweep.',
    needs: [
      { qty: '1×', label: '3D-printed upper shaft enclosure' },
      { qty: '1×', label: 'ESP32 DevKit V1 (30-pin board)' },
      { qty: '1×', label: 'MPU-6050 6-axis IMU breakout board' }
    ],
    tasks: [
      {
        text: 'Clamp the upper enclosure tightly onto the white shaft immediately below the rubber grip.',
        focus: 'enclosure'
      },
      {
        text: 'Seat the ESP32 DevKit V1 inside with its USB port facing downward for easy firmware flashing.',
        focus: 'esp32'
      },
      {
        text: 'Screw the MPU-6050 flat onto the inner boss with its X/Y markings aligned to the cane shaft so gyro yaw (gz) cleanly captures lateral sweeps.',
        focus: 'mpu6050'
      }
    ],
    note:
      'MPU-6050 has no magnetometer and gyro integration drifts over time. Rigid mounting plus a 10-second stationary neutral calibration at session start prevents axis slip.'
  },
  {
    id: 'tof',
    num: '04',
    short: 'ToF Sensor',
    eyebrow: 'BUILD · STEP 4 OF 8',
    title: 'ATTACH THE VL53L0X',
    badgeTitle: 'WORKBENCH',
    badgeSub: 'Step 4 · Attach the lower laser rangefinder',
    intro:
      'Attach the featherweight VL53L0X Time-of-Flight laser bracket near the red lower section of the shaft (Zone 3). Point its optical aperture straight ahead toward the classroom practice target.',
    needs: [
      { qty: '1×', label: 'VL53L0X Time-of-Flight breakout module' },
      { qty: '1×', label: 'Lower shaft clamp bracket' },
      { qty: '2×', label: 'M2.5 nylon screws' }
    ],
    tasks: [
      {
        text: 'Slide the lower sensor clamp 15 cm above the roller tip so it stays clear of floor scrapes.',
        focus: 'vl53l0x'
      },
      {
        text: 'Align the VL53L0X optical window forward parallel to the floor to scan the 40–70 cm target band.',
        focus: 'vl53l0x'
      },
      {
        text: 'Measure and record the physical offset between the optical window and the cane tip for ruler calibration.',
        focus: 'cane'
      }
    ],
    note:
      'The VL53L0X measures a single narrow field of view (not a 3D map). Always validate readings against a ruler at 20, 40, 60, 80 and 100 cm (target MAE ≤ 3 cm).'
  },
  {
    id: 'power',
    num: '05',
    short: 'Driver & Power',
    eyebrow: 'BUILD · STEP 5 OF 8',
    title: 'FIT DRIVER & BATTERY',
    badgeTitle: 'WORKBENCH',
    badgeSub: 'Step 5 · Fit MOSFET/TB6612 driver & LiPo pack',
    intro:
      'Install the motor driver protection stage and the protected 3.7 V LiPo battery pack inside the Zone 2 housing. Never power the vibration motor directly from an ESP32 GPIO pin.',
    needs: [
      { qty: '1×', label: 'MOSFET stage (2N7000 + 1N4007) or TB6612FNG' },
      { qty: '1×', label: '3.7 V 1000 mAh LiPo battery + TP4056 charger' },
      { qty: '1×', label: 'Slide power switch & common ground bus' }
    ],
    tasks: [
      {
        text: 'Place the motor driver stage next to the ESP32 inside Zone 2 so GPIO 25 switches the motor safely.',
        focus: 'driver'
      },
      {
        text: 'Secure the protected 3.7 V LiPo pack and TP4056 regulator in the rear slot of the enclosure.',
        focus: 'battery'
      },
      {
        text: 'Verify common ground continuity across battery, ESP32, sensors, and motor driver before switching ON.',
        focus: 'enclosure'
      }
    ],
    note:
      'Switch the Driver toggle in the top header between "MOSFET Stage" (proposal baseline) and "TB6612 Board" (your Cirkit Designer red module) to inspect both 3D hardware layouts!'
  },
  {
    id: 'wiring',
    num: '06',
    short: 'Wiring',
    eyebrow: 'BUILD · STEP 6 OF 8',
    title: 'WIRE IT UP',
    badgeTitle: 'WORKBENCH · X-RAY',
    badgeSub: 'Step 6 · Shared I²C bus & motor driver wiring',
    intro:
      'The cane and enclosure switch to X-ray ghost mode so every wire stands out cleanly. Both MPU-6050 (0x68) and VL53L0X (0x29) share the ESP32 hardware I²C bus on GPIO 21 (SDA) and GPIO 22 (SCL). Hover or click any pin row to highlight its 3D wire!',
    note:
      'Always check I²C addresses with an I²C scanner sketch first (expect 0x68 and 0x29). Keep the 4-core shaft cable taped flush to the shaft with zero loose loops.'
  },
  {
    id: 'code',
    num: '07',
    short: 'Code & ML',
    eyebrow: 'PROGRAM · STEP 7 OF 8',
    title: 'UPLOAD EDGE ML CODE',
    badgeTitle: 'WORKBENCH · FIRMWARE',
    badgeSub: 'Step 7 · Export Python Decision Tree to ESP32',
    intro:
      'Train the 4-class sweep classifier in Python (scikit-learn, participant-wise GroupKFold), export the compact Decision Tree to C++, and flash smartsight_esp32.ino onto the ESP32. Click the Program Flow card to see how every decision maps to code!',
    note:
      'Local inference runs in < 2 ms directly on the ESP32 so corrective haptic feedback never waits for Wi-Fi. If Wi-Fi drops, session summaries queue locally and sync automatically on reconnect.'
  },
  {
    id: 'simulate',
    num: '08',
    short: 'Simulate',
    eyebrow: 'SIMULATE · STEP 8 OF 8',
    title: 'TEST CLASSROOM ARENA',
    badgeTitle: 'TEST ARENA',
    badgeSub: 'Step 8 · Live 3D Cane Sweep, ToF Laser & Edge ML',
    intro:
      'Test all 3 curriculum levels and all 4 AI sweep classifications in a live 3D classroom practice station. Drag the obstacle distance, trigger a 2-second trial, hear the haptic buzz, and approve progression in the Teacher Dashboard!'
  }
];

export const PIN_MAPS = {
  mosfet: [
    {
      id: 'wire_i2c_sda',
      color: '#0ea5e9',
      desc: 'Shared I²C Data (SDA): ESP32 → MPU-6050 SDA & down shaft to VL53L0X SDA',
      badge: 'GPIO 21'
    },
    {
      id: 'wire_i2c_scl',
      color: '#eab308',
      desc: 'Shared I²C Clock (SCL): ESP32 → MPU-6050 SCL & down shaft to VL53L0X SCL',
      badge: 'GPIO 22'
    },
    {
      id: 'wire_power_3v3',
      color: '#ef4444',
      desc: '3.3 V Power Rail: ESP32 3V3 → MPU-6050 VCC, VL53L0X VIN & Motor (+)',
      badge: '3V3 RAIL'
    },
    {
      id: 'wire_gnd',
      color: '#1e293b',
      desc: 'Common Ground: Battery GND → ESP32 GND, both sensors & MOSFET Source',
      badge: 'COMMON GND'
    },
    {
      id: 'wire_motor_ctrl',
      color: '#10b981',
      desc: 'MOSFET Gate via 220 Ω resistor (+ 10 kΩ pull-down to GND)',
      badge: 'GPIO 25'
    },
    {
      id: 'wire_motor_drive',
      color: '#ec4899',
      desc: 'MOSFET Drain → Coin Vibration Motor (–) with 1N4007 flyback diode across leads',
      badge: 'DRAIN / 1N4007'
    },
    {
      id: 'wire_xshut',
      color: '#a855f7',
      desc: 'Optional VL53L0X XSHUT standby/reset line along shaft cable',
      badge: 'GPIO 04'
    }
  ],
  tb6612: [
    {
      id: 'wire_i2c_sda',
      color: '#0ea5e9',
      desc: 'Shared I²C Data (SDA): ESP32 → MPU-6050 (0x68) & VL53L0X (0x29)',
      badge: 'GPIO 21'
    },
    {
      id: 'wire_i2c_scl',
      color: '#eab308',
      desc: 'Shared I²C Clock (SCL): ESP32 → MPU-6050 SCL & VL53L0X SCL',
      badge: 'GPIO 22'
    },
    {
      id: 'wire_power_3v3',
      color: '#ef4444',
      desc: '3.3 V Logic & Motor Power: ESP32 3V3 → Sensors, TB6612 VCC/STBY & VM',
      badge: '3V3 / VM'
    },
    {
      id: 'wire_gnd',
      color: '#1e293b',
      desc: 'Common Ground: Battery GND → ESP32 GND, Sensors & TB6612 GND',
      badge: 'COMMON GND'
    },
    {
      id: 'wire_motor_ctrl',
      color: '#10b981',
      desc: 'TB6612 PWMA & AIN1 control pins (AIN2 tied to GND for single direction)',
      badge: 'GPIO 25 / 26'
    },
    {
      id: 'wire_motor_drive',
      color: '#ec4899',
      desc: 'TB6612 A01 & A02 high-current outputs → Zone 1 Coin Vibration Motor',
      badge: 'A01 / A02'
    },
    {
      id: 'wire_xshut',
      color: '#a855f7',
      desc: 'Optional VL53L0X XSHUT standby/reset line along shaft cable',
      badge: 'GPIO 04'
    }
  ]
};

export const FIRMWARE_CODE = {
  esp32: `// SmartSight AI — Closed-Loop Edge ML Firmware (ESP32)
// Sensors: MPU-6050 (0x68) + VL53L0X (0x29) on GPIO 21/22
#include <Wire.h>
#include <WiFi.h>
#include <HTTPClient.h>
#include <Adafruit_MPU6050.h>
#include <Adafruit_VL53L0X.h>

#define PIN_SDA      21
#define PIN_SCL      22
#define PIN_VIB_PWM  25   // MOSFET Gate / TB6612 PWMA
#define SAMPLE_HZ    50
#define WIN_SAMPLES  100  // 2.0-second sliding window

Adafruit_MPU6050 mpu;
Adafruit_VL53L0X lox;

struct Features {
  float gz_rms;
  float gz_p2p;
  float gz_mean_phase;
  float ay_std;
  int   zero_crossings;
};

int   currentLevel = 3;          // Level 1, 2, 3, or 4 (Final)
int   consecutiveSuccess = 0;    // 5-success progression gate
bool  awaitingTeacher = false;
float targetMinCm = 40.0, targetMaxCm = 70.0;

// Exported compact Decision Tree from Python scikit-learn
int classifySweep(const Features& f) {
  if (f.gz_p2p < 58.0f) return 2;        // C2: Incomplete sweep
  if (f.ay_std > 0.58f) return 4;        // C4: Irregular / jerky
  if (f.gz_mean_phase < -8.0f) return 3; // C3: Reversed direction
  return 1;                              // C1: Target sweep
}

void triggerHapticAlert() {
  for (int i = 0; i < 2; i++) {
    analogWrite(PIN_VIB_PWM, 200);       // Gentle tactile pulse
    delay(150);
    analogWrite(PIN_VIB_PWM, 0);
    delay(100);
  }
}

void evaluateTrial(const Features& feat, float distCm, bool distValid) {
  int predClass = classifySweep(feat);
  bool moveOk = (predClass == 1);        // Must be C1_TARGET_SWEEP
  bool distOk = (currentLevel < 3) ||
                (distValid && distCm >= targetMinCm && distCm <= targetMaxCm);

  if (moveOk && distOk) {
    consecutiveSuccess++;
    if (consecutiveSuccess >= 5) {
      awaitingTeacher = true;            // Lock until Teacher approves
    }
  } else {
    consecutiveSuccess = 0;              // Strict 5-streak reset
    triggerHapticAlert();                // Local <20ms vibration cue
  }
  syncOrQueueFirebase(predClass, distCm, moveOk && distOk);
}`,

  python: `# SmartSight AI — Participant-Wise ML Pipeline (Python / scikit-learn)
import numpy as np
import pandas as pd
from sklearn.model_selection import GroupKFold
from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import RandomForestClassifier
from sklearn.svm import SVC
from sklearn.metrics import f1_score, classification_report

# 1. Load combined synthetic + controlled adult-volunteer IMU recordings
df = pd.read_csv("smartsight_imu_windows_50hz.csv")
FEATURES = ["gz_rms", "gz_p2p", "gz_mean_phase", "ay_std", "zero_crossings"]
X = df[FEATURES].values
y = df["label"].values             # C1, C2, C3, C4
groups = df["participant_code"]    # Prevent participant data leakage!

# 2. Participant-wise GroupKFold evaluation (never split overlapping windows)
gkf = GroupKFold(n_splits=5)
models = {
    "DecisionTree (ESP32 Target)": DecisionTreeClassifier(max_depth=4, random_state=42),
    "RandomForest (15 trees)":     RandomForestClassifier(n_estimators=15, max_depth=5, random_state=42),
    "RBF-SVM":                     SVC(kernel="rbf", C=1.5)
}

for name, clf in models.items():
    scores = []
    for tr_idx, te_idx in gkf.split(X, y, groups):
        clf.fit(X[tr_idx], y[tr_idx])
        preds = clf.predict(X[te_idx])
        scores.append(f1_score(y[te_idx], preds, average="macro"))
    print(f"{name:28s} | Macro-F1 = {np.mean(scores):.3f}")

# 3. Export compact Decision Tree rules directly to C++ for ESP32 SRAM (< 2ms)`
};

export const FLOW_NODES = [
  {
    id: 'sample',
    pill: 'PERCEPTION',
    short: 'Sample 50 Hz',
    heading: 'Read MPU-6050 & VL53L0X over I²C',
    body:
      'Every 20 ms (50 Hz), the ESP32 polls 6-axis acceleration & angular velocity from MPU-6050 (0x68) and optical distance from VL53L0X (0x29). Stationary calibration offsets are subtracted before a 2-second window (100 samples) is assembled.',
    lines: [9, 14],
    snippet: [
      { n: 9, text: '#define PIN_SDA      21' },
      { n: 10, text: '#define PIN_SCL      22' },
      { n: 11, text: '#define PIN_VIB_PWM  25   // MOSFET Gate / TB6612 PWMA' },
      { n: 12, text: '#define SAMPLE_HZ    50', hl: true },
      { n: 13, text: '#define WIN_SAMPLES  100  // 2.0-second sliding window', hl: true }
    ]
  },
  {
    id: 'classify',
    pill: 'EDGE ML',
    short: 'Classify C1–C4',
    heading: 'On-device Decision Tree classification',
    body:
      'Feature statistics (gyro yaw RMS, peak-to-peak excursion, phase sign, and lateral acceleration standard deviation) feed the exported C++ Decision Tree. Inference completes in under 2 ms in ESP32 SRAM with zero Wi-Fi round trip.',
    lines: [31, 37],
    snippet: [
      { n: 31, text: 'int classifySweep(const Features& f) {' },
      { n: 32, text: '  if (f.gz_p2p < 58.0f) return 2;        // C2: Incomplete sweep', hl: true },
      { n: 33, text: '  if (f.ay_std > 0.58f) return 4;        // C4: Irregular / jerky', hl: true },
      { n: 34, text: '  if (f.gz_mean_phase < -8.0f) return 3; // C3: Reversed direction', hl: true },
      { n: 35, text: '  return 1;                              // C1: Target sweep', hl: true },
      { n: 36, text: '}' }
    ]
  },
  {
    id: 'check',
    pill: 'DECISION',
    short: 'C1 & In Band?',
    heading: 'Verify sweep class + station distance band',
    body:
      'In Levels 1 & 2, only the movement classification (C1 Target Sweep) is required. In Level 3 and Final Assessment, the VL53L0X laser reading must also be valid and inside the configured 40–70 cm target band.',
    lines: [47, 52],
    snippet: [
      { n: 47, text: 'void evaluateTrial(const Features& feat, float distCm, bool distValid) {' },
      { n: 48, text: '  int predClass = classifySweep(feat);' },
      { n: 49, text: '  bool moveOk = (predClass == 1);        // Must be C1_TARGET_SWEEP', hl: true },
      { n: 50, text: '  bool distOk = (currentLevel < 3) ||', hl: true },
      { n: 51, text: '                (distValid && distCm >= targetMinCm && distCm <= targetMaxCm);', hl: true }
    ]
  },
  {
    id: 'buzz',
    pill: 'ACTUATOR',
    short: 'Buzz & Reset',
    heading: 'Trigger corrective vibration & reset streak',
    body:
      'If the sweep is C2, C3, or C4—or if the obstacle reading falls outside 40–70 cm—the consecutive counter resets to 0 and GPIO 25 sends two gentle 150 ms PWM pulses through the motor driver to the coin motor inside the cane grip.',
    lines: [38, 61],
    snippet: [
      { n: 57, text: '  } else {' },
      { n: 58, text: '    consecutiveSuccess = 0;              // Strict 5-streak reset', hl: true },
      { n: 59, text: '    triggerHapticAlert();                // Local <20ms vibration cue', hl: true },
      { n: 60, text: '  }' },
      { n: 39, text: '  analogWrite(PIN_VIB_PWM, 200);         // 2x 150ms gentle pulse' }
    ]
  },
  {
    id: 'gate',
    pill: 'MASTERY GATE',
    short: '5/5 Teacher Gate',
    heading: 'Five consecutive successes unlock teacher review',
    body:
      'Every valid trial increments consecutiveSuccess. Reaching 5/5 sets awaitingTeacher = true and pauses automatic advancement until the teacher inspects posture and clicks Approve on the Firebase dashboard.',
    lines: [53, 56],
    snippet: [
      { n: 53, text: '  if (moveOk && distOk) {' },
      { n: 54, text: '    consecutiveSuccess++;', hl: true },
      { n: 55, text: '    if (consecutiveSuccess >= 5) awaitingTeacher = true;', hl: true },
      { n: 56, text: '  }' }
    ]
  },
  {
    id: 'sync',
    pill: 'CLOUD SYNC',
    short: 'Firebase Sync',
    heading: 'Push compact JSON summary or queue offline',
    body:
      'Session outcomes (pseudonymous learner_code, predicted_class, sensor_distance_cm, consecutive_success_count) are sent via authenticated HTTPS REST to Firebase Realtime DB. During Wi-Fi outages, packets buffer locally and replay on reconnect.',
    lines: [61, 63],
    snippet: [
      { n: 61, text: '  syncOrQueueFirebase(predClass, distCm, moveOk && distOk);', hl: true },
      { n: 62, text: '  // Payload: { learner_code:"LRN-042", class, dist_cm, streak }' }
    ]
  }
];
