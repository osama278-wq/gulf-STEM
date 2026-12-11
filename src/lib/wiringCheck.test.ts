import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateWiringSelections } from './wiringCheck.ts';

test('Lamp pre-run wiring check catches missing 220Ω resistor and floating A0', () => {
  const bad = evaluateWiringSelections('lamp', {
    led_resistor: 'direct_wire',
    ldr_divider: 'floating_a0',
    pwm_pin: 'pin_d9',
  });
  assert.equal(bad.allSelected, true);
  assert.equal(bad.passed, false);
  assert.equal(bad.violations.length, 2);
  assert.ok(bad.violations.some((v) => v.ruleTag === '5V_TTL'));

  const good = evaluateWiringSelections('lamp', {
    led_resistor: '220ohm',
    ldr_divider: '10k_gnd',
    pwm_pin: 'pin_d9',
  });
  assert.equal(good.passed, true);
  assert.equal(good.violations.length, 0);
});

test('ESP32 and Rover pre-run wiring checks enforce 3V3_ONLY, ADC1_WIFI, and ISOLATED_POWER', () => {
  const badEsp = evaluateWiringSelections('esp32_mqtt', {
    rx_divider: 'direct_5v',
    adc_bank: 'gpio4',
  });
  assert.equal(badEsp.passed, false);
  assert.ok(badEsp.violations.some((v) => v.ruleTag === '3V3_ONLY'));
  assert.ok(badEsp.violations.some((v) => v.ruleTag === 'ADC1_WIFI'));

  const goodRover = evaluateWiringSelections('rover', {
    motor_rail: 'lipo_7v4',
    common_gnd: 'shared_gnd',
  });
  assert.equal(goodRover.passed, true);
});
