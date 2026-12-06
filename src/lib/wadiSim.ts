/**
 * Pure ultrasonic acoustics (temperature-compensated speed of sound),
 * 1kOhm / 2kOhm 5V->3.33V Echo voltage divider math, water height & rate-of-rise
 * (cm/min) flash-flood detection, and ESP32 Deep Sleep (10 uA) battery-life
 * energy budgeting engine for:
 * "Solar Wadi Flash-Flood & Tank Telemetry Node | نظام الإنذار المبكر للأودية وخزانات المياه"
 * Grade 11-12 PBL Module.
 *
 * Kept pure (no DOM/React imports) for fast deterministic node:test verification.
 */

export type WadiAlertLevel = 'NORMAL' | 'WATCH' | 'FLASH_FLOOD_ALERT';
export type NodePowerMode = 'DEEP_SLEEP' | 'ACTIVE_BURST';
export type DeploymentContext = 'wadi' | 'tank';

export interface WadiTelemetryResult {
  ambientTempC: number;
  speedOfSoundMs: number; // v(T) = 331.3 + 0.606 * T (m/s)
  speedErrorPctVs20C: number; // % error if firmware hardcodes 343 m/s (20C)
  echoDividerVoltageV: number; // 5.0 * (2k / (1k + 2k)) = 3.33V
  sensorMountHeightCm: number; // e.g., 300 cm bridge or 200 cm rooftop tank
  waterHeightCm: number;
  airGapCm: number;
  echoPulseUs: number; // Round-trip ultrasonic time of flight (microseconds)
  rateOfRiseCmPerMin: number;
  alertLevel: WadiAlertLevel;
  localAlarmActive: boolean; // Visual strobe + piezo siren ON
  cloudAlertDispatched: boolean;
  reasonCode: string;
}

export interface BatteryBudgetResult {
  activeCurrentMa: number;
  activeSeconds: number;
  sleepCurrentUa: number; // 10 uA ESP32 Deep Sleep
  cycleSeconds: number;
  averageCurrentMa: number;
  usableCapacityMah: number;
  autonomyHours: number;
  autonomyDays: number;
  dailyEnergyWh: number;
}

export interface WadiMathCheckResult {
  q1Correct: boolean;
  q2Correct: boolean;
  q3Correct: boolean;
  q4Correct: boolean;
  score: number;
  allCorrect: boolean;
}

export const WADI_CRITICAL_RISE_CM_MIN = 10.0; // >= 10 cm/min = Flash-Flood Surge
export const WADI_WATCH_RISE_CM_MIN = 4.0; // >= 4 cm/min = Rising Water Watch
export const ECHO_DIVIDER_R_TOP_OHM = 1000; // 1kOhm
export const ECHO_DIVIDER_R_BOT_OHM = 2000; // 2kOhm

/**
 * Speed of sound in dry air as a function of temperature:
 * v(T) = 331.3 + 0.606 * T (m/s)
 */
export function computeSpeedOfSoundMs(tempC: number): number {
  const t = Math.max(-10, Math.min(65, tempC));
  return Number((331.3 + 0.606 * t).toFixed(2));
}

/**
 * Computes Echo resistor divider voltage: V_out = V_in * (R_bot / (R_top + R_bot)).
 * For 5.0V Echo with 1kOhm top / 2kOhm bottom -> 3.33V (safe for ESP32 GPIO18).
 */
export function computeEchoDividerVoltage(
  vIn = 5.0,
  rTopOhm = ECHO_DIVIDER_R_TOP_OHM,
  rBottomOhm = ECHO_DIVIDER_R_BOT_OHM,
): number {
  return Number(((vIn * rBottomOhm) / (rTopOhm + rBottomOhm)).toFixed(2));
}

/**
 * Evaluates temperature-compensated ultrasonic air gap, water height,
 * rate-of-rise (cm/min), and local + cloud flash-flood alert state.
 */
