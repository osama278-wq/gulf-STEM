import type { BilingualText } from '../types';

export interface FalajModifyCheck {
  id: string;
  passed: boolean;
  label: BilingualText;
}

export interface FalajModifyValidationResult {
  passed: boolean;
  checks: FalajModifyCheck[];
}

export const FALAJ_CONSTANTS = {
  SOIL_PIN: 34, // ESP32 ADC1_CH6 (input-only, Wi-Fi safe)
  SERVO_PIN: 18, // Falaj gate servo PWM signal
  PUMP_RELAY_PIN: 26, // Opto-isolated pump relay control
  MOISTURE_ON_PCT: 30, // Turn pump ON below 30%
  MOISTURE_OFF_PCT: 55, // Turn pump OFF above 55%
  DRY_RUN_TIMEOUT_SEC: 15, // 15-second dry-run safety lockout
  DRY_RUN_TIMEOUT_MS: 15000,
  ADC_DRY: 3100, // Capacitive sensor in dry desert sand (~2.50V)
  ADC_WET: 1350, // Capacitive sensor in saturated soil (~1.09V)
  GATE_CLOSED_DEG: 0,
  GATE_OPEN_DEG: 90,
  MQTT_TOPIC: 'gulf/falaj/palm-row-1/telemetry',
} as const;

export type FalajControllerState =
  | 'IDLE_MOIST'
  | 'HYSTERESIS_HOLD_OFF'
  | 'IRRIGATING'
  | 'HYSTERESIS_HOLD_ON'
  | 'DRY_RUN_LOCKOUT';

export interface FalajSimInput {
  soilPct: number; // 0..100
  prevPumpOn: boolean;
  runElapsedSec: number; // 0..20
  prevLockout: boolean;
  palmCount?: number;
}

export interface FalajTelemetryPayload {
  node_id: string;
  soil_moisture_pct: number;
  adc_gpio34: number;
  pump_on: boolean;
  gate_deg_gpio18: number;
  dry_run_sec: number;
  dry_run_lockout: boolean;
  liters_saved: number;
}

export interface FalajSimOutput {
  soilPct: number;
  adcRaw: number; // 12-bit 0..4095
  sensorVoltageV: number; // strictly <= 3.30V
  pumpOn: boolean;
  gateAngleDeg: number; // 0 or 90
  lockout: boolean;
  state: FalajControllerState;
  litersSavedToday: number;
  mqttTopic: string;
  mqttJson: string;
  telemetry: FalajTelemetryPayload;
  serialLine: string;
}

/**
 * Converts calibrated soil moisture percentage (0–100%) to ESP32 12-bit ADC1 raw reading.
 * Capacitive Soil Sensor v1.2 outputs HIGHER voltage in dry air/sand and LOWER voltage in wet soil.
 */
export function moisturePctToAdc(soilPct: number): number {
  const clamped = Math.min(100, Math.max(0, Math.round(soilPct)));
  const span = FALAJ_CONSTANTS.ADC_DRY - FALAJ_CONSTANTS.ADC_WET;
  return Math.round(FALAJ_CONSTANTS.ADC_DRY - (clamped / 100) * span);
}

/**
 * Steps the ESP32 Smart Falaj & Precision Drip Controller state machine:
 * - Hysteresis: Pump ON when soilPct < 30%, OFF when soilPct > 55%, holds previous state in [30%, 55%].
 * - Safety Timeout: If pump runs continuously for >= 15 seconds without reaching >55%, triggers DRY_RUN_LOCKOUT.
 */
