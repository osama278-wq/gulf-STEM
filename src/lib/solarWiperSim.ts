/**
 * Pure simulation, solar irradiance physics, L298N electrical modeling,
 * and non-blocking C++ Finite State Machine engine for the
 * "Autonomous Solar PV Dust-Wiper Robot | روبوت تنظيف ومراقبة غبار الألواح الشمسية"
 * Grade 11-12 Robotics & IoT PBL Challenge.
 *
 * Kept pure (no DOM/React imports) for fast deterministic node:test verification.
 */

export type WiperFsmState =
  | 'IDLE_MONITORING'
  | 'VERIFY_SOILING'
  | 'SWEEP_FORWARD'
  | 'DWELL_REVERSAL'
  | 'SWEEP_RETURN'
  | 'LOG_TELEMETRY'
  | 'COOLDOWN_LOCKOUT';

export interface DualLdrReading {
  irradianceWm2: number; // 0..1100 W/m^2
  dustCoverPct: number; // 0..50% physical soiling attenuation
  refAdc: number; // ESP32 12-bit ADC1 GPIO34 (clean reference glass)
  refVoltage: number; // 0..3.30V
  panelAdc: number; // ESP32 12-bit ADC1 GPIO35 (panel surface)
  panelVoltage: number; // 0..3.30V
  soilingRatioPct: number; // ((V_ref - V_panel) / V_ref) * 100
  cleanPowerW: number; // P_clean = G * A * eta
  soiledPowerW: number; // P_soiled = P_clean * (1 - SAR/100)
  powerLossW: number;
  efficiencyPct: number; // Relative panel optical efficiency (100 - SAR)
  daylightValid: boolean; // >= 250 W/m^2 to prevent dusk false triggers
  cleaningTriggered: boolean; // SAR >= 15% && daylightValid
}

export interface L298nElectricalState {
  batteryVoltageV: number; // e.g., 7.4V 2S LiPo nominal (6.4V..8.4V)
  darlingtonDropV: number; // Typical ~2.0V BJT H-bridge drop under load
  motorRailVoltageV: number; // Effective voltage across 6V DC gearmotors
  pwmDutyLeft: number; // 0..255
  pwmDutyRight: number; // 0..255
  leftDirection: 'FWD' | 'REV' | 'BRAKE';
  rightDirection: 'FWD' | 'REV' | 'BRAKE';
  undervoltageRisk: boolean; // True when motorRailVoltageV < 4.5V
}

export interface RecoveryPassRecord {
  id: string;
  passNumber: number;
  timestampLabel: string;
  irradianceWm2: number;
  beforeSoilingPct: number;
  afterSoilingPct: number;
  beforeEfficiencyPct: number;
  afterEfficiencyPct: number;
  beforePowerW: number;
  afterPowerW: number;
  recoveredPowerW: number;
}

export interface SolarPhysicsCalculation {
  soilingRatioPct: number;
  cleanPowerW: number;
  soiledPowerW: number;
  powerLossW: number;
  dailyEnergyRecoveredPerPanelKwh: number;
  farmDailyEnergyRecoveredKwh: number;
  farmAnnualEnergyRecoveredMwh: number;
}

export interface SolarMathCheckResult {
  q1Correct: boolean;
  q2Correct: boolean;
  q3Correct: boolean;
  score: number;
  allCorrect: boolean;
}

export const SOLAR_SOILING_TRIGGER_PCT = 15;
export const SOLAR_MIN_DAYLIGHT_WM2 = 250;
export const L298N_TYPICAL_DROP_V = 2.0;

/**
 * Computes ESP32 12-bit ADC1 readings on GPIO34 (clean reference LDR) and
 * GPIO35 (panel-surface LDR) powered from a 3.3V divider, plus real-time
 * Soiling Attenuation Ratio (%) and 400W-class PV panel power output.
 */