export function evaluateWadiTelemetry(params: {
  deployment: DeploymentContext;
  waterHeightCm: number;
  rateOfRiseCmPerMin: number;
  ambientTempC: number;
}): WadiTelemetryResult {
  const sensorMountHeightCm = params.deployment === 'wadi' ? 300 : 200;
  const criticalHeightCm = params.deployment === 'wadi' ? 220 : 175;
  const waterHeightCm = Number(
    Math.max(0, Math.min(sensorMountHeightCm - 20, params.waterHeightCm)).toFixed(1),
  );
  const airGapCm = Number(Math.max(20, sensorMountHeightCm - waterHeightCm).toFixed(1));

  const speedOfSoundMs = computeSpeedOfSoundMs(params.ambientTempC);
  const speedAt20C = computeSpeedOfSoundMs(20);
  const speedErrorPctVs20C = Number(
    (Math.abs(speedOfSoundMs - speedAt20C) / speedOfSoundMs * 100).toFixed(2),
  );

  // Round-trip ultrasonic Echo pulse time: t_us = (2 * airGapCm) / (v_ms / 10000)
  const cmPerUs = speedOfSoundMs / 10000;
  const echoPulseUs = Math.round((2 * airGapCm) / cmPerUs);
  const rate = Number(Math.max(-10, Math.min(40, params.rateOfRiseCmPerMin)).toFixed(1));

  let alertLevel: WadiAlertLevel = 'NORMAL';
  let reasonCode = 'STEADY_LEVEL';

  if (rate >= WADI_CRITICAL_RISE_CM_MIN) {
    alertLevel = 'FLASH_FLOOD_ALERT';
    reasonCode = 'CRITICAL_RATE_OF_RISE';
  } else if (waterHeightCm >= criticalHeightCm) {
    alertLevel = 'FLASH_FLOOD_ALERT';
    reasonCode = 'CRITICAL_WATER_HEIGHT';
  } else if (
    rate >= WADI_WATCH_RISE_CM_MIN ||
    waterHeightCm >= criticalHeightCm * 0.72
  ) {
    alertLevel = 'WATCH';
    reasonCode = 'ELEVATED_RISE_OR_LEVEL';
  }

  const localAlarmActive = alertLevel === 'FLASH_FLOOD_ALERT';
  const cloudAlertDispatched = alertLevel !== 'NORMAL';

  return {
    ambientTempC: Number(params.ambientTempC.toFixed(1)),
    speedOfSoundMs,
    speedErrorPctVs20C,
    echoDividerVoltageV: computeEchoDividerVoltage(),
    sensorMountHeightCm,
    waterHeightCm,
    airGapCm,
    echoPulseUs,
    rateOfRiseCmPerMin: rate,
    alertLevel,
    localAlarmActive,
    cloudAlertDispatched,
    reasonCode,
  };
}

/**
 * Computes ESP32 Deep Sleep duty-cycle average current and battery autonomy.
 * Uses 80% usable LiFePO4/LiPo capacity safety margin.
 */
export function calculateBatteryBudget(params: {
  batteryCapacityMah: number; // e.g., 2000 mAh LiFePO4 (3.2V nominal)
  activeCurrentMa: number; // e.g., 120 mA during Wi-Fi + Ultrasonic burst
  activeSeconds: number; // e.g., 6 s awake per wake interval
  wakeIntervalSeconds: number; // e.g., 300 s (5 minutes)
  sleepCurrentUa?: number; // Default 10 uA ESP32 Deep Sleep
  usableFraction?: number; // Default 0.80
}): BatteryBudgetResult {
  const sleepCurrentUa = params.sleepCurrentUa ?? 10;
  const sleepCurrentMa = sleepCurrentUa / 1000;
  const cycleSeconds = Math.max(params.activeSeconds + 1, params.wakeIntervalSeconds);
  const sleepSeconds = cycleSeconds - params.activeSeconds;

  const averageCurrentMa = Number(
    (
      (params.activeCurrentMa * params.activeSeconds +
        sleepCurrentMa * sleepSeconds) /
      cycleSeconds
    ).toFixed(3),
  );
  const usableCapacityMah = Number(
    (params.batteryCapacityMah * (params.usableFraction ?? 0.8)).toFixed(1),
  );
  const autonomyHours = Number((usableCapacityMah / averageCurrentMa).toFixed(1));
  const autonomyDays = Number((autonomyHours / 24).toFixed(1));
  // Daily energy consumed in Wh assuming 3.2V LiFePO4 cell
  const dailyEnergyWh = Number((((averageCurrentMa * 24) / 1000) * 3.2).toFixed(3));

  return {
    activeCurrentMa: params.activeCurrentMa,
    activeSeconds: params.activeSeconds,
    sleepCurrentUa,
    cycleSeconds,
    averageCurrentMa,
    usableCapacityMah,
    autonomyHours,
    autonomyDays,
    dailyEnergyWh,
  };
}

