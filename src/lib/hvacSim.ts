/**
 * Pure sensor-fusion, NOAA/Rothfusz heat index, non-blocking 2-minute millis()
 * setback state machine, thermal energy savings math, and fault-injection
 * scoring engine for the:
 * "Zero-Waste Smart Classroom HVAC Controller | نظام التحكم الذكي بالتكييف وإشغال الفصول"
 * Grade 10-12 IoT PBL Project.
 *
 * Kept pure (no DOM/React imports) for fast deterministic node:test verification.
 */

export type HvacMode =
  | 'COOLING_COMFORT'
  | 'SETBACK_COUNTDOWN'
  | 'ECO_SETBACK'
  | 'DOOR_OPEN_PAUSE';

export type HvacInjectedFault =
  | 'none'
  | 'fault-dht-nan'
  | 'fault-floating-reed'
  | 'fault-blocking-delay'
  | 'fault-oled-i2c';

export interface HvacSensorInputs {
  tempC: number; // 16..55 C (DHT22 supports -40..80 C; DHT11 saturates/fails > 50 C)
  humidityPct: number; // 15..95 %RH
  pirOccupied: boolean; // GPIO27 HC-SR501 HIGH = motion/occupied
  doorClosed: boolean; // GPIO32 INPUT_PULLUP: LOW = closed, HIGH = open
  unoccupiedElapsedSec: number; // Non-blocking millis() timer (0..180s)
  doorOpenElapsedSec: number; // Non-blocking millis() timer when door left open
  injectedFault?: HvacInjectedFault; // Optional live hardware/firmware fault injection
}

export interface HvacControllerOutput {
  tempC: number;
  humidityPct: number;
  heatIndexC: number;
  dht11Failed: boolean; // True above 50 C (DHT11 max rating)
  dht22Valid: boolean; // Always valid within -40..80 C
  doorPinLogic: 'LOW (CLOSED)' | 'HIGH (OPEN)';
  pirPinLogic: 'HIGH (OCCUPIED)' | 'LOW (EMPTY)';
  mode: HvacMode;
  targetSetpointC: number; // 23 C comfort vs 27 C eco setback
  compressorActive: boolean;
  setbackRemainingSec: number; // Counts down from 120s -> 0s
  estimatedKwhSavedDaily: number; // Displayed live on SSD1306 OLED (0x3C)
  oledOnline: boolean;
  oledLines: [string, string, string, string];
  serialLine: string;
}

export interface ThermalMathCalculation {
  coolingCapacityKw: number; // Q_dot = P_elec * COP
  setbackPowerSavedKw: number; // Power reduction during eco/door setback
  dailyKwhPerRoom: number;
  dailyKwhSchool: number;
  monthlyKwhSchool: number;
  monthlyCo2SavedKg: number; // ~0.55 kg CO2/kWh GCC grid factor
}

export interface HvacMathCheckResult {
  q1Correct: boolean;
  q2Correct: boolean;
  q3Correct: boolean;
  score: number;
  allCorrect: boolean;
}

export const HVAC_SETBACK_TIMEOUT_SEC = 120; // 2-minute non-blocking millis() timer
export const HVAC_DOOR_GRACE_SEC = 30; // Pause cooling if door stays open >= 30s
export const DHT11_MAX_TEMP_C = 50.0;

/**
 * Computes NOAA Rothfusz Heat Index in Celsius (valid for Gulf indoor/outdoor temps).
 * Below 27 C, returns ambient temperature smoothly.
 */
export function computeHeatIndexC(tempC: number, humidityPct: number): number {
  const rh = Math.max(0, Math.min(100, humidityPct));
  if (tempC < 26.7) {
    return Number(tempC.toFixed(1));
  }
  const tF = (tempC * 9) / 5 + 32;
  let hiF =
    -42.379 +
    2.04901523 * tF +
    10.14333127 * rh -
    0.22475541 * tF * rh -
    0.00683783 * tF * tF -
    0.05481717 * rh * rh +
    0.00122874 * tF * tF * rh +
    0.00085282 * tF * rh * rh -
    0.00000199 * tF * tF * rh * rh;

  if (rh < 13 && tF >= 80 && tF <= 112) {
    hiF -= ((13 - rh) / 4) * Math.sqrt((17 - Math.abs(tF - 95)) / 17);
  } else if (rh > 85 && tF >= 80 && tF <= 87) {
    hiF += ((rh - 85) / 10) * ((87 - tF) / 5);
  }

  const hiC = ((hiF - 32) * 5) / 9;
  return Number(Math.max(tempC, hiC).toFixed(1));
}