export function stepFalajController(input: FalajSimInput): FalajSimOutput {
  const soilPct = Math.min(100, Math.max(0, Math.round(input.soilPct)));
  const adcRaw = moisturePctToAdc(soilPct);
  const sensorVoltageV = Number(((adcRaw / 4095) * 3.3).toFixed(2));
  const palmCount = Math.max(1, Math.round(input.palmCount ?? 1));
  const runElapsedSec = Math.max(0, Math.round(input.runElapsedSec));

  let lockout = input.prevLockout;
  let pumpOn = input.prevPumpOn;
  let state: FalajControllerState = 'IDLE_MOIST';

  if (lockout) {
    pumpOn = false;
    state = 'DRY_RUN_LOCKOUT';
  } else {
    if (soilPct < FALAJ_CONSTANTS.MOISTURE_ON_PCT) {
      pumpOn = true;
      state = 'IRRIGATING';
    } else if (soilPct > FALAJ_CONSTANTS.MOISTURE_OFF_PCT) {
      pumpOn = false;
      state = 'IDLE_MOIST';
    } else {
      // Inside 30%..55% hysteresis deadband — hold previous state to stop relay chattering
      pumpOn = input.prevPumpOn;
      state = pumpOn ? 'HYSTERESIS_HOLD_ON' : 'HYSTERESIS_HOLD_OFF';
    }

    // 15-second dry-run safety timeout check
    if (pumpOn && runElapsedSec >= FALAJ_CONSTANTS.DRY_RUN_TIMEOUT_SEC) {
      lockout = true;
      pumpOn = false;
      state = 'DRY_RUN_LOCKOUT';
    }
  }

  const gateAngleDeg = pumpOn
    ? FALAJ_CONSTANTS.GATE_OPEN_DEG
    : FALAJ_CONSTANTS.GATE_CLOSED_DEG;

  // Baseline Gulf mature date palm = 150 L/day traditional flood; 40% reduction = 60 L/day saved per palm
  const litersSavedToday = Number((palmCount * 60.0).toFixed(1));

  const telemetry: FalajTelemetryPayload = {
    node_id: 'falaj-oasis-01',
    soil_moisture_pct: soilPct,
    adc_gpio34: adcRaw,
    pump_on: pumpOn,
    gate_deg_gpio18: gateAngleDeg,
    dry_run_sec: pumpOn || lockout ? Math.min(runElapsedSec, 15) : 0,
    dry_run_lockout: lockout,
    liters_saved: litersSavedToday,
  };

  const mqttJson = JSON.stringify(telemetry);
  const serialLine = `[MQTT PUB] ${FALAJ_CONSTANTS.MQTT_TOPIC} -> ADC34=${adcRaw} (${sensorVoltageV.toFixed(2)}V) | Soil=${soilPct}% | Gate=${gateAngleDeg}deg | Pump=${pumpOn ? 'ON' : lockout ? 'LOCKOUT_15S' : 'OFF'} | Saved=${litersSavedToday}L`;

  return {
    soilPct,
    adcRaw,
    sensorVoltageV,
    pumpOn,
    gateAngleDeg,
    lockout,
    state,
    litersSavedToday,
    mqttTopic: FALAJ_CONSTANTS.MQTT_TOPIC,
    mqttJson,
    telemetry,
    serialLine,
  };
}

export interface PalmWaterSavingsResult {
  traditionalDailyPerPalmL: number;
  reductionPct: number;
  palmCount: number;
  dailySavedPerPalmL: number;
  smartDailyPerPalmL: number;
  dailySavedPlotL: number;
  annualSavedPlotL: number;
  annualSavedCubicMeters: number;
}

/**
 * Pure date-palm water conservation math model for Arab Gulf farms & Falaj oases.
 */