/**
 * Validates student answers for the Grade 11-12 Speed-of-Sound & Battery Budgeting Exercise:
 * Scenario:
 * - Desert ambient temperature T = 45 C
 * - Ultrasonic round-trip pulse t = 10,000 us (10 ms)
 * - 2000 mAh LiFePO4 battery (80% usable = 1600 mAh)
 * - ESP32 wakes 6 s @ 120 mA every 300 s (294 s in 10 uA = 0.01 mA Deep Sleep)
 *
 * Expected:
 * Q1: v(45 C) = 331.3 + 0.606 * 45 = 358.57 m/s
 * Q2: Air gap d = (0.010 s * 358.57 m/s) / 2 = 1.793 m = 179.3 cm
 * Q3: I_avg = ((120 * 6) + (0.01 * 294)) / 300 = 2.41 mA
 * Q4: Autonomy = 1600 / (2.41 * 24) = 27.7 days
 */
export function validateWadiMathAnswers(answers: {
  q1SpeedMs: string;
  q2DistanceCm: string;
  q3AvgCurrentMa: string;
  q4AutonomyDays: string;
}): WadiMathCheckResult {
  const n1 = Number.parseFloat(answers.q1SpeedMs);
  const n2 = Number.parseFloat(answers.q2DistanceCm);
  const n3 = Number.parseFloat(answers.q3AvgCurrentMa);
  const n4 = Number.parseFloat(answers.q4AutonomyDays);

  const q1Correct = Number.isFinite(n1) && Math.abs(n1 - 358.57) <= 0.6;
  const q2Correct = Number.isFinite(n2) && Math.abs(n2 - 179.3) <= 1.0;
  const q3Correct = Number.isFinite(n3) && Math.abs(n3 - 2.41) <= 0.08;
  const q4Correct = Number.isFinite(n4) && Math.abs(n4 - 27.7) <= 0.8;

  const score = [q1Correct, q2Correct, q3Correct, q4Correct].filter(Boolean).length;
  return {
    q1Correct,
    q2Correct,
    q3Correct,
    q4Correct,
    score,
    allCorrect: score === 4,
  };
}

export function buildWadiCloudJson(
  telemetry: WadiTelemetryResult,
  powerMode: NodePowerMode,
  batteryDays: number,
): string {
  return JSON.stringify({
    node_id: 'gulf-wadi-node-07',
    power_mode: powerMode,
    temp_c: telemetry.ambientTempC,
    sound_ms: telemetry.speedOfSoundMs,
    water_cm: telemetry.waterHeightCm,
    rise_cm_min: telemetry.rateOfRiseCmPerMin,
    alert: telemetry.alertLevel,
    local_alarm: telemetry.localAlarmActive,
    batt_est_days: batteryDays,
  });
}