export function computeDualLdrReading(
  irradianceWm2: number,
  dustCoverPct: number,
  panelAreaM2 = 2.0,
  panelEfficiency = 0.2,
): DualLdrReading {
  const g = Math.max(0, Math.min(1200, irradianceWm2));
  const dust = Math.max(0, Math.min(60, dustCoverPct));

  // Reference clean LDR divider scales smoothly across 0..1000 W/m^2 up to 3.05V (< 3.3V ceiling)
  const normIrr = Math.min(1.1, g / 1000);
  const refVoltageRaw = g === 0 ? 0.08 : 0.2 + normIrr * 2.6;
  const refVoltage = Math.min(3.25, Number(refVoltageRaw.toFixed(2)));
  const refAdc = Math.min(4095, Math.round((refVoltage / 3.3) * 4095));

  // Dusty panel-surface LDR receives attenuated irradiance: V_panel = V_ref * (1 - dust/100)
  const panelVoltage = Number((refVoltage * (1 - dust / 100)).toFixed(2));
  const panelAdc = Math.min(4095, Math.round((panelVoltage / 3.3) * 4095));

  const soilingRatioPct =
    refVoltage > 0.05
      ? Number(
          Math.max(
            0,
            Math.min(100, ((refVoltage - panelVoltage) / refVoltage) * 100),
          ).toFixed(1),
        )
      : 0;

  const cleanPowerW = Number((g * panelAreaM2 * panelEfficiency).toFixed(1));
  const soiledPowerW = Number(
    (cleanPowerW * (1 - soilingRatioPct / 100)).toFixed(1),
  );
  const powerLossW = Number(Math.max(0, cleanPowerW - soiledPowerW).toFixed(1));
  const efficiencyPct = Number(
    Math.max(0, Math.min(100, 100 - soilingRatioPct)).toFixed(1),
  );

  const daylightValid = g >= SOLAR_MIN_DAYLIGHT_WM2;
  const cleaningTriggered =
    daylightValid && soilingRatioPct >= SOLAR_SOILING_TRIGGER_PCT;

  return {
    irradianceWm2: g,
    dustCoverPct: dust,
    refAdc,
    refVoltage,
    panelAdc,
    panelVoltage,
    soilingRatioPct,
    cleanPowerW,
    soiledPowerW,
    powerLossW,
    efficiencyPct,
    daylightValid,
    cleaningTriggered,
  };
}

/**
 * Models the L298N BJT Darlington voltage drop (~2.0V across upper+lower transistors)
 * on an isolated 7.4V 2S LiPo battery rail driving differential-drive DC gearmotors.
 */
export function computeL298nState(
  fsmState: WiperFsmState,
  batteryVoltageV = 7.4,
  basePwm = 210,
): L298nElectricalState {
  const vBat = Math.max(5.5, Math.min(12.6, batteryVoltageV));
  const darlingtonDropV = L298N_TYPICAL_DROP_V;
  const motorRailVoltageV = Number(
    Math.max(0, vBat - darlingtonDropV).toFixed(2),
  );

  let leftDirection: 'FWD' | 'REV' | 'BRAKE' = 'BRAKE';
  let rightDirection: 'FWD' | 'REV' | 'BRAKE' = 'BRAKE';
  let pwmDutyLeft = 0;
  let pwmDutyRight = 0;

  if (fsmState === 'SWEEP_FORWARD') {
    leftDirection = 'FWD';
    rightDirection = 'FWD';
    pwmDutyLeft = basePwm;
    pwmDutyRight = Math.max(0, Math.min(255, basePwm - 4)); // Minor differential trim for straight tracking
  } else if (fsmState === 'SWEEP_RETURN') {
    leftDirection = 'REV';
    rightDirection = 'REV';
    pwmDutyLeft = basePwm;
    pwmDutyRight = Math.max(0, Math.min(255, basePwm - 4));
  }

  return {
    batteryVoltageV: Number(vBat.toFixed(2)),
    darlingtonDropV,
    motorRailVoltageV,
    pwmDutyLeft,
    pwmDutyRight,
    leftDirection,
    rightDirection,
    undervoltageRisk: motorRailVoltageV < 4.5,
  };
}

/**
 * Simulates one complete autonomous dry microfiber wiping pass across the PV panel.
 * Dry microfiber removes ~88-92% of accumulated dry desert dust, leaving a realistic
 * residual soiling floor (~2.0%-3.5%) without using a single drop of water.
 */
export function executeCleaningPass(
  readingBefore: DualLdrReading,
  passNumber: number,
  timestampLabel: string,
): {
  afterDustPct: number;
  afterReading: DualLdrReading;
  record: RecoveryPassRecord;
} {
  const residualDust = Number(
    Math.max(1.8, Math.min(readingBefore.dustCoverPct, readingBefore.dustCoverPct * 0.12 + 1.2)).toFixed(1),
  );
  const afterReading = computeDualLdrReading(
    readingBefore.irradianceWm2,
    residualDust,
  );

  const record: RecoveryPassRecord = {
    id: `pass-${passNumber}-${Date.now()}`,
    passNumber,
    timestampLabel,
    irradianceWm2: readingBefore.irradianceWm2,
    beforeSoilingPct: readingBefore.soilingRatioPct,
    afterSoilingPct: afterReading.soilingRatioPct,
    beforeEfficiencyPct: readingBefore.efficiencyPct,
    afterEfficiencyPct: afterReading.efficiencyPct,
    beforePowerW: readingBefore.soiledPowerW,
    afterPowerW: afterReading.soiledPowerW,
    recoveredPowerW: Number(
      Math.max(0, afterReading.soiledPowerW - readingBefore.soiledPowerW).toFixed(1),
    ),
  };

  return {
    afterDustPct: residualDust,
    afterReading,
    record,
  };
}

