import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildDownloadableIno,
  buildStk500LoadAddressFrame,
  buildStk500ProgPageFrame,
  detectBoardProfile,
  getFlashPreflightChecks,
  parseIntelHex,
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

test('parseIntelHex and STK500v1 frame builders validate checksums and pad flash pages', () => {
  // Valid 4-byte Intel HEX record at 0x0000 + EOF (sum = 0xD8, two's complement = 0x28)
  const validHex = ':040000000C94340028\n:00000001FF';
  const parsed = parseIntelHex(validHex, 128);
  assert.equal(parsed.ok, true);
  assert.equal(parsed.pageCount, 1);
  assert.equal(parsed.bytes.length, 128);
  assert.equal(parsed.bytes[0], 0x0c);
  assert.equal(parsed.bytes[3], 0x00);

  // Bad checksum rejected
  const badHex = ':040000000C943400FF\n:00000001FF';
  assert.equal(parseIntelHex(badHex).ok, false);

  const loadAddr = buildStk500LoadAddressFrame(128);
  assert.deepEqual(Array.from(loadAddr), [0x55, 0x40, 0x00, 0x20]);

  const prog = buildStk500ProgPageFrame(new Uint8Array([0x01, 0x02]));
  assert.deepEqual(Array.from(prog), [0x64, 0x00, 0x02, 0x46, 0x01, 0x02, 0x20]);

  assert.equal(getFlashPreflightChecks('esp32').length, 3);
  assert.equal(getFlashPreflightChecks('arduino_uno').length, 3);
});