/**
 * Pure deterministic sensor-fusion step for the ESP32 Classroom HVAC Controller.
 * Fuses DHT22 (GPIO4), HC-SR501 PIR (GPIO27), and Door Reed Switch (GPIO32 INPUT_PULLUP)
 * with a non-blocking 120-second (2-minute) setback timer.
 */
export function evaluateHvacController(
  inputs: HvacSensorInputs,
): HvacControllerOutput {
  const tempC = Number(Math.max(15, Math.min(58, inputs.tempC)).toFixed(1));
  const humidityPct = Math.round(
    Math.max(15, Math.min(95, inputs.humidityPct)),
  );
  const heatIndexC = computeHeatIndexC(tempC, humidityPct);

  const dht11Failed = tempC > DHT11_MAX_TEMP_C;
  const dht22Valid = tempC >= -40 && tempC <= 80;

  const doorPinLogic = inputs.doorClosed ? 'LOW (CLOSED)' : 'HIGH (OPEN)';
  const pirPinLogic = inputs.pirOccupied ? 'HIGH (OCCUPIED)' : 'LOW (EMPTY)';

  let mode: HvacMode = 'COOLING_COMFORT';
  let targetSetpointC = 23.0;
  let setbackRemainingSec = HVAC_SETBACK_TIMEOUT_SEC;

  if (!inputs.doorClosed && inputs.doorOpenElapsedSec >= HVAC_DOOR_GRACE_SEC) {
    mode = 'DOOR_OPEN_PAUSE';
    targetSetpointC = 27.0;
    setbackRemainingSec = 0;
  } else if (!inputs.pirOccupied) {
    const elapsed = Math.max(0, inputs.unoccupiedElapsedSec);
    if (elapsed >= HVAC_SETBACK_TIMEOUT_SEC) {
      mode = 'ECO_SETBACK';
      targetSetpointC = 27.0;
      setbackRemainingSec = 0;
    } else {
      mode = 'SETBACK_COUNTDOWN';
      targetSetpointC = 23.0;
      setbackRemainingSec = Math.max(0, HVAC_SETBACK_TIMEOUT_SEC - elapsed);
    }
  } else {
    mode = 'COOLING_COMFORT';
    targetSetpointC = 23.0;
    setbackRemainingSec = HVAC_SETBACK_TIMEOUT_SEC;
  }

  // Compressor activates when room exceeds target setpoint (and door isn't forcing pause)
  const compressorActive =
    mode === 'DOOR_OPEN_PAUSE'
      ? false
      : mode === 'ECO_SETBACK'
      ? tempC >= 27.5
      : tempC >= targetSetpointC;

  // Live daily kWh saved estimate shown on OLED (7.0 kWh/day baseline when zero-waste active)
  const estimatedKwhSavedDaily =
    mode === 'ECO_SETBACK'
      ? 7.0
      : mode === 'DOOR_OPEN_PAUSE'
      ? 8.4
      : mode === 'SETBACK_COUNTDOWN'
      ? 3.2
      : 1.4;

  const occShort = !inputs.doorClosed
    ? 'DOOR:OPEN'
    : inputs.pirOccupied
    ? 'OCC:YES'
    : `EMPTY:${setbackRemainingSec}s`;

  const modeShort =
    mode === 'DOOR_OPEN_PAUSE'
      ? 'AC:PAUSE(DOOR)'
      : mode === 'ECO_SETBACK'
      ? 'AC:ECO 27C'
      : mode === 'SETBACK_COUNTDOWN'
      ? `TMR:${setbackRemainingSec}s->ECO`
      : compressorActive
      ? 'AC:COOL 23C'
      : 'AC:IDLE 23C';

  const fault: HvacInjectedFault = inputs.injectedFault ?? 'none';

  let oledOnline = true;
  let finalDoorLogic: 'LOW (CLOSED)' | 'HIGH (OPEN)' = doorPinLogic;
  let finalMode = mode;
  let finalCompressor = compressorActive;
  let oledLines: [string, string, string, string] = [
    `T:${tempC.toFixed(1)}C  HI:${heatIndexC.toFixed(1)}C`,
    `RH:${humidityPct}%  ${occShort}`,
    `MODE: ${modeShort}`,
    `SAVED: ${estimatedKwhSavedDaily.toFixed(1)} kWh/day`,
  ];
  let serialLine = `T=${tempC.toFixed(1)}C | HI=${heatIndexC.toFixed(1)}C | RH=${humidityPct}% | PIR=${inputs.pirOccupied ? 1 : 0} | REED=${inputs.doorClosed ? 'LOW' : 'HIGH'} | MODE=${mode} | SAVED=${estimatedKwhSavedDaily.toFixed(1)}kWh`;

  if (fault === 'fault-dht-nan') {
    finalCompressor = false;
    oledLines = [
      'T:nanC  HI:nanC',
      'RH:nan%  FAULT:IO4',
      'MODE: AC:LOCKED',
      'CHK: 10kOhm PULLUP',
    ];
    serialLine =
      'WARN: DHT22 NaN on GPIO4 — missing 10kOhm pull-up to 3V3 or polled <2000ms!';
  } else if (fault === 'fault-floating-reed') {
    finalDoorLogic = 'HIGH (OPEN)';
    finalMode = 'DOOR_OPEN_PAUSE';
    finalCompressor = false;
    oledLines = [
      `T:${tempC.toFixed(1)}C  HI:${heatIndexC.toFixed(1)}C`,
      'REED: EMI FLOAT!',
      'MODE: FALSE PAUSE',
      'FIX: INPUT_PULLUP',
    ];
    serialLine =
      'WARN: GPIO32 floating INPUT (0,1,0,1,1,0) — use pinMode(32, INPUT_PULLUP)!';
  } else if (fault === 'fault-blocking-delay') {
    oledLines = [
      'CPU FROZEN (delay)',
      'IGNORING PIR/DOOR!',
      'BLOCKED: 120000ms',
      'FIX: millis() TMR',
    ];
    serialLine =
      'WARN: delay(120000) froze loop() — OLED & PIR motion ignored for 2 minutes!';
  } else if (fault === 'fault-oled-i2c') {
    oledOnline = false;
    oledLines = ['', '', '', ''];
    serialLine =
      'ERR: SSD1306 OLED not found at 0x3D — verify SDA(GPIO21)/SCL(GPIO22) @ 0x3C!';
  }

  return {
    tempC,
    humidityPct,
    heatIndexC,
    dht11Failed,
    dht22Valid,
    doorPinLogic: finalDoorLogic,
    pirPinLogic,
    mode: finalMode,
    targetSetpointC,
    compressorActive: finalCompressor,
    setbackRemainingSec,
    estimatedKwhSavedDaily,
    oledOnline,
    oledLines,
    serialLine,
  };
}

