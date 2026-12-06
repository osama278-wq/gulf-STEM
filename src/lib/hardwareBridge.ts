import type { Language, WiringRow } from '../types';

export type BoardProfileId = 'arduino_uno' | 'esp32';

export interface BoardProfile {
  id: BoardProfileId;
  boardName: string;
  fqbn: string;
  protocolLabel: string;
  baudRate: number;
  logicVoltage: '5V' | '3.3V';
  usbFilters: Array<{ usbVendorId: number }>;
  syncFrameHex: string;
  bootHint: { en: string; ar: string };
}

export interface MentorValidationOk {
  ok: true;
  data: {
    lang: Language;
    tier: 1 | 2 | 3;
    contextTitle: string;
    platform: string;
    voltage: string;
    wiringSummary: string;
    code: string;
    symptom: string;
    previousDiagnosis: string;
    previousQuestion: string;
  };
}

export interface MentorValidationErr {
  ok: false;
  error: string;
}

export type MentorValidationResult = MentorValidationOk | MentorValidationErr;

/**
 * Detects whether a project/lesson targets Arduino Uno (5V AVR STK500)
 * or ESP32-WROOM-32E (3.3V esptool SLIP bootloader).
 */
export function detectBoardProfile(
  platform: string,
  voltage: string,
): BoardProfile {
  const combined = `${platform} ${voltage}`.toLowerCase();
  const isEsp32 =
    combined.includes('esp32') ||
    combined.includes('3.3v') ||
    combined.includes('3v3');

  if (isEsp32) {
    return {
      id: 'esp32',
      boardName: 'ESP32-WROOM-32E DevKit V1',
      fqbn: 'esp32:esp32:esp32',
      protocolLabel: 'esptool SLIP Bootloader (115200 baud)',
      baudRate: 115200,
      logicVoltage: '3.3V',
      // CP2102 (0x10C4), CH340 (0x1A86), Espressif Native USB (0x303A), FTDI (0x0403)
      usbFilters: [
        { usbVendorId: 0x10c4 },
        { usbVendorId: 0x1a86 },
        { usbVendorId: 0x303a },
        { usbVendorId: 0x0403 },
      ],
      syncFrameHex: 'C0 00 08 24 00 00 00 00 00 07 07 12 20 ... C0',
      bootHint: {
        en: 'Use a data-capable USB cable. If auto-reset does not enter flash mode, hold the BOOT button for 1–2 seconds when connecting.',
        ar: 'استخدم كابل USB يدعم نقل البيانات. إذا لم يدخل ESP32 وضع البرمجة تلقائياً، اضغط مع الاستمرار على زر BOOT لمدة ثانية إلى ثانيتين عند الاتصال.',
      },
    };
  }

  return {
    id: 'arduino_uno',
    boardName: 'Arduino Uno R3 (ATmega328P)',
    fqbn: 'arduino:avr:uno',
    protocolLabel: 'Optiboot STK500v1 (115200 baud)',
    baudRate: 115200,
    logicVoltage: '5V',
    // Arduino LLC/SA (0x2341, 0x2A03), CH340 clones (0x1A86), FTDI (0x0403)
    usbFilters: [
      { usbVendorId: 0x2341 },
      { usbVendorId: 0x2a03 },
      { usbVendorId: 0x1a86 },
      { usbVendorId: 0x0403 },
    ],
    syncFrameHex: '30 20 (STK_GET_SYNC + CRC_EOP)',
    bootHint: {
      en: 'Connect Arduino Uno via USB-B cable. Optiboot auto-resets via DTR when WebSerial opens the port.',
      ar: 'وصّل لوحة Arduino Uno عبر كابل USB-B. يقوم محمل الإقلاع Optiboot بإعادة التشغيل تلقائياً عبر خط DTR عند فتح المنفذ.',
    },
  };
}

/**
 * Produces an Arduino IDE-compliant .ino filename (ASCII letters, digits, underscores only).
 */
export function sanitizeSketchFilename(
  projectId: string,
  titleEn: string,
): string {
  const base = (titleEn || projectId || 'gulf_stem_sketch')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 48);

  const safeBase = base.length >= 3 ? base : 'gulf_stem_sketch';
  const startsWithLetter = /^[a-z]/.test(safeBase)
    ? safeBase
    : `sketch_${safeBase}`;
  return `${startsWithLetter}.ino`;
}

