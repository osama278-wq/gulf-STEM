import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildWadiCloudJson,
  calculateBatteryBudget,
  computeEchoDividerVoltage,
  computeSpeedOfSoundMs,
  evaluateWadiTelemetry,
  validateWadiMathAnswers,
} from './wadiSim';

test('1kOhm / 2kOhm Echo divider clamps 5V ultrasonic output safely to 3.33V', () => {
  assert.equal(computeEchoDividerVoltage(5.0, 1000, 2000), 3.33);
});

test('speed of sound increases with Gulf summer temperature and shifts Echo calculation', () => {
  assert.equal(computeSpeedOfSoundMs(20), 343.42);
  assert.equal(computeSpeedOfSoundMs(45), 358.57);
  assert.ok(computeSpeedOfSoundMs(45) > computeSpeedOfSoundMs(20));
});

test('rate-of-rise >= 10 cm/min distinguishes dangerous flash-flood surge from normal water level', () => {
  const calm = evaluateWadiTelemetry({
    deployment: 'wadi',
    waterHeightCm: 45,
    rateOfRiseCmPerMin: 0.5,
    ambientTempC: 42,
  });
  assert.equal(calm.alertLevel, 'NORMAL');
  assert.equal(calm.localAlarmActive, false);
  assert.equal(calm.cloudAlertDispatched, false);

  const surge = evaluateWadiTelemetry({
    deployment: 'wadi',
    waterHeightCm: 85,
    rateOfRiseCmPerMin: 18.0,
    ambientTempC: 45,
  });
  assert.equal(surge.alertLevel, 'FLASH_FLOOD_ALERT');
  assert.equal(surge.localAlarmActive, true);
  assert.equal(surge.cloudAlertDispatched, true);
  assert.equal(surge.reasonCode, 'CRITICAL_RATE_OF_RISE');
});

test('ESP32 Deep Sleep (10 uA) battery budget yields ~2.41 mA avg and ~27.7 days autonomy', () => {
  const budget = calculateBatteryBudget({
    batteryCapacityMah: 2000,
    activeCurrentMa: 120,
    activeSeconds: 6,
    wakeIntervalSeconds: 300,
    sleepCurrentUa: 10,
  });
  assert.ok(Math.abs(budget.averageCurrentMa - 2.41) <= 0.02);
  assert.equal(budget.usableCapacityMah, 1600);
  assert.ok(Math.abs(budget.autonomyDays - 27.7) <= 0.2);
});

test('4-question speed-of-sound & battery energy budgeting validator checks answers accurately', () => {
  const valid = validateWadiMathAnswers({
    q1SpeedMs: '358.57',
    q2DistanceCm: '179.3',
    q3AvgCurrentMa: '2.41',
    q4AutonomyDays: '27.7',
  });
  assert.equal(valid.allCorrect, true);
  assert.equal(valid.score, 4);

  const json = JSON.parse(
    buildWadiCloudJson(
      evaluateWadiTelemetry({
        deployment: 'wadi',
        waterHeightCm: 90,
        rateOfRiseCmPerMin: 14,
        ambientTempC: 45,
      }),
      'ACTIVE_BURST',
      27.7,
    ),
  ) as Record<string, unknown>;
  assert.equal(json.alert, 'FLASH_FLOOD_ALERT');
  assert.equal(json.local_alarm, true);
  assert.equal(json.batt_est_days, 27.7);
});