/**
 * Computes solar irradiance power loss and daily/annual farm recovery energy.
 */
export function calculateSolarPhysics(params: {
  irradianceWm2: number;
  panelAreaM2: number;
  panelEfficiencyPct: number;
  vRef: number;
  vPanel: number;
  peakSunHours: number;
  panelCount: number;
}): SolarPhysicsCalculation {
  const soilingRatioPct =
    params.vRef > 0
      ? Number(
          Math.max(
            0,
            Math.min(100, ((params.vRef - params.vPanel) / params.vRef) * 100),
          ).toFixed(1),
        )
      : 0;
  const cleanPowerW = Number(
    (
      params.irradianceWm2 *
      params.panelAreaM2 *
      (params.panelEfficiencyPct / 100)
    ).toFixed(1),
  );
  const soiledPowerW = Number(
    (cleanPowerW * (1 - soilingRatioPct / 100)).toFixed(1),
  );
  const powerLossW = Number(Math.max(0, cleanPowerW - soiledPowerW).toFixed(1));
  const dailyEnergyRecoveredPerPanelKwh = Number(
    ((powerLossW / 1000) * params.peakSunHours).toFixed(3),
  );
  const farmDailyEnergyRecoveredKwh = Number(
    (dailyEnergyRecoveredPerPanelKwh * params.panelCount).toFixed(2),
  );
  const farmAnnualEnergyRecoveredMwh = Number(
    ((farmDailyEnergyRecoveredKwh * 365) / 1000).toFixed(2),
  );

  return {
    soilingRatioPct,
    cleanPowerW,
    soiledPowerW,
    powerLossW,
    dailyEnergyRecoveredPerPanelKwh,
    farmDailyEnergyRecoveredKwh,
    farmAnnualEnergyRecoveredMwh,
  };
}

/**
 * Validates student answers for the Grade 11-12 Solar Irradiance & Percentage Loss Exercise:
 * Scenario: G = 1000 W/m^2, A = 2.0 m^2, eta = 20% (P_clean = 400 W),
 * V_ref (GPIO34) = 2.80 V, V_panel (GPIO35) = 2.10 V,
 * Peak Sun Hours = 6.5 h/day, Gulf micro-array = 20 panels.
 *
 * Expected:
 * Q1: Soiling Attenuation Ratio (%) = ((2.80 - 2.10) / 2.80) * 100 = 25%
 * Q2: Instantaneous Power Loss per panel (W) = 400 W * 0.25 = 100 W
 * Q3: Daily Energy Recovered across 20 panels (kWh/day) = 0.100 kW * 6.5 h * 20 = 13.0 kWh/day
 */
export function validateSolarMathAnswers(answers: {
  q1SarPct: string;
  q2PowerLossW: string;
  q3DailyKwh: string;
}): SolarMathCheckResult {
  const n1 = Number.parseFloat(answers.q1SarPct);
  const n2 = Number.parseFloat(answers.q2PowerLossW);
  const n3 = Number.parseFloat(answers.q3DailyKwh);

  const q1Correct = Number.isFinite(n1) && Math.abs(n1 - 25) <= 0.5;
  const q2Correct = Number.isFinite(n2) && Math.abs(n2 - 100) <= 1.0;
  const q3Correct = Number.isFinite(n3) && Math.abs(n3 - 13) <= 0.3;

  const score = [q1Correct, q2Correct, q3Correct].filter(Boolean).length;
  return {
    q1Correct,
    q2Correct,
    q3Correct,
    score,
    allCorrect: score === 3,
  };
}

/**
 * Builds the JSON telemetry packet published by the ESP32 to the Solar Recovery Dashboard.
 */
