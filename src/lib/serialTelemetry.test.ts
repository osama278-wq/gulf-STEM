import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createVerificationTracker,
  ingestTelemetryLine,
  parseSerialTelemetryLine,
} from './serialTelemetry.ts';

test('parseSerialTelemetryLine parses KEY=VAL and JSON telemetry lines accurately', () => {
  const kv = parseSerialTelemetryLine('ADC=118 | V=0.58V | PWM=215 (84%) | MODE=ADAPTIVE');
  assert.equal(kv.format, 'kv');
  assert.equal(kv.adc, 118);
  assert.equal(kv.pwm, 215);
  assert.equal(kv.voltageV, 0.58);
  assert.equal(kv.mode, 'ADAPTIVE');

  const js = parseSerialTelemetryLine('{"gpio":"GPIO34","adc":2048,"rx_v":3.33,"MODE":"MQTT_PUBLISHED"}');
  assert.equal(js.format, 'json');
  assert.equal(js.gpio, 'GPIO34');
  assert.equal(js.adc, 2048);
  assert.equal(js.mode, 'MQTT_PUBLISHED');

  const noise = parseSerialTelemetryLine('Booting firmware...');
  assert.equal(noise.format, 'unstructured');
});

test('Lamp real-silicon verifier requires both dark (<450) and bright (>=450) LDR crossings', () => {
  let tr = createVerificationTracker('lamp');
  tr = ingestTelemetryLine(tr, 'ADC=120 | PWM=205 | MODE=ADAPTIVE');
  assert.equal(tr.sawLowThreshold, true);
  assert.equal(tr.verified, false);

  tr = ingestTelemetryLine(tr, 'ADC=680 | PWM=38 | MODE=NIGHTLIGHT');
  assert.equal(tr.sawHighThreshold, true);
  assert.equal(tr.verified, true);
});

test('Rover and ESP32 MQTT verifiers confirm physical thresholds and enforce ADC1', () => {
  let rover = createVerificationTracker('rover');
  rover = ingestTelemetryLine(rover, 'DIST=18cm | PWM=0 | MODE=TURN_LEFT');
  assert.equal(rover.verified, false);
  rover = ingestTelemetryLine(rover, 'DIST=65cm | PWM=185 | MODE=CRUISE');
  assert.equal(rover.verified, true);

  let esp = createVerificationTracker('esp32_mqtt');
  esp = ingestTelemetryLine(esp, '{"gpio":"GPIO4","adc":1200,"MODE":"FAULT_ADC2_WIFI"}');
  assert.equal(esp.verified, false);
  esp = ingestTelemetryLine(esp, '{"gpio":"GPIO34","adc":2048,"MODE":"MQTT_PUBLISHED"}');
  assert.equal(esp.verified, true);
});
