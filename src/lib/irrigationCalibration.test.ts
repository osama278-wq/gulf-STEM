import test from 'node:test';
import assert from 'node:assert/strict';
import {
  adcToVoltage,
  arduinoMapPercent,
  decidePump,
  litresPumped,
  moisturePercent,
  naivePercent,
} from './irrigationCalibration';

test('ADC → voltage on a 5V Uno', () => {
  assert.equal(adcToVoltage(0), 0);
  assert.equal(adcToVoltage(1023), 5);
  assert.ok(Math.abs(adcToVoltage(415) - 2.028) < 0.001);
});

test('two-point calibration: worked example DRY=560, WET=270, raw=415 → 50%', () => {
  assert.equal(moisturePercent(415, 560, 270), 50);
  assert.equal(moisturePercent(560, 560, 270), 0);
  assert.equal(moisturePercent(270, 560, 270), 100);
  assert.equal(moisturePercent(700, 560, 270), 0); // drier than calibration → clamp
  assert.equal(moisturePercent(100, 560, 270), 100); // wetter → clamp
  assert.equal(moisturePercent(400, 500, 500), 0); // guard divide-by-zero
});

test('naive 0–1023 mapping is inverted relative to the calibrated value', () => {
  // wetter soil → LOWER raw → naive % goes DOWN (the misconception we teach against)
  assert.ok(naivePercent(270) < naivePercent(560));
  assert.ok(moisturePercent(270, 560, 270) > moisturePercent(560, 560, 270));
});

test('Arduino map() truncates like integer C++', () => {
  assert.equal(arduinoMapPercent(415, 560, 270), 50);
  assert.equal(arduinoMapPercent(414, 560, 270), 50); // 50.34 → 50
  assert.equal(arduinoMapPercent(900, 560, 270), 0);
});

const base = {
  pumpOn: false,
  moisturePct: 30,
  lowPct: 35,
  highPct: 55,
  tempC: 32,
  reservoirOk: true,
  msSincePumpStart: 0,
  msSincePumpStop: null,
};

test('pump starts below LOW and stops at HIGH (hysteresis)', () => {
  assert.deepEqual(decidePump(base), { pumpOn: true, reason: 'BELOW_LOW' });
  assert.equal(decidePump({ ...base, moisturePct: 45 }).pumpOn, false);
  assert.deepEqual(decidePump({ ...base, pumpOn: true, moisturePct: 45 }), { pumpOn: true, reason: 'HOLD' });
  assert.deepEqual(decidePump({ ...base, pumpOn: true, moisturePct: 55 }), { pumpOn: false, reason: 'TARGET_REACHED' });
});

test('safety layer: reservoir, max runtime, soak, heat lockout with critical override', () => {
  assert.equal(decidePump({ ...base, reservoirOk: false }).reason, 'RESERVOIR_EMPTY');
  assert.equal(decidePump({ ...base, pumpOn: true, reservoirOk: false }).reason, 'RESERVOIR_EMPTY');
  assert.equal(decidePump({ ...base, pumpOn: true, msSincePumpStart: 20000 }).reason, 'MAX_RUNTIME');
  assert.equal(decidePump({ ...base, msSincePumpStop: 30000 }).reason, 'SOAKING');
  assert.equal(decidePump({ ...base, tempC: 44 }).reason, 'HEAT_LOCKOUT');
  assert.deepEqual(decidePump({ ...base, tempC: 44, moisturePct: 12 }), { pumpOn: true, reason: 'CRITICAL_DRY' });
  assert.equal(decidePump({ ...base, tempC: null }).reason, 'BELOW_LOW');
});

test('water used estimate', () => {
  assert.equal(litresPumped(90, 2), 3);
  assert.equal(litresPumped(-5, 2), 0);
});