export function calculatePalmWaterSavings(params: {
  traditionalDailyPerPalmL: number;
  reductionPct: number;
  palmCount: number;
}): PalmWaterSavingsResult {
  const trad = Math.max(10, params.traditionalDailyPerPalmL);
  const pct = Math.min(80, Math.max(5, params.reductionPct));
  const palms = Math.max(1, Math.round(params.palmCount));

  const dailySavedPerPalmL = Number(((trad * pct) / 100).toFixed(2));
  const smartDailyPerPalmL = Number((trad - dailySavedPerPalmL).toFixed(2));
  const dailySavedPlotL = Number((dailySavedPerPalmL * palms).toFixed(1));
  const annualSavedPlotL = Math.round(dailySavedPlotL * 365);
  const annualSavedCubicMeters = Number((annualSavedPlotL / 1000).toFixed(1));

  return {
    traditionalDailyPerPalmL: trad,
    reductionPct: pct,
    palmCount: palms,
    dailySavedPerPalmL,
    smartDailyPerPalmL,
    dailySavedPlotL,
    annualSavedPlotL,
    annualSavedCubicMeters,
  };
}

export interface FalajMathCheckResult {
  q1Correct: boolean;
  q2Correct: boolean;
  q3Correct: boolean;
  score: number;
  total: 3;
}

/**
 * Grades the 3-part guided Gulf Date-Palm math exercise:
 * Baseline = 150 L/day per mature date palm, 40% water waste reduction, 25-palm Falaj plot.
 * Q1: 150 * 0.40 = 60 L/day saved per palm
 * Q2: 60 * 25 = 1500 L/day saved across the 25-palm plot
 * Q3: (1500 * 365) / 1000 = 547.5 m^3 saved per year
 */
export function validateFalajMathAnswers(input: {
  dailyPerPalm: string;
  plot25Daily: string;
  annualCubicMeters: string;
}): FalajMathCheckResult {
  const v1 = Number(input.dailyPerPalm);
  const v2 = Number(input.plot25Daily);
  const v3 = Number(input.annualCubicMeters);

  const q1Correct = Number.isFinite(v1) && Math.abs(v1 - 60) <= 0.5;
  const q2Correct = Number.isFinite(v2) && Math.abs(v2 - 1500) <= 5;
  const q3Correct = Number.isFinite(v3) && Math.abs(v3 - 547.5) <= 1.0;

  const score = [q1Correct, q2Correct, q3Correct].filter(Boolean).length;
  return { q1Correct, q2Correct, q3Correct, score, total: 3 };
}

export const FALAJ_STARTER_CODE = `// Level 4: Smart Falaj & Precision Drip Controller (ESP32 3.3V)
#include <WiFi.h>
#include <PubSubClient.h>
#include <ESP32Servo.h>

const int SOIL_PIN  = 34;          // ADC1_CH6 (input-only, Wi-Fi safe!)
const int SERVO_PIN = 18;          // Falaj gate servo PWM (external 5V rail)
const int PUMP_PIN  = 26;          // Opto-isolated pump relay (active HIGH)

const int MOISTURE_ON_PCT  = 30;   // Start irrigation below 30%
const int MOISTURE_OFF_PCT = 55;   // Stop irrigation above 55% (hysteresis)
const unsigned long DRY_RUN_MS = 15000UL; // 15-second dry-run safety timeout

const int ADC_DRY = 3100;
const int ADC_WET = 1350;

Servo falajGate;
bool pumpRunning = false;
bool dryRunLockout = false;
unsigned long pumpStartMs = 0;

int readSoilPercent() {
  int raw = analogRead(SOIL_PIN);  // 12-bit ADC1: 0..4095
  int pct = map(raw, ADC_DRY, ADC_WET, 0, 100);
  return constrain(pct, 0, 100);
}

void setIrrigation(bool enable) {
  pumpRunning = enable;
  digitalWrite(PUMP_PIN, enable ? HIGH : LOW);
  falajGate.write(enable ? 90 : 0); // 90 deg OPEN, 0 deg CLOSED
  if (enable) pumpStartMs = millis();
}

void publishTelemetry(int soilPct, float litersSaved) {
  char payload[160];
  snprintf(payload, sizeof(payload),
    "{\\"soil_moisture_pct\\":%d,\\"pump_on\\":%s,\\"gate_deg\\":%d,\\"lockout\\":%s,\\"liters_saved\\":%.1f}",
    soilPct, pumpRunning ? "true" : "false", pumpRunning ? 90 : 0,
    dryRunLockout ? "true" : "false", litersSaved);
  Serial.println(payload);
  // mqtt.publish("gulf/falaj/palm-row-1/telemetry", payload);
}

void setup() {
  Serial.begin(115200);
  pinMode(PUMP_PIN, OUTPUT);
  digitalWrite(PUMP_PIN, LOW);
  falajGate.attach(SERVO_PIN);
  falajGate.write(0);
}

void loop() {
  int soilPct = readSoilPercent();

  if (!dryRunLockout) {
    if (!pumpRunning && soilPct < MOISTURE_ON_PCT) {
      setIrrigation(true);
    } else if (pumpRunning && soilPct > MOISTURE_OFF_PCT) {
      setIrrigation(false);
    }
    if (pumpRunning && (millis() - pumpStartMs >= DRY_RUN_MS)) {
      dryRunLockout = true;
      setIrrigation(false);
    }
  }

  publishTelemetry(soilPct, 60.0f);
  delay(1000);
}`;