export function buildSolarTelemetryJson(
  reading: DualLdrReading,
  fsmState: WiperFsmState,
  l298n: L298nElectricalState,
  passCount: number,
): string {
  return JSON.stringify({
    node_id: 'gulf-pv-wiper-04',
    fsm_state: fsmState,
    gpio34_ref_adc: reading.refAdc,
    gpio35_panel_adc: reading.panelAdc,
    soiling_ratio_pct: reading.soilingRatioPct,
    efficiency_pct: reading.efficiencyPct,
    power_w: reading.soiledPowerW,
    bat_v: l298n.batteryVoltageV,
    motor_v: l298n.motorRailVoltageV,
    passes_logged: passCount,
  });
}

export const INITIAL_RECOVERY_PASSES: RecoveryPassRecord[] = [
  {
    id: 'seed-pass-1',
    passNumber: 1,
    timestampLabel: '09:15 GST',
    irradianceWm2: 860,
    beforeSoilingPct: 19.4,
    afterSoilingPct: 3.2,
    beforeEfficiencyPct: 80.6,
    afterEfficiencyPct: 96.8,
    beforePowerW: 277.3,
    afterPowerW: 333.0,
    recoveredPowerW: 55.7,
  },
  {
    id: 'seed-pass-2',
    passNumber: 2,
    timestampLabel: '13:40 GST',
    irradianceWm2: 980,
    beforeSoilingPct: 27.6,
    afterSoilingPct: 4.1,
    beforeEfficiencyPct: 72.4,
    afterEfficiencyPct: 95.9,
    beforePowerW: 283.8,
    afterPowerW: 375.9,
    recoveredPowerW: 92.1,
  },
];

