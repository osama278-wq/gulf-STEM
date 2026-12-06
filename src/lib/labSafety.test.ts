import test from 'node:test';
import assert from 'node:assert/strict';
import { checkDivider, classifyEsp32Pin, speedOfSound } from './labSafety';

test('1kΩ/2kΩ divider shifts HC-SR04 5V ECHO to a safe ~3.33V', () => {
  const r = checkDivider(5, 1000, 2000);
  assert.ok(Math.abs(r.vout - 3.333) < 0.01);
  assert.equal(r.verdict, 'SAFE');
  assert.ok(Math.abs(r.currentMa - 1.667) < 0.01);
});

test('divider verdicts: too high, too low, invalid', () => {
  assert.equal(checkDivider(5, 1000, 10000).verdict, 'TOO_HIGH');
  assert.equal(checkDivider(5, 10000, 1000).verdict, 'TOO_LOW_FOR_HIGH');
  assert.equal(checkDivider(5, 0, 1000).verdict, 'INVALID');
});

test('ESP32 pin classifier: ADC1 vs ADC2 Wi-Fi rule, strapping, flash, input-only', () => {
  assert.equal(classifyEsp32Pin(34).analogWithWifi, 'OK');
  assert.equal(classifyEsp32Pin(34).inputOnly, true);
  assert.equal(classifyEsp32Pin(34).outputOk, false);
  assert.equal(classifyEsp32Pin(25).analogWithWifi, 'BLOCKED');
  assert.equal(classifyEsp32Pin(12).strapping, true);
  assert.equal(classifyEsp32Pin(6).flash, true);
  assert.equal(classifyEsp32Pin(6).outputOk, false);
  assert.equal(classifyEsp32Pin(18).analogWithWifi, 'NO_ADC');
  assert.equal(classifyEsp32Pin(18).outputOk, true);
  assert.equal(classifyEsp32Pin(20).exists, false);
});

test('speed of sound rises with Gulf heat', () => {
  assert.ok(Math.abs(speedOfSound(20) - 343.42) < 0.01);
  assert.ok(speedOfSound(45) > 358);
});