/**
 * Wraps C++ Arduino/ESP32 source code with a structured Arab Gulf STEM Lab
 * hardware header comment (board FQBN, logic rail, safe pinout wiring summary).
 */
export function buildDownloadableIno(params: {
  titleEn: string;
  platform: string;
  voltage: string;
  code: string;
  wiringTable?: WiringRow[];
}): string {
  const profile = detectBoardProfile(params.platform, params.voltage);
  const wiringLines =
    params.wiringTable && params.wiringTable.length > 0
      ? params.wiringTable.map(
          (row) =>
            ` *   - ${row.componentPin} -> ${row.boardPin} (${row.railOrSignal})`,
        )
      : [' *   - Refer to the Arab Gulf STEM Lab pinout schematic before powering on.'];

  const header = [
    '/*',
    ` * Arab Gulf STEM Lab | مختبر STEM للخليج العربي`,
    ` * Project : ${params.titleEn}`,
    ` * Board   : ${profile.boardName} (${profile.fqbn})`,
    ` * Voltage : ${params.voltage} (Logic Rail: ${profile.logicVoltage})`,
    ' * Safe Pinout Map:',
    ...wiringLines,
    ' * Safety  : Verify GND continuity and voltage divider rails before USB power.',
    ' */',
    '',
  ].join('\n');

  const trimmedCode = params.code.trim();
  return `${header}${trimmedCode}\n`;
}

/**
 * Validates and sanitizes incoming /api/mentor request payloads before passing
 * them to the server-side Gemini Engineering Mentor service.
 */
export function validateMentorRequest(raw: unknown): MentorValidationResult {
  if (!raw || typeof raw !== 'object') {
    return { ok: false, error: 'Invalid mentor request payload.' };
  }
  const body = raw as Record<string, unknown>;

  const lang = body.lang === 'ar' ? 'ar' : body.lang === 'en' ? 'en' : null;
  if (!lang) {
    return { ok: false, error: 'Language must be "en" or "ar".' };
  }

  const tierNum = Number(body.tier);
  if (!Number.isInteger(tierNum) || tierNum < 1 || tierNum > 3) {
    return { ok: false, error: 'Hint tier must be 1, 2, or 3.' };
  }

  const code = typeof body.code === 'string' ? body.code.trim() : '';
  const symptom = typeof body.symptom === 'string' ? body.symptom.trim() : '';

  if (code.length === 0 && symptom.length === 0) {
    return {
      ok: false,
      error: 'Please paste buggy Arduino/ESP32 code or describe a wiring symptom.',
    };
  }
  if (code.length > 8000) {
    return { ok: false, error: 'Code snippet exceeds 8000 character limit.' };
  }
  if (symptom.length > 1500) {
    return { ok: false, error: 'Symptom description exceeds 1500 character limit.' };
  }

  const contextTitle =
    typeof body.contextTitle === 'string'
      ? body.contextTitle.trim().slice(0, 160)
      : 'Embedded Hardware Lab';
  const platform =
    typeof body.platform === 'string'
      ? body.platform.trim().slice(0, 100)
      : 'Arduino Uno / ESP32';
  const voltage =
    typeof body.voltage === 'string'
      ? body.voltage.trim().slice(0, 80)
      : '5V / 3.3V';
  const wiringSummary =
    typeof body.wiringSummary === 'string'
      ? body.wiringSummary.trim().slice(0, 1000)
      : '';
  const previousDiagnosis =
    typeof body.previousDiagnosis === 'string'
      ? body.previousDiagnosis.trim().slice(0, 1500)
      : '';
  const previousQuestion =
    typeof body.previousQuestion === 'string'
      ? body.previousQuestion.trim().slice(0, 1500)
      : '';

  if (tierNum >= 2 && previousDiagnosis.length < 5) {
    return {
      ok: false,
      error: 'Request Tier 1 diagnosis before unlocking Tier 2 or Tier 3.',
    };
  }

  return {
    ok: true,
    data: {
      lang,
      tier: tierNum as 1 | 2 | 3,
      contextTitle,
      platform,
      voltage,
      wiringSummary,
      code,
      symptom,
      previousDiagnosis,
      previousQuestion,
    },
  };
}