export const FALAJ_MODIFY_STARTER_CODE = `// MODIFY CHALLENGE: Summer Date-Palm Falaj Firmware (ESP32)
// 1. Keep capacitive sensor strictly on ADC1 GPIO34 (never ADC2 with Wi-Fi)
// 2. Tune hysteresis for peak Gulf summer: ON below 35%, OFF above 60%
// 3. Enforce 15-second (15000UL) non-blocking millis() dry-run lockout closing gate to 0 deg
// 4. Include "soil_moisture_pct" and "liters_saved" in the MQTT JSON payload
const int SOIL_PIN  = 34;
const int SERVO_PIN = 18;
const int PUMP_PIN  = 26;

const int MOISTURE_ON_PCT  = 30;  // TODO: raise to 35 for peak summer
const int MOISTURE_OFF_PCT = 55;  // TODO: raise to 60 for peak summer
const unsigned long DRY_RUN_MS = 30000UL; // TODO: tighten to 15000UL (15s)

bool pumpRunning = false;
bool dryRunLockout = false;
unsigned long pumpStartMs = 0;

void loop() {
  int soilPct = constrain(map(analogRead(SOIL_PIN), 3100, 1350, 0, 100), 0, 100);

  if (!dryRunLockout) {
    if (!pumpRunning && soilPct < MOISTURE_ON_PCT) {
      pumpRunning = true;
      pumpStartMs = millis();
      falajGate.write(90);
    } else if (pumpRunning && soilPct > MOISTURE_OFF_PCT) {
      pumpRunning = false;
      falajGate.write(0);
    }
    // TODO: Add millis() - pumpStartMs >= DRY_RUN_MS dry-run safety lockout
  }

  // TODO: Publish JSON with "soil_moisture_pct" and "liters_saved"
  Serial.println(soilPct);
}`;

export const FALAJ_VERIFIED_MODIFY_CODE = `// Verified Summer Date-Palm Falaj Controller (ESP32 ADC1 + Hysteresis + 15s Timeout)
const int SOIL_PIN  = 34;
const int SERVO_PIN = 18;
const int PUMP_PIN  = 26;

const int MOISTURE_ON_PCT  = 35;          // Summer ON threshold (<35%)
const int MOISTURE_OFF_PCT = 60;          // Summer OFF threshold (>60%)
const unsigned long DRY_RUN_MS = 15000UL; // Strict 15-second dry-run timeout

bool pumpRunning = false;
bool dryRunLockout = false;
unsigned long pumpStartMs = 0;

void loop() {
  int soilPct = constrain(map(analogRead(SOIL_PIN), 3100, 1350, 0, 100), 0, 100);

  if (!dryRunLockout) {
    if (!pumpRunning && soilPct < MOISTURE_ON_PCT) {
      pumpRunning = true;
      pumpStartMs = millis();
      digitalWrite(PUMP_PIN, HIGH);
      falajGate.write(90);
    } else if (pumpRunning && soilPct > MOISTURE_OFF_PCT) {
      pumpRunning = false;
      digitalWrite(PUMP_PIN, LOW);
      falajGate.write(0);
    }
    if (pumpRunning && (millis() - pumpStartMs >= DRY_RUN_MS)) {
      dryRunLockout = true;
      pumpRunning = false;
      digitalWrite(PUMP_PIN, LOW);
      falajGate.write(0);
    }
  }

  char payload[140];
  snprintf(payload, sizeof(payload),
    "{\\"soil_moisture_pct\\":%d,\\"liters_saved\\":60.0,\\"lockout\\":%s}",
    soilPct, dryRunLockout ? "true" : "false");
  mqtt.publish("gulf/falaj/palm-row-1/telemetry", payload);
}`;

