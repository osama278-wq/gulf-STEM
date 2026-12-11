/**
 * Track 3 Pure Simulation Engine: ESP32 3.3V Level-Shifted IoT Telemetry Node.
 * Models:
 * - ADC1 (GPIO34/35/32) vs ADC2 (GPIO4/12/25) conflict when Wi-Fi is active
 * - 1kΩ / 2kΩ resistive voltage divider on 5V sensor/UART RX lines
 * - Live MQTT JSON telemetry payload inspection
 * - OWASP secrets.h validation
 */
import type { BilingualText, EncyclopediaRuleTag } from '../types';
import { checkDivider, classifyEsp32Pin, type DividerVerdict } from './labSafety';

export interface Esp32MqttInput {
  analogGpio: number; // e.g., 34 (ADC1 safe) vs 4 or 12 (ADC2 conflict)
  wifiEnabled: boolean;
  sensorPercent: number; // 0 - 100% (e.g. soil moisture or irradiance)
  uartRxSourceV: number; // 5.0V from 5V sensor/Uno TX, or 3.3V
  dividerEnabled: boolean;
  rTopOhm: number; // default 1000 Ohm (1kΩ)
  rBottomOhm: number; // default 2000 Ohm (2kΩ)
  mqttTopic: string;
  usesSecretsHeader: boolean;
}

export interface Esp32MqttSafetyAlert {
  ruleTag: EncyclopediaRuleTag;
  code: 'ADC2_WIFI_CONFLICT' | 'OVER_VOLTAGE_3V3' | 'STRAPPING_PIN_RISK' | 'HARDCODED_SECRET';
  message: BilingualText;
}

export interface Esp32MqttResult {
  analogGpio: number;
  adcBank: 'ADC1' | 'ADC2' | null;
  adcReadOk: boolean;
  adcRaw12Bit: number | null; // 0..4095, or null on ADC2+Wi-Fi fault
  sensorVoltageV: number;
  rxPinVoltageV: number;
  dividerVerdict: DividerVerdict;
  gpioDamaged: boolean;
  mqttConnected: boolean;
  mqttTopic: string;
  mqttPayloadJson: string;
  safetyAlerts: Esp32MqttSafetyAlert[];
  serialTelemetry: string;
}

export interface Esp32SecretsValidation {
  passed: boolean;
  checks: Array<{
    id: string;
    passed: boolean;
    label: BilingualText;
  }>;
}

