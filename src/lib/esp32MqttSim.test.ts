import test from 'node:test';
import assert from 'node:assert/strict';
import {
  simulateEsp32MqttNode,
  TRACK3_ESP32_MQTT_SKETCH,
  validateEsp32SecretsCode,
} from './esp32MqttSim.ts';

test('ESP32 on ADC1 (GPIO34) with 1kΩ/2kΩ divider publishes valid MQTT JSON payload', () => {
  const res = simulateEsp32MqttNode({
    analogGpio: 34,
    wifiEnabled: true,
    sensorPercent: 50,
    uartRxSourceV: 5.0,
    dividerEnabled: true,
    rTopOhm: 1000,
    rBottomOhm: 2000,
    mqttTopic: 'gulf-stem/muscat/node01/telemetry',
    usesSecretsHeader: true,
  });

  assert.equal(res.adcBank, 'ADC1');
  assert.equal(res.adcReadOk, true);
  assert.ok(res.adcRaw12Bit !== null && res.adcRaw12Bit >= 2040 && res.adcRaw12Bit <= 2055);
  assert.equal(res.rxPinVoltageV, 3.33);
  assert.equal(res.dividerVerdict, 'SAFE');
  assert.equal(res.gpioDamaged, false);
  assert.equal(res.mqttConnected, true);
  assert.equal(res.safetyAlerts.length, 0);
  const parsed = JSON.parse(res.mqttPayloadJson) as Record<string, unknown>;
  assert.equal(parsed.status, 'MQTT_PUBLISHED');
  assert.equal(parsed.adc_bank, 'ADC1');
});

test('ESP32 on ADC2 (GPIO4/GPIO12) faults when Wi-Fi is active and 5V without divider triggers 3V3_ONLY alert', () => {
  const adc2Fault = simulateEsp32MqttNode({
    analogGpio: 4,
    wifiEnabled: true,
    sensorPercent: 60,
    uartRxSourceV: 5.0,
    dividerEnabled: true,
    rTopOhm: 1000,
    rBottomOhm: 2000,
    mqttTopic: 'gulf-stem/test',
    usesSecretsHeader: true,
  });
  assert.equal(adc2Fault.adcBank, 'ADC2');
  assert.equal(adc2Fault.adcReadOk, false);
  assert.equal(adc2Fault.adcRaw12Bit, null);
  assert.ok(adc2Fault.safetyAlerts.some((a) => a.ruleTag === 'ADC1_WIFI'));

  const overVolt = simulateEsp32MqttNode({
    analogGpio: 34,
    wifiEnabled: true,
    sensorPercent: 60,
    uartRxSourceV: 5.0,
    dividerEnabled: false,
    rTopOhm: 1000,
    rBottomOhm: 2000,
    mqttTopic: 'gulf-stem/test',
    usesSecretsHeader: true,
  });
  assert.equal(overVolt.gpioDamaged, true);
  assert.equal(overVolt.dividerVerdict, 'TOO_HIGH');
  assert.ok(overVolt.safetyAlerts.some((a) => a.ruleTag === '3V3_ONLY'));
});

test('validateEsp32SecretsCode passes reference sketch and rejects hardcoded passwords or ADC2 pins', () => {
  const good = validateEsp32SecretsCode(TRACK3_ESP32_MQTT_SKETCH);
  assert.equal(good.passed, true);

  const badSecret = validateEsp32SecretsCode(`
    const char* WIFI_PASS = "MySchoolWifi123";
    const int SENSOR_PIN = 4;
    void loop() { int x = analogRead(SENSOR_PIN); }
  `);
  assert.equal(badSecret.passed, false);
  assert.equal(badSecret.checks.find((c) => c.id === 'secrets_header')?.passed, false);
  assert.equal(badSecret.checks.find((c) => c.id === 'adc1_pin')?.passed, false);
});