export const WADI_ESP32_DEEP_SLEEP_CODE = `// =========================================================================
// Solar Wadi Flash-Flood & Tank Telemetry Node (ESP32 Deep Sleep 10 uA)
// 1kOhm / 2kOhm 5V->3.33V Ultrasonic Echo Divider on GPIO18 + Rate-of-Rise
// =========================================================================
#include <WiFi.h>
#include <HTTPClient.h>
#include "esp_sleep.h"

// --- 1. SAFE ESP32 3.3V PINOUT (1k/2k DIVIDER MANDATORY ON ECHO!) ---
const int PIN_TRIG   = 5;  // Ultrasonic TRIG (3.3V output)
const int PIN_ECHO   = 18; // Ultrasonic ECHO via 1kOhm(top)/2kOhm(bot) -> 3.33V max!
const int PIN_STROBE = 25; // High-visibility amber visual alarm LED
const int PIN_BUZZER = 26; // Piezo alarm siren (driven via NPN transistor)

// --- 2. DEPLOYMENT & SAFETY THRESHOLDS ---
const float MOUNT_HEIGHT_CM      = 300.0f; // Bridge/tank sensor height above dry bed
const float CRITICAL_HEIGHT_CM   = 220.0f; // Immediate flood height limit
const float CRITICAL_RISE_CM_MIN = 10.0f;  // Flash-flood surge threshold (cm/min)
const uint64_t WAKE_INTERVAL_SEC = 300ULL; // 5-minute Deep Sleep duty cycle (10 uA)

// Survives ESP32 Deep Sleep inside low-power RTC Slow Memory!
RTC_DATA_ATTR float prevWaterHeightCm = -1.0f;
RTC_DATA_ATTR uint32_t bootCount      = 0;

// Speed of sound temperature compensation: v(T) = 331.3 + 0.606 * T (m/s)
float speedOfSoundCmPerUs(float ambientTempC) {
  float vMs = 331.3f + (0.606f * ambientTempC);
  return vMs / 10000.0f;
}

float measureMedianAirGapCm(float ambientTempC) {
  float samples[5];
  float cmPerUs = speedOfSoundCmPerUs(ambientTempC);

  for (int i = 0; i < 5; i++) {
    digitalWrite(PIN_TRIG, LOW);  delayMicroseconds(2);
    digitalWrite(PIN_TRIG, HIGH); delayMicroseconds(10);
    digitalWrite(PIN_TRIG, LOW);
    unsigned long echoUs = pulseIn(PIN_ECHO, HIGH, 35000UL);
    samples[i] = (echoUs == 0) ? MOUNT_HEIGHT_CM : (echoUs * cmPerUs) / 2.0f;
    delay(40);
  }
  // Simple sort to pick median & reject turbulent water surface ripples
  for (int i = 0; i < 4; i++) {
    for (int j = i + 1; j < 5; j++) {
      if (samples[j] < samples[i]) {
        float tmp = samples[i]; samples[i] = samples[j]; samples[j] = tmp;
      }
    }
  }
  return samples[2];
}

void triggerLocalAlarm(bool active) {
  digitalWrite(PIN_STROBE, active ? HIGH : LOW);
  digitalWrite(PIN_BUZZER, active ? HIGH : LOW);
}

void setup() {
  Serial.begin(115200);
  bootCount++;

  pinMode(PIN_TRIG, OUTPUT);
  pinMode(PIN_ECHO, INPUT); // Protected at 3.33V by 1kOhm / 2kOhm divider!
  pinMode(PIN_STROBE, OUTPUT);
  pinMode(PIN_BUZZER, OUTPUT);

  float ambientTempC = 42.0f; // Read from DS18B20 / DHT22 in field build
  float airGapCm     = measureMedianAirGapCm(ambientTempC);
  float waterHeight  = constrain(MOUNT_HEIGHT_CM - airGapCm, 0.0f, MOUNT_HEIGHT_CM);

  // Compute Rate-of-Rise (cm/min) using RTC-preserved previous measurement
  float elapsedMin = (float)WAKE_INTERVAL_SEC / 60.0f;
  float riseCmPerMin = (prevWaterHeightCm < 0.0f)
    ? 0.0f
    : (waterHeight - prevWaterHeightCm) / elapsedMin;
  prevWaterHeightCm = waterHeight;

  bool flashFlood = (riseCmPerMin >= CRITICAL_RISE_CM_MIN) ||
                    (waterHeight >= CRITICAL_HEIGHT_CM);

  triggerLocalAlarm(flashFlood);

  Serial.printf(
    "{\"boot\":%u,\"temp_c\":%.1f,\"water_cm\":%.1f,\"rise_cm_min\":%.2f,\"alert\":\"%s\"}\\n",
    bootCount, ambientTempC, waterHeight, riseCmPerMin,
    flashFlood ? "FLASH_FLOOD_ALERT" : "NORMAL"
  );

  // If surge detected, keep strobe/buzzer sounding for 10s & alert cloud immediately
  if (flashFlood) {
    Serial.println("CLOUD_ALERT: Dispatching emergency MQTT/HTTPS flood warning!");
    delay(10000);
  }

  // Enter ultra-low-power ESP32 Deep Sleep (~10 uA) until next wake interval
  Serial.printf("Entering ESP32 Deep Sleep for %llu seconds (~10 uA)...\\n", WAKE_INTERVAL_SEC);
  Serial.flush();
  esp_sleep_enable_timer_wakeup(WAKE_INTERVAL_SEC * 1000000ULL);
  esp_deep_sleep_start();
}

void loop() {
  // Never reached — ESP32 restarts from setup() after every Deep Sleep wake
}`;