export function simulateEsp32MqttNode(input: Esp32MqttInput): Esp32MqttResult {
  const pinInfo = classifyEsp32Pin(input.analogGpio);
  const sensorPercent = Math.min(100, Math.max(0, input.sensorPercent));
  const sensorVoltageV = Number(((sensorPercent / 100) * 3.3).toFixed(2));
  const safetyAlerts: Esp32MqttSafetyAlert[] = [];

  // 1. Check 5V -> 3.3V resistive voltage divider on UART/sensor RX pin
  let rxPinVoltageV = Number(input.uartRxSourceV.toFixed(2));
  let dividerVerdict: DividerVerdict = 'SAFE';
  if (input.dividerEnabled) {
    const div = checkDivider(input.uartRxSourceV, input.rTopOhm, input.rBottomOhm);
    rxPinVoltageV = Number(div.vout.toFixed(2));
    dividerVerdict = div.verdict;
  } else if (rxPinVoltageV > 3.35) {
    dividerVerdict = 'TOO_HIGH';
  }

  const gpioDamaged = dividerVerdict === 'TOO_HIGH' || rxPinVoltageV > 3.6;
  if (gpioDamaged) {
    safetyAlerts.push({
      ruleTag: '3V3_ONLY',
      code: 'OVER_VOLTAGE_3V3',
      message: {
        en: `CRITICAL 3.3V VIOLATION: ${rxPinVoltageV.toFixed(2)}V applied to ESP32 RX GPIO! ESP32 pins are NOT 5V-tolerant. Insert a 1kΩ / 2kΩ divider (3.33V).`,
        ar: `مخالفة حرجة لحد 3.3V: الجهد ${rxPinVoltageV.toFixed(2)}V على منفذ ESP32 يتلف الشريحة! منافذ ESP32 لا تتحمل 5V — استخدم مقسم 1kΩ / 2kΩ (3.33V).`,
      },
    });
  }

  // 2. Check ADC1 vs ADC2 while Wi-Fi is active
  const adcConflict = input.wifiEnabled && pinInfo.analogWithWifi === 'BLOCKED';
  const adcUnavailable = pinInfo.analogWithWifi === 'NO_ADC';
  const adcReadOk = !adcConflict && !adcUnavailable && !gpioDamaged;
  const adcRaw12Bit = adcReadOk ? Math.round((sensorVoltageV / 3.3) * 4095) : null;

  if (adcConflict) {
    safetyAlerts.push({
      ruleTag: 'ADC1_WIFI',
      code: 'ADC2_WIFI_CONFLICT',
      message: {
        en: `ADC2 + WI-FI CONFLICT: GPIO${input.analogGpio} belongs to ADC2, which is locked by the ESP32 Wi-Fi radio. Move the sensor to ADC1 (GPIO32–GPIO39, e.g., GPIO34).`,
        ar: `تعارض ADC2 مع Wi-Fi: المنفذ GPIO${input.analogGpio} يتبع ADC2 المحجوز لوحدة Wi-Fi. انقل المجس إلى ADC1 (GPIO32–GPIO39 مثل GPIO34).`,
      },
    });
  }

  if (pinInfo.strapping) {
    safetyAlerts.push({
      ruleTag: '3V3_ONLY',
      code: 'STRAPPING_PIN_RISK',
      message: {
        en: `STRAPPING PIN WARNING: GPIO${input.analogGpio} controls ESP32 boot mode. External loads can prevent flashing or boot.`,
        ar: `تحذير منفذ إقلاع (Strapping): المنفذ GPIO${input.analogGpio} يحدد وضع إقلاع ESP32 وقد يمنع رفع الشيفرة.`,
      },
    });
  }

  if (!input.usesSecretsHeader) {
    safetyAlerts.push({
      ruleTag: 'LAB_SAFETY',
      code: 'HARDCODED_SECRET',
      message: {
        en: 'OWASP I1 WARNING: Wi-Fi / MQTT credentials should be stored in git-ignored secrets.h rather than hardcoded in main.ino.',
        ar: 'تحذير أمن OWASP: يجب حفظ بيانات Wi-Fi و MQTT في ملف secrets.h المستبعد من Git بدلاً من كتابتها داخل الشيفرة.',
      },
    });
  }

  const mqttConnected = input.wifiEnabled && !gpioDamaged;
  const cleanTopic = input.mqttTopic.trim() || 'gulf-stem/muscat/node01/telemetry';
  const payload = {
    node: 'esp32-gulf-node01',
    gpio: `GPIO${input.analogGpio}`,
    adc_bank: pinInfo.adc ?? 'NONE',
    adc_raw: adcRaw12Bit,
    sensor_pct: adcReadOk ? sensorPercent : null,
    rx_divider_v: rxPinVoltageV,
    wifi_rssi_dbm: mqttConnected ? -58 : null,
    owasp_secrets_h: input.usesSecretsHeader,
    status: gpioDamaged
      ? 'FAULT_OVER_VOLTAGE'
      : adcConflict
      ? 'FAULT_ADC2_WIFI'
      : mqttConnected
      ? 'MQTT_PUBLISHED'
      : 'OFFLINE_LOCAL',
  };

  const mqttPayloadJson = JSON.stringify(payload, null, 2);
  const serialTelemetry = JSON.stringify({
    gpio: `GPIO${input.analogGpio}`,
    adc: adcRaw12Bit,
    rx_v: rxPinVoltageV,
    MODE: payload.status,
  });

  return {
    analogGpio: input.analogGpio,
    adcBank: pinInfo.adc,
    adcReadOk,
    adcRaw12Bit,
    sensorVoltageV,
    rxPinVoltageV,
    dividerVerdict,
    gpioDamaged,
    mqttConnected,
    mqttTopic: cleanTopic,
    mqttPayloadJson,
    safetyAlerts,
    serialTelemetry,
  };
}

