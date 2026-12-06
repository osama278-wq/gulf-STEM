import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildDownloadableIno,
  detectBoardProfile,
  sanitizeSketchFilename,
  validateMentorRequest,
} from './hardwareBridge.ts';

test('detectBoardProfile identifies Arduino Uno 5V vs ESP32 3.3V accurately', () => {
  const uno = detectBoardProfile('Arduino Uno', '5V USB / TTL');
  assert.equal(uno.id, 'arduino_uno');
  assert.equal(uno.logicVoltage, '5V');
  assert.equal(uno.fqbn, 'arduino:avr:uno');
  assert.ok(uno.usbFilters.some((f) => f.usbVendorId === 0x2341));

  const esp = detectBoardProfile('ESP32 · 5V-3.3V Level Shift', '5V Sensor / 3.3V ESP32');
  assert.equal(esp.id, 'esp32');
  assert.equal(esp.logicVoltage, '3.3V');
  assert.equal(esp.fqbn, 'esp32:esp32:esp32');
  assert.ok(esp.usbFilters.some((f) => f.usbVendorId === 0x10c4));
});

test('sanitizeSketchFilename produces clean Arduino IDE .ino filename', () => {
  const name = sanitizeSketchFilename(
    'proj-l3-water-tank',
    'Connected Rooftop Water-Tank Gauge (HC-SR04 + 1kΩ/2kΩ)',
  );
  assert.match(name, /^[a-z][a-z0-9_]+\.ino$/);
  assert.ok(name.startsWith('connected_rooftop_water_tank'));
});

test('buildDownloadableIno wraps C++ sketch with board metadata and safe pinout header', () => {
  const ino = buildDownloadableIno({
    titleEn: 'Connected Rooftop Water-Tank Gauge',
    platform: 'ESP32 DevKit',
    voltage: '3.3V Logic',
    code: 'void setup() {}\nvoid loop() {}',
    wiringTable: [
      {
        componentPin: 'HC-SR04 ECHO',
        boardPin: 'GPIO19 (via 1kΩ/2kΩ)',
        railOrSignal: '3.33V Scaled',
        note: { en: 'Safe divider', ar: 'مقسم آمن' },
      },
    ],
  });

  assert.ok(ino.includes('Arab Gulf STEM Lab'));
  assert.ok(ino.includes('esp32:esp32:esp32'));
  assert.ok(ino.includes('HC-SR04 ECHO -> GPIO19 (via 1kΩ/2kΩ)'));
  assert.ok(ino.includes('void setup() {}'));
});

test('validateMentorRequest enforces language, tier bounds, input presence, and Tier 1 gating', () => {
  const empty = validateMentorRequest({ lang: 'en', tier: 1, code: '', symptom: '' });
  assert.equal(empty.ok, false);

  const badTier = validateMentorRequest({
    lang: 'en',
    tier: 4,
    symptom: 'LED does not turn on',
  });
  assert.equal(badTier.ok, false);

  const tier2WithoutTier1 = validateMentorRequest({
    lang: 'ar',
    tier: 2,
    symptom: 'ESP32 يعيد التشغيل',
    previousDiagnosis: '',
  });
  assert.equal(tier2WithoutTier1.ok, false);

  const validTier1 = validateMentorRequest({
    lang: 'ar',
    tier: 1,
    code: 'void loop() { delay(5000); }',
    symptom: 'الزر لا يستجيب',
    contextTitle: 'Smart Crosswalk',
    platform: 'Arduino Uno',
    voltage: '5V',
  });
  assert.equal(validTier1.ok, true);

  const validTier2 = validateMentorRequest({
    lang: 'en',
    tier: 2,
    code: 'void loop() { delay(5000); }',
    symptom: 'Button unresponsive',
    previousDiagnosis: 'delay(5000) blocks digitalRead polling for 5 seconds.',
  });
  assert.equal(validTier2.ok, true);
});