/**
 * Calculates classroom & school-wide HVAC thermal energy savings.
 */
export function calculateHvacThermalSavings(params: {
  acPowerKw: number; // e.g., 3.5 kW split unit
  cop: number; // Coefficient of Performance (e.g., 3.0)
  setbackReductionPct: number; // e.g., 50% duty reduction at 27 C setback
  emptyHoursPerDay: number; // e.g., 4.0 empty hours/day
  classroomsCount: number; // e.g., 24 classrooms
  schoolDaysPerMonth: number; // e.g., 22 days/month
}): ThermalMathCalculation {
  const coolingCapacityKw = Number((params.acPowerKw * params.cop).toFixed(2));
  const setbackPowerSavedKw = Number(
    (params.acPowerKw * (params.setbackReductionPct / 100)).toFixed(3),
  );
  const dailyKwhPerRoom = Number(
    (setbackPowerSavedKw * params.emptyHoursPerDay).toFixed(2),
  );
  const dailyKwhSchool = Number(
    (dailyKwhPerRoom * params.classroomsCount).toFixed(1),
  );
  const monthlyKwhSchool = Number(
    (dailyKwhSchool * params.schoolDaysPerMonth).toFixed(1),
  );
  const monthlyCo2SavedKg = Number((monthlyKwhSchool * 0.55).toFixed(1));

  return {
    coolingCapacityKw,
    setbackPowerSavedKw,
    dailyKwhPerRoom,
    dailyKwhSchool,
    monthlyKwhSchool,
    monthlyCo2SavedKg,
  };
}

