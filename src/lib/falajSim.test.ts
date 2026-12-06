import assert from 'node:assert/strict';
import test from 'node:test';
import {
  calculatePalmWaterSavings,
  FALAJ_MODIFY_STARTER_CODE,
  FALAJ_VERIFIED_MODIFY_CODE,
  moisturePctToAdc,
  stepFalajController,
  validateFalajMathAnswers,
  validateFalajModifyCode,
} from './falajSim.ts';

test('capacitive moisture ADC decreases as soil gets wetter and stays <= 3.30V', () => {
  const dryAdc = moisturePctToAdc(0);
  const wetAdc = moisturePctToAdc(100);
  assert.ok(dryAdc > wetAdc);
  assert.ok(dryAdc <= 4095 && wetAdc >= 0);

  const out = stepFalajController({
    soilPct: 0,
    prevPumpOn: false,
    runElapsedSec: 0,
    prevLockout: false,
  });
  assert.ok(out.sensorVoltageV <= 3.3);
});

test('hysteresis turns pump ON below 30%, OFF above 55%, and holds state inside 30%-55%', () => {
  const dry = stepFalajController({
    soilPct: 24,
    prevPumpOn: false,
    runElapsedSec: 2,
    prevLockout: false,
  });
  assert.equal(dry.pumpOn, true);
  assert.equal(dry.gateAngleDeg, 90);
  assert.equal(dry.state, 'IRRIGATING');

  // Inside deadband (42%) while previously ON -> MUST remain ON
  const holdOn = stepFalajController({
    soilPct: 42,
    prevPumpOn: true,
    runElapsedSec: 6,
    prevLockout: false,
  });
  assert.equal(holdOn.pumpOn, true);
  assert.equal(holdOn.gateAngleDeg, 90);
  assert.equal(holdOn.state, 'HYSTERESIS_HOLD_ON');

  // Inside deadband (42%) while previously OFF -> MUST remain OFF
  const holdOff = stepFalajController({
    soilPct: 42,
    prevPumpOn: false,
    runElapsedSec: 0,
    prevLockout: false,
  });
  assert.equal(holdOff.pumpOn, false);
  assert.equal(holdOff.gateAngleDeg, 0);
  assert.equal(holdOff.state, 'HYSTERESIS_HOLD_OFF');

  // Above 55% -> shuts OFF and closes servo gate to 0 deg
  const moist = stepFalajController({
    soilPct: 60,
    prevPumpOn: true,
    runElapsedSec: 8,
    prevLockout: false,
  });
  assert.equal(moist.pumpOn, false);
  assert.equal(moist.gateAngleDeg, 0);
  assert.equal(moist.state, 'IDLE_MOIST');
});

test('15-second dry-run safety timeout triggers DRY_RUN_LOCKOUT, cuts pump, and closes gate', () => {
  const locked = stepFalajController({
    soilPct: 22,
    prevPumpOn: true,
    runElapsedSec: 15,
    prevLockout: false,
  });
  assert.equal(locked.lockout, true);
  assert.equal(locked.pumpOn, false);
  assert.equal(locked.gateAngleDeg, 0);
  assert.equal(locked.state, 'DRY_RUN_LOCKOUT');
  assert.equal(locked.telemetry.dry_run_lockout, true);
  assert.ok(locked.mqttJson.includes('"liters_saved":'));
});

test('date-palm water savings math calculates 40% reduction accurately', () => {
  const res = calculatePalmWaterSavings({
    traditionalDailyPerPalmL: 150,
    reductionPct: 40,
    palmCount: 25,
  });
  assert.equal(res.dailySavedPerPalmL, 60);
  assert.equal(res.smartDailyPerPalmL, 90);
  assert.equal(res.dailySavedPlotL, 1500);
  assert.equal(res.annualSavedCubicMeters, 547.5);

  const checkOk = validateFalajMathAnswers({
    dailyPerPalm: '60',
    plot25Daily: '1500',
    annualCubicMeters: '547.5',
  });
  assert.equal(checkOk.score, 3);
  assert.equal(checkOk.q1Correct && checkOk.q2Correct && checkOk.q3Correct, true);

  const checkWrong = validateFalajMathAnswers({
    dailyPerPalm: '40',
    plot25Daily: '1000',
    annualCubicMeters: '200',
  });
  assert.equal(checkWrong.score, 0);
});

test('validateFalajModifyCode rejects unfinished starter and passes verified summer solution', () => {
  const startRes = validateFalajModifyCode(FALAJ_MODIFY_STARTER_CODE);
  assert.equal(startRes.passed, false);

  const passRes = validateFalajModifyCode(FALAJ_VERIFIED_MODIFY_CODE);
  assert.equal(passRes.passed, true);
  assert.equal(passRes.checks.every((c) => c.passed), true);
});