export function validateEsp32SecretsCode(code: string): Esp32SecretsValidation {
  const safe = typeof code === 'string' ? code.slice(0, 8000) : '';
  const hasSecretsInclude = /#include\s+"secrets\.h"/.test(safe);
  const hasHardcodedPassword =
    /(?:WIFI_PASS|MQTT_PASS|password)\s*=\s*"[^"]{3,}"/i.test(safe);
  const usesAdc1Pin =
    /analogRead\s*\(\s*(?:32|33|34|35|36|39|SENSOR_PIN)\s*\)/.test(safe) &&
    !/SENSOR_PIN\s*=\s*(?:0|2|4|12|13|14|15|25|26|27)\b/.test(safe);
  const publishesJson = /mqtt\.publish|PubSubClient|snprintf\s*\([^)]*adc/i.test(safe);

  const checks = [
    {
      id: 'secrets_header',
      passed: hasSecretsInclude && !hasHardcodedPassword,
      label: {
        en: 'OWASP secrets.h included with zero hardcoded Wi-Fi/MQTT passwords',
        ar: 'تضمين ملف secrets.h دون كتابة كلمات مرور Wi-Fi/MQTT داخل الشيفرة',
      },
    },
    {
      id: 'adc1_pin',
      passed: usesAdc1Pin,
      label: {
        en: 'Analog sensor wired to Wi-Fi-safe ADC1 pin (GPIO32–GPIO39)',
        ar: 'توصيل المجس التماثلي بمنفذ ADC1 متوافق مع Wi-Fi ‏(GPIO32–GPIO39)',
      },
    },
    {
      id: 'mqtt_json',
      passed: publishesJson,
      label: {
        en: 'Structured JSON payload published via MQTT client',
        ar: 'نشر حزمة JSON مهيكلة عبر عميل MQTT',
      },
    },
  ];

  return {
    passed: checks.every((c) => c.passed),
    checks,
  };
}

export const TRACK3_ESP32_MQTT_SKETCH = `// Track 3: ESP32 3.3V Level-Shifted IoT Telemetry Node (ADC1 + MQTT + secrets.h)
// Golden Rules: 3.3V MAX on all GPIO | 1kΩ/2kΩ on 5V RX | ADC1 (GPIO34) with Wi-Fi ON
#include <WiFi.h>
#include <PubSubClient.h>
#include "secrets.h" // Defines WIFI_SSID, WIFI_PASS, MQTT_HOST (never commit!)

const int SENSOR_PIN = 34; // ADC1_CH6 (Input-only, 100% Wi-Fi safe!)
WiFiClient wifiClient;
PubSubClient mqtt(wifiClient);
unsigned long lastPubMs = 0;

void setup() {
  Serial.begin(115200);
  analogReadResolution(12); // 0..4095 across 0..3.3V
  WiFi.begin(WIFI_SSID, WIFI_PASS);
  while (WiFi.status() != WL_CONNECTED) delay(250);
  mqtt.setServer(MQTT_HOST, 1883);
}

void loop() {
  if (!mqtt.connected()) mqtt.connect("esp32-gulf-node01");
  mqtt.loop();
  if (millis() - lastPubMs >= 2000UL) {
    lastPubMs = millis();
    int adc = analogRead(SENSOR_PIN);
    char payload[128];
    snprintf(payload, sizeof(payload),
             "{\\"gpio\\":\\"GPIO34\\",\\"adc\\":%d,\\"MODE\\":\\"MQTT_PUBLISHED\\"}", adc);
    mqtt.publish("gulf-stem/muscat/node01/telemetry", payload);
    Serial.println(payload);
  }
}`;