/**
 * Validates student answers for the Grade 10-12 Thermal Energy Calculation Activity:
 * Scenario: 3.5 kW AC unit (COP = 3.0), 50% duty reduction during 27 C Eco Setback
 * (saving 1.75 kW), 4.0 unoccupied hours/day, 24 classrooms, 22 school days/month.
 *
 * Expected:
 * Q1: Daily kWh saved per classroom = 1.75 kW * 4.0 h = 7.0 kWh/day
 * Q2: Daily kWh saved across 24 classrooms = 7.0 * 24 = 168 kWh/day
 * Q3: Monthly kWh saved over 22 school days = 168 * 22 = 3696 kWh/month
 */
export function validateHvacMathAnswers(answers: {
  q1RoomDailyKwh: string;
  q2SchoolDailyKwh: string;
  q3MonthlyKwh: string;
}): HvacMathCheckResult {
  const n1 = Number.parseFloat(answers.q1RoomDailyKwh);
  const n2 = Number.parseFloat(answers.q2SchoolDailyKwh);
  const n3 = Number.parseFloat(answers.q3MonthlyKwh);

  const q1Correct = Number.isFinite(n1) && Math.abs(n1 - 7.0) <= 0.2;
  const q2Correct = Number.isFinite(n2) && Math.abs(n2 - 168) <= 2.0;
  const q3Correct = Number.isFinite(n3) && Math.abs(n3 - 3696) <= 15.0;

  const score = [q1Correct, q2Correct, q3Correct].filter(Boolean).length;
  return {
    q1Correct,
    q2Correct,
    q3Correct,
    score,
    allCorrect: score === 3,
  };
}

export const HVAC_SECRETS_H_TEMPLATE = `// secrets.h  <-- ADD THIS FILENAME TO .gitignore (NEVER COMMIT!)
#pragma once

#define WIFI_SSID       "GulfSchool_IoT_VLAN"
#define WIFI_PASSWORD   "REPLACE_WITH_STRONG_PASSPHRASE"
#define MQTT_BROKER     "broker.school-energy.edu"
#define MQTT_PORT       8883 // MQTTS over TLS 1.2+
#define MQTT_USER       "classroom_node_204"
#define MQTT_TOKEN      "REPLACE_WITH_ROTATED_DEVICE_TOKEN"`;

