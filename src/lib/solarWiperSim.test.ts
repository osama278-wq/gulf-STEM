import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSolarTelemetryJson,
  calculateSolarPhysics,
  computeDualLdrReading,
  computeL298nState,
  executeCleaningPass,
  validateSolarMathAnswers,
} from './solarWiperSim';

test('dual-LDR ADC1 readings stay <= 3.3V and trigger autonomous cleaning at >= 15% soiling in daylight', () => {
  const clean = computeDualLdrReading(950, 5);
  assert.ok(clean.refVoltage <= 3.3 && clean.panelVoltage <= 3.3);
  assert.equal(clean.daylightValid, true);
  assert.equal(clean.cleaningTriggered, false);
  assert.ok(clean.soilingRatioPct < 15);

  const dusty = computeDualLdrReading(950, 24);
  assert.equal(dusty.daylightValid, true);
  assert.ok(dusty.soilingRatioPct >= 23 && dusty.soilingRatioPct <= 25);
  assert.equal(dusty.cleaningTriggered, true);

  // Night / heavy dusk blocks false cleaning triggers even if dust is high
  const dusk = computeDualLdrReading(120, 30);
  assert.equal(dusk.daylightValid, false);
  assert.equal(dusk.cleaningTriggered, false);
});

test('L298N models ~2.0V Darlington voltage drop from 7.4V isolated battery and flags undervoltage', () => {
  const nominal = computeL298nState('SWEEP_FORWARD', 7.4, 210);
  assert.equal(nominal.darlingtonDropV, 2.0);
  assert.equal(nominal.motorRailVoltageV, 5.4);
  assert.equal(nominal.leftDirection, 'FWD');
  assert.equal(nominal.rightDirection, 'FWD');
  assert.equal(nominal.undervoltageRisk, false);

  const depleted = computeL298nState('SWEEP_RETURN', 6.2, 210);
  assert.equal(depleted.motorRailVoltageV, 4.2);
  assert.equal(depleted.undervoltageRisk, true);
  assert.equal(depleted.leftDirection, 'REV');
});

test('dry microfiber cleaning pass restores efficiency and logs recovered wattage', () => {
  const before = computeDualLdrReading(1000, 30);
  const { afterDustPct, afterReading, record } = executeCleaningPass(
    before,
    3,
    '14:10 GST',
  );
  assert.ok(afterDustPct < 6);
  assert.ok(afterReading.efficiencyPct > before.efficiencyPct);
  assert.ok(record.recoveredPowerW > 90);
  assert.equal(record.passNumber, 3);
});

test('solar irradiance physics and 3-question math exercise validator match exact values', () => {
  const physics = calculateSolarPhysics({
    irradianceWm2: 1000,
    panelAreaM2: 2.0,
    panelEfficiencyPct: 20,
    vRef: 2.8,
    vPanel: 2.1,
    peakSunHours: 6.5,
    panelCount: 20,
  });
  assert.equal(physics.soilingRatioPct, 25);
  assert.equal(physics.cleanPowerW, 400);
  assert.equal(physics.powerLossW, 100);
  assert.equal(physics.farmDailyEnergyRecoveredKwh, 13);

  const valid = validateSolarMathAnswers({
    q1SarPct: '25',
    q2PowerLossW: '100',
    q3DailyKwh: '13.0',
  });
  assert.equal(valid.allCorrect, true);
  assert.equal(valid.score, 3);

  const invalid = validateSolarMathAnswers({
    q1SarPct: '15',
    q2PowerLossW: '100',
    q3DailyKwh: '9.5',
  });
  assert.equal(invalid.allCorrect, false);
  assert.equal(invalid.score, 1);
});

test('telemetry JSON includes ESP32 ADC1 pins, soiling ratio, efficiency, and L298N voltages', () => {
  const reading = computeDualLdrReading(900, 20);
  const l298n = computeL298nState('LOG_TELEMETRY', 7.4);
  const payload = JSON.parse(
    buildSolarTelemetryJson(reading, 'LOG_TELEMETRY', l298n, 2),
  ) as Record<string, unknown>;
  assert.equal(payload.node_id, 'gulf-pv-wiper-04');
  assert.equal(payload.fsm_state, 'LOG_TELEMETRY');
  assert.equal(payload.bat_v, 7.4);
  assert.equal(payload.motor_v, 5.4);
  assert.equal(payload.passes_logged, 2);
});