/**
 * Validates the student's modified ESP32 Smart Falaj C++ code against all 4 engineering criteria.
 */
export function validateFalajModifyCode(
  code: string,
): FalajModifyValidationResult {
  const usesAdc1Gpio34 =
    /SOIL_PIN\s*=\s*34\b/.test(code) && /analogRead\s*\(\s*(?:SOIL_PIN|34)\s*\)/.test(code);

  const hasSummerHysteresis =
    /MOISTURE_ON_PCT\s*=\s*35\b/.test(code) &&
    /MOISTURE_OFF_PCT\s*=\s*60\b/.test(code);

  const has15sDryRunLockout =
    /DRY_RUN_MS\s*=\s*15000(?:UL)?\b/.test(code) &&
    /millis\s*\(\s*\)\s*-\s*pumpStartMs\s*>=\s*(?:DRY_RUN_MS|15000)/.test(code) &&
    /dryRunLockout\s*=\s*true/.test(code) &&
    /falajGate\.write\s*\(\s*0\s*\)/.test(code);

  const hasMqttJsonTelemetry =
    /soil_moisture_pct/.test(code) &&
    /liters_saved/.test(code) &&
    /(?:mqtt\.publish|snprintf|StaticJsonDocument)/.test(code);

  const checks: FalajModifyCheck[] = [
    {
      id: 'adc1_gpio34',
      passed: usesAdc1Gpio34,
      label: {
        en: 'Reads capacitive soil sensor strictly on ESP32 ADC1 GPIO34 (Wi-Fi safe)',
        ar: 'يقرأ مستشعر الرطوبة التناظري حصرياً من منفذ ESP32 ADC1 GPIO34 الآمن مع Wi-Fi',
      },
    },
    {
      id: 'summer_hysteresis',
      passed: hasSummerHysteresis,
      label: {
        en: 'Configures summer hysteresis thresholds: MOISTURE_ON_PCT = 35 and MOISTURE_OFF_PCT = 60',
        ar: 'يضبط عتبات الهسترة الصيفية: MOISTURE_ON_PCT = 35 و MOISTURE_OFF_PCT = 60',
      },
    },
    {
      id: 'dry_run_15s',
      passed: has15sDryRunLockout,
      label: {
        en: 'Enforces 15-second (15000UL) non-blocking millis() dry-run lockout closing gate to 0°',
        ar: 'يفعّل مهلة أمان التشغيل الجاف 15 ثانية (15000UL) عبر millis() مع إغلاق البوابة إلى 0°',
      },
    },
    {
      id: 'mqtt_json',
      passed: hasMqttJsonTelemetry,
      label: {
        en: 'Publishes JSON telemetry containing "soil_moisture_pct" and "liters_saved" via MQTT',
        ar: 'ينشر رسالة JSON عبر MQTT تتضمن الحقلين soil_moisture_pct و liters_saved',
      },
    },
  ];

  return {
    passed: checks.every((c) => c.passed),
    checks,
  };
}