export const HVAC_CPP_FIRMWARE = `// =========================================================================
// Zero-Waste Smart Classroom HVAC Controller (ESP32 + DHT22 + PIR + Reed + OLED)
// Non-Blocking millis() 2-Minute Setback Timer | OWASP secrets.h Hygiene
// =========================================================================
#include <Wire.h>
#include <WiFi.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
#include <DHT.h>
#include "secrets.h" // OWASP IoT: Never hardcode Wi-Fi/MQTT credentials in .ino!

// --- 1. SAFE ESP32 3.3V PIN DEFINITIONS ---
#define PIN_DHT22       4    // Requires external 10kOhm pull-up resistor to 3V3
#define DHT_TYPE        DHT22 // Rated -40..+80C (DHT11 fails above 50C Gulf heat!)
#define PIN_PIR         27   // HC-SR501 motion sensor (3.3V digital output)
#define PIN_DOOR_REED   32   // Magnetic reed switch using internal INPUT_PULLUP
#define PIN_HVAC_RELAY  19   // Opto-isolated AC/Damper control output
#define OLED_ADDR       0x3C // SSD1306 128x64 I2C (SDA=GPIO21, SCL=GPIO22)

// --- 2. NON-BLOCKING TIMERS & COMFORT THRESHOLDS ---
const unsigned long SETBACK_MS       = 120000UL; // 2-minute (120s) empty-room setback
const unsigned long DOOR_GRACE_MS    = 30000UL;  // 30s grace window if door left open
const unsigned long DHT_INTERVAL_MS  = 2500UL;   // DHT22 minimum 2s sampling period
const float COMFORT_SETPOINT_C       = 23.0f;
const float ECO_SETPOINT_C           = 27.0f;

DHT dht(PIN_DHT22, DHT_TYPE);
Adafruit_SSD1306 display(128, 64, &Wire, -1);

unsigned long lastMotionMs    = 0;
unsigned long doorOpenedMs    = 0;
unsigned long lastDhtReadMs   = 0;
bool wasDoorOpen              = false;
float tempC = 24.0f, humidity = 45.0f, heatIndexC = 24.5f;
float kwhSavedToday = 0.0f;

void renderOled(const char* modeLabel, bool occupied, bool doorClosed, unsigned long remSec) {
  display.clearDisplay();
  display.setTextSize(1);
  display.setTextColor(SSD1306_WHITE);
  display.setCursor(0, 0);
  display.printf("T:%.1fC HI:%.1fC\\n", tempC, heatIndexC);
  display.printf("RH:%.0f%% %s\\n", humidity, !doorClosed ? "DOOR:OPEN" : (occupied ? "OCC:YES" : "OCC:EMPTY"));
  display.printf("MODE: %s\\n", modeLabel);
  if (!occupied && doorClosed && remSec > 0) {
    display.printf("SETBACK IN: %lus\\n", remSec);
  }
  display.printf("SAVED: %.2f kWh", kwhSavedToday);
  display.display();
}

void setup() {
  Serial.begin(115200);
  pinMode(PIN_PIR, INPUT);
  pinMode(PIN_DOOR_REED, INPUT_PULLUP); // LOW = magnet closed, HIGH = door open!
  pinMode(PIN_HVAC_RELAY, OUTPUT);
  digitalWrite(PIN_HVAC_RELAY, LOW);

  dht.begin();
  Wire.begin(21, 22);
  if (!display.begin(SSD1306_SWITCHCAPVCC, OLED_ADDR)) {
    Serial.println("ERR: SSD1306 OLED not found at 0x3C — check SDA(21)/SCL(22)");
  }
  lastMotionMs = millis();
}

void loop() {
  unsigned long now = millis();

  // 1. Sample DHT22 every 2.5s (non-blocking)
  if (now - lastDhtReadMs >= DHT_INTERVAL_MS) {
    lastDhtReadMs = now;
    float t = dht.readTemperature();
    float h = dht.readHumidity();
    if (!isnan(t) && !isnan(h)) {
      tempC = t;
      humidity = h;
      heatIndexC = dht.computeHeatIndex(tempC, humidity, false);
    } else {
      Serial.println("WARN: DHT22 NaN — check GPIO4 10kOhm pull-up to 3V3!");
    }
  }

  // 2. Read PIR occupancy & Door Reed Switch (active-LOW closed)
  bool motionNow  = (digitalRead(PIN_PIR) == HIGH);
  bool doorClosed = (digitalRead(PIN_DOOR_REED) == LOW);

  if (motionNow) lastMotionMs = now;

  if (!doorClosed && !wasDoorOpen) {
    doorOpenedMs = now;
    wasDoorOpen = true;
  } else if (doorClosed) {
    wasDoorOpen = false;
  }

  unsigned long emptyElapsedMs = now - lastMotionMs;
  unsigned long doorElapsedMs  = doorClosed ? 0UL : (now - doorOpenedMs);

  // 3. Sensor-Fusion Decision Logic (Zero-Waste Setback)
  const char* modeLabel = "COOL 23C";
  bool acOn = false;
  unsigned long remSec = 0;

  if (!doorClosed && doorElapsedMs >= DOOR_GRACE_MS) {
    modeLabel = "PAUSE(DOOR)";
    acOn = false;
    kwhSavedToday += 0.0005f;
  } else if (!motionNow && emptyElapsedMs >= SETBACK_MS) {
    modeLabel = "ECO 27C";
    acOn = (tempC >= ECO_SETPOINT_C);
    kwhSavedToday += 0.0004f;
  } else {
    if (!motionNow) remSec = (SETBACK_MS - emptyElapsedMs) / 1000UL;
    modeLabel = motionNow ? "COOL 23C" : "TIMER->ECO";
    acOn = (tempC >= COMFORT_SETPOINT_C);
  }

  digitalWrite(PIN_HVAC_RELAY, acOn ? HIGH : LOW);
  renderOled(modeLabel, motionNow, doorClosed, remSec);
}`;
