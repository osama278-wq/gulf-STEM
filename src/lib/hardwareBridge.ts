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

export interface IntelHexParseResult {
  ok: boolean;
  bytes: Uint8Array;
  pageCount: number;
  error?: string;
}

/**
 * Pure Intel HEX (.hex) parser for STK500v1 Arduino Uno browser flashing.
 * Validates record format and 8-bit two's-complement checksum on every data line.
 */
export function parseIntelHex(hexText: string, pageSize = 128): IntelHexParseResult {
  const lines = hexText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length === 0) {
    return { ok: false, bytes: new Uint8Array(), pageCount: 0, error: 'Empty Intel HEX file.' };
  }

  let maxAddress = 0;
  const segments: Array<{ addr: number; data: number[] }> = [];

  for (const line of lines) {
    if (!line.startsWith(':') || line.length < 11) {
      return { ok: false, bytes: new Uint8Array(), pageCount: 0, error: 'Invalid Intel HEX record prefix.' };
    }
    const byteCount = parseInt(line.slice(1, 3), 16);
    const addr = parseInt(line.slice(3, 7), 16);
    const recType = parseInt(line.slice(7, 9), 16);
    if (Number.isNaN(byteCount) || Number.isNaN(addr) || Number.isNaN(recType)) {
      return { ok: false, bytes: new Uint8Array(), pageCount: 0, error: 'Malformed Intel HEX header.' };
    }
    const expectedLen = 1 + 2 + 4 + 2 + byteCount * 2 + 2;
    if (line.length !== expectedLen) {
      return { ok: false, bytes: new Uint8Array(), pageCount: 0, error: 'Intel HEX line length mismatch.' };
    }
    let sum = byteCount + ((addr >> 8) & 0xff) + (addr & 0xff) + recType;
    const data: number[] = [];
    for (let i = 0; i < byteCount; i++) {
      const b = parseInt(line.slice(9 + i * 2, 11 + i * 2), 16);
      if (Number.isNaN(b)) {
        return { ok: false, bytes: new Uint8Array(), pageCount: 0, error: 'Invalid hex byte in payload.' };
      }
      data.push(b);
      sum += b;
    }
    const checksum = parseInt(line.slice(9 + byteCount * 2, 11 + byteCount * 2), 16);
    if (((sum + checksum) & 0xff) !== 0) {
      return { ok: false, bytes: new Uint8Array(), pageCount: 0, error: 'Intel HEX checksum mismatch.' };
    }
    if (recType === 0x00) {
      segments.push({ addr, data });
      maxAddress = Math.max(maxAddress, addr + data.length);
    } else if (recType === 0x01) {
      break;
    }
  }

  if (maxAddress === 0) {
    return { ok: false, bytes: new Uint8Array(), pageCount: 0, error: 'No flashable data records found.' };
  }
  const paddedLength = Math.ceil(maxAddress / pageSize) * pageSize;
  const image = new Uint8Array(paddedLength).fill(0xff);
  for (const seg of segments) {
    for (let i = 0; i < seg.data.length; i++) {
      image[seg.addr + i] = seg.data[i];
    }
  }
  return { ok: true, bytes: image, pageCount: paddedLength / pageSize };
}

/** Builds an Optiboot STK500v1 LOAD_ADDRESS (word address) command frame. */
export function buildStk500LoadAddressFrame(byteAddress: number): Uint8Array {
  const wordAddr = (byteAddress >> 1) & 0xffff;
  return new Uint8Array([0x55, wordAddr & 0xff, (wordAddr >> 8) & 0xff, 0x20]);
}

/** Builds an Optiboot STK500v1 PROG_PAGE command frame for one flash page. */
export function buildStk500ProgPageFrame(pageBytes: Uint8Array): Uint8Array {
  const len = pageBytes.length;
  const frame = new Uint8Array(5 + len);
  frame[0] = 0x64; // STK_PROG_PAGE
  frame[1] = (len >> 8) & 0xff;
  frame[2] = len & 0xff;
  frame[3] = 0x46; // 'F' Flash memory
  frame.set(pageBytes, 4);
  frame[4 + len] = 0x20; // Sync_CRC_EOP
  return frame;
}

/** Pre-flight electrical safety checks shown before browser firmware flashing. */
export function getFlashPreflightChecks(profileId: BoardProfileId): Array<{
  id: string;
  en: string;
  ar: string;
}> {
  if (profileId === 'esp32') {
    return [
      {
        id: 'esp_3v3',
        en: 'Confirm no 5V sensor wire (e.g. HC-SR04 ECHO) is connected directly to 3.3V ESP32 GPIO.',
        ar: 'تأكد من عدم توصيل أي سلك 5V مباشرةً بمنافذ ESP32 ذات 3.3V بدون مقسم 1kΩ/2kΩ.',
      },
      {
        id: 'esp_strapping',
        en: 'Disconnect external loads from strapping pins (GPIO0, GPIO2, GPIO12, GPIO15) during flash.',
        ar: 'افصل أي أحمال خارجية عن منافذ الإقلاع (GPIO0, GPIO2, GPIO12, GPIO15) أثناء الرفع.',
      },
      {
        id: 'esp_power',
        en: 'Isolate motors, pumps, and relays from the ESP32 USB power rail.',
        ar: 'اعزل المحركات والمضخات والمرحّلات عن خط تغذية USB للوحة ESP32.',
      },
    ];
  }
  return [
    {
      id: 'uno_uart',
      en: 'Unplug jumper wires from D0 (RX) and D1 (TX) so Optiboot STK500v1 can sync.',
      ar: 'افصل الأسلاك عن D0 (RX) و D1 (TX) حتى يتمكن Optiboot STK500v1 من المزامنة.',
    },
    {
      id: 'uno_iso',
      en: 'Keep L298N motors / servos powered from an isolated battery pack with Common GND.',
      ar: 'أبقِ محركات L298N والسيرفو على بطارية معزولة مع ربط GND مشترك.',
    },
    {
      id: 'uno_resistor',
      en: 'Verify 220Ω series resistors on LEDs before energizing USB 5V.',
      ar: 'تحقق من وجود مقاومات 220Ω مع مصابيح LED قبل توصيل تغذية USB 5V.',
    },
  ];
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