export const SOLAR_WIPER_CPP_CODE = `// =========================================================================
// Autonomous Solar PV Dust-Wiper Robot (ESP32 + L298N + Dual-LDR ADC1)
// Isolated 7.4V 2S LiPo Motor Rail + Shared Star-GND | Zero-Water Cleaning
// =========================================================================
#include <WiFi.h>
#include <HTTPClient.h>

// --- 1. SAFE ESP32 3.3V ADC1 & NON-STRAPPING MOTOR PINS ---
const int PIN_LDR_REF   = 34; // ADC1_CH6: Clean glass reference LDR (3.3V divider)
const int PIN_LDR_PANEL = 35; // ADC1_CH7: PV-surface dust LDR (3.3V divider)

const int PIN_ENA = 25; // Left motor PWM speed (LEDC channel 0)
const int PIN_IN1 = 26; // Left motor direction A
const int PIN_IN2 = 27; // Left motor direction B

const int PIN_ENB = 33; // Right motor PWM speed (LEDC channel 1)
const int PIN_IN3 = 32; // Right motor direction A
const int PIN_IN4 = 14; // Right motor direction B (avoids GPIO12 boot strap!)

// --- 2. ENGINEERING THRESHOLDS & TIMERS (Non-blocking millis()) ---
const float SOILING_TRIGGER_PCT = 15.0f; // Trigger dry clean when loss >= 15%
const int   MIN_DAYLIGHT_ADC    = 1100;  // ~0.88V (~250 W/m2) prevents dusk false runs
const int   PWM_LEFT_DRIVE      = 210;   // Compensates ~2.0V L298N Darlington drop
const int   PWM_RIGHT_TRIM      = 206;   // Differential trim for straight rail tracking

const unsigned long VERIFY_HOLD_MS    = 5000UL;   // Confirm dust isn't a passing cloud
const unsigned long SWEEP_DURATION_MS = 4500UL;   // Traverse length of 2.0m solar panel
const unsigned long DWELL_BRAKE_MS    = 800UL;    // Dead-time brake before reversal (anti-spike!)
const unsigned long COOLDOWN_MS       = 300000UL; // 5-minute motor thermal & battery cooldown

// --- 3. FINITE STATE MACHINE DEFINITION ---
enum WiperState {
  IDLE_MONITORING,
  VERIFY_SOILING,
  SWEEP_FORWARD,
  DWELL_REVERSAL,
  SWEEP_RETURN,
  LOG_TELEMETRY,
  COOLDOWN_LOCKOUT
};

WiperState currentState = IDLE_MONITORING;
unsigned long stateEnteredMs = 0;
float soilingBeforePct = 0.0f;
float soilingAfterPct  = 0.0f;

// Smooth 16-sample ADC1 average to reject desert PWM/EMI noise
int readStableAdc1(int pin) {
  long sum = 0;
  for (int i = 0; i < 16; i++) {
    sum += analogRead(pin);
    delayMicroseconds(250);
  }
  return (int)(sum / 16);
}

// Compute Soiling Attenuation Ratio: SAR (%) = ((V_ref - V_panel) / V_ref) * 100
float computeSoilingPct(int refAdc, int panelAdc) {
  if (refAdc < 50) return 0.0f;
  float ratio = ((float)(refAdc - panelAdc) / (float)refAdc) * 100.0f;
  return constrain(ratio, 0.0f, 100.0f);
}

// Active H-bridge braking + PWM cutoff before any direction reversal
void stopMotorsSafe() {
  analogWrite(PIN_ENA, 0);
  analogWrite(PIN_ENB, 0);
  digitalWrite(PIN_IN1, LOW); digitalWrite(PIN_IN2, LOW);
  digitalWrite(PIN_IN3, LOW); digitalWrite(PIN_IN4, LOW);
}

void driveDifferential(bool forward) {
  digitalWrite(PIN_IN1, forward ? HIGH : LOW);
  digitalWrite(PIN_IN2, forward ? LOW  : HIGH);
  digitalWrite(PIN_IN3, forward ? HIGH : LOW);
  digitalWrite(PIN_IN4, forward ? LOW  : HIGH);
  analogWrite(PIN_ENA, PWM_LEFT_DRIVE);
  analogWrite(PIN_ENB, PWM_RIGHT_TRIM);
}

void transitionTo(WiperState nextState) {
  currentState = nextState;
  stateEnteredMs = millis();
}

void publishRecoveryLog(float beforePct, float afterPct) {
  Serial.printf(
    "{\"node\":\"gulf-pv-wiper-04\",\"before_sar_pct\":%.1f,\"after_sar_pct\":%.1f,\"eff_recovered_pct\":%.1f}\\n",
    beforePct, afterPct, max(0.0f, beforePct - afterPct)
  );
  // In field mode, POST this JSON payload over HTTPS/MQTT to the solar farm dashboard
}

void setup() {
  Serial.begin(115200);
  analogReadResolution(12); // ESP32 12-bit ADC (0..4095 for 0..3.3V)

  int motorPins[] = {PIN_ENA, PIN_IN1, PIN_IN2, PIN_ENB, PIN_IN3, PIN_IN4};
  for (int pin : motorPins) pinMode(pin, OUTPUT);
  stopMotorsSafe();
  transitionTo(IDLE_MONITORING);
}

void loop() {
  unsigned long elapsed = millis() - stateEnteredMs;
  int refAdc   = readStableAdc1(PIN_LDR_REF);
  int panelAdc = readStableAdc1(PIN_LDR_PANEL);
  float sarPct = computeSoilingPct(refAdc, panelAdc);
  bool daylightOk = (refAdc >= MIN_DAYLIGHT_ADC);

  switch (currentState) {
    case IDLE_MONITORING:
      stopMotorsSafe();
      if (daylightOk && sarPct >= SOILING_TRIGGER_PCT) {
        soilingBeforePct = sarPct;
        transitionTo(VERIFY_SOILING);
      }
      break;

    case VERIFY_SOILING:
      // Wait 5s to confirm persistent dust rather than a passing bird/cloud
      if (!daylightOk || sarPct < SOILING_TRIGGER_PCT) {
        transitionTo(IDLE_MONITORING);
      } else if (elapsed >= VERIFY_HOLD_MS) {
        driveDifferential(true);
        transitionTo(SWEEP_FORWARD);
      }
      break;

    case SWEEP_FORWARD:
      if (elapsed >= SWEEP_DURATION_MS) {
        stopMotorsSafe(); // Mandatory dead-time avoids inductive voltage spikes!
        transitionTo(DWELL_REVERSAL);
      }
      break;

    case DWELL_REVERSAL:
      if (elapsed >= DWELL_BRAKE_MS) {
        driveDifferential(false);
        transitionTo(SWEEP_RETURN);
      }
      break;

    case SWEEP_RETURN:
      if (elapsed >= SWEEP_DURATION_MS) {
        stopMotorsSafe();
        soilingAfterPct = computeSoilingPct(
          readStableAdc1(PIN_LDR_REF),
          readStableAdc1(PIN_LDR_PANEL)
        );
        transitionTo(LOG_TELEMETRY);
      }
      break;

    case LOG_TELEMETRY:
      publishRecoveryLog(soilingBeforePct, soilingAfterPct);
      transitionTo(COOLDOWN_LOCKOUT);
      break;

    case COOLDOWN_LOCKOUT:
      stopMotorsSafe();
      if (elapsed >= COOLDOWN_MS) {
        transitionTo(IDLE_MONITORING);
      }
      break;
  }
}`;
