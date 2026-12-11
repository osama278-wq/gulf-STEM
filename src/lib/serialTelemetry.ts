/**
 * Live WebSerial Telemetry Parser & "Verified on Real Silicon" Evaluator.
 * Parses incoming structured serial lines (KEY=VAL | MODE=... or JSON lines)
 * and checks physical sensor threshold crossings for real hardware verification.
 */
import type { BilingualText } from '../types';

export interface ParsedSerialFrame {
  raw: string;
  format: 'json' | 'kv' | 'unstructured';
  mode?: string;
  adc?: number;
  pwm?: number;
  distCm?: number;
  tempC?: number;
  soilPct?: number;
  voltageV?: number;
  gpio?: string;
}

export interface SiliconVerificationTracker {
  moduleId: string;
  sampleCount: number;
  sawLowThreshold: boolean;
  sawHighThreshold: boolean;
  sawStructuredMode: boolean;
  verified: boolean;
  latestFrame: ParsedSerialFrame | null;
  progressHint: BilingualText;
}

function toNum(v: unknown): number | undefined {
  if (typeof v === 'number' && Number.isFinite(v)) return v;
  if (typeof v === 'string') {
    const cleaned = v.replace(/[^0-9.-]/g, '');
    if (!cleaned) return undefined;
    const n = Number(cleaned);
    return Number.isFinite(n) ? n : undefined;
  }
  return undefined;
}

/**
 * Parses a single Serial Monitor line in either JSON format or pipe/space KEY=VAL format.
 * Examples:
 *   ADC=120 | V=0.59V | PWM=210 (82%) | MODE=ADAPTIVE
 *   {"gpio":"GPIO34","adc":2048,"MODE":"MQTT_PUBLISHED"}
 *   DIST=18cm | PWM=0 | MODE=TURN_LEFT
 */
export function parseSerialTelemetryLine(line: string): ParsedSerialFrame {
  const raw = line.trim();
  if (!raw) return { raw, format: 'unstructured' };

  if (raw.startsWith('{') && raw.endsWith('}')) {
    try {
      const obj = JSON.parse(raw) as Record<string, unknown>;
      const modeVal = obj.MODE ?? obj.mode ?? obj.status ?? obj.state;
      return {
        raw,
        format: 'json',
        mode: typeof modeVal === 'string' ? modeVal.toUpperCase() : undefined,
        adc: toNum(obj.adc ?? obj.adc_raw ?? obj.ADC),
        pwm: toNum(obj.pwm ?? obj.PWM),
        distCm: toNum(obj.dist_cm ?? obj.dist ?? obj.DIST),
        tempC: toNum(obj.temp_c ?? obj.temp ?? obj.TEMP),
        soilPct: toNum(obj.soil_pct ?? obj.moisture ?? obj.SOIL),
        voltageV: toNum(obj.rx_v ?? obj.v ?? obj.voltage),
        gpio: typeof obj.gpio === 'string' ? obj.gpio : undefined,
      };
    } catch {
      // fall through to key=value parser
    }
  }

  const kvRegex = /([A-Za-z_][A-Za-z0-9_]*)\s*=\s*([^\s|,;]+)/g;
  const pairs: Record<string, string> = {};
  let match: RegExpExecArray | null;
  while ((match = kvRegex.exec(raw)) !== null) {
    pairs[match[1].toUpperCase()] = match[2];
  }

  if (Object.keys(pairs).length === 0) {
    return { raw, format: 'unstructured' };
  }

  return {
    raw,
    format: 'kv',
    mode: pairs.MODE ? pairs.MODE.toUpperCase() : undefined,
    adc: toNum(pairs.ADC ?? pairs.LDR),
    pwm: toNum(pairs.PWM),
    distCm: toNum(pairs.DIST ?? pairs.DIST_CM),
    tempC: toNum(pairs.TEMP ?? pairs.TEMP_C),
    soilPct: toNum(pairs.SOIL ?? pairs.MOISTURE),
    voltageV: toNum(pairs.V ?? pairs.V_A0 ?? pairs.V_MOT),
    gpio: pairs.GPIO,
  };
}

export function createVerificationTracker(moduleId: string): SiliconVerificationTracker {
  return {
    moduleId,
    sampleCount: 0,
    sawLowThreshold: false,
    sawHighThreshold: false,
    sawStructuredMode: false,
    verified: false,
    latestFrame: null,
    progressHint: getHintForModule(moduleId, false, false, false),
  };
}

function getHintForModule(
  moduleId: string,
  low: boolean,
  high: boolean,
  verified: boolean,
): BilingualText {
  if (verified) {
    return {
      en: 'Verified on Real Silicon! Physical sensor threshold crossing confirmed (+100 Bonus XP).',
      ar: 'موثّق على العتاد الحقيقي! تم تأكيد عبور عتبات المستشعر الفعلي (+100 XP إضافية).',
    };
  }
  if (moduleId === 'lamp') {
    if (!low) {
      return {
        en: 'Cover your physical LDR (ADC < 450) to trigger low-light dimming telemetry.',
        ar: 'غطِّ مجس LDR الفعلي بيدك (ADC < 450) لتسجيل قراءة الظلام والتعتيم.',
      };
    }
    if (!high) {
      return {
        en: 'Now uncover the LDR in room light (ADC >= 450) to complete real-silicon verification.',
        ar: 'ارفع يدك عن مجس LDR في ضوء الغرفة (ADC >= 450) لإكمال التوثيق على العتاد الحقيقي.',
      };
    }
  }
  if (moduleId === 'rover') {
    if (!low) {
      return {
        en: 'Place your hand closer than 25 cm in front of HC-SR04 (DIST < 25) to verify emergency brake.',
        ar: 'قرّب يدك لأقل من 25 cm أمام مجس HC-SR04 للتحقق من الفرملة الطارئة.',
      };
    }
    return {
      en: 'Move your hand away (DIST >= 25) to verify cruise mode.',
      ar: 'أبعد يدك عن المجس (DIST >= 25) لتأكيد وضع القيادة الحرة.',
    };
  }
  if (moduleId === 'esp32_mqtt' || moduleId === 'falaj') {
    return {
      en: 'Stream structured JSON or KEY=VAL telemetry from your ESP32 ADC1 pin (GPIO32–39) to verify.',
      ar: 'بث قراءات JSON أو KEY=VAL من منفذ ADC1 ‏(GPIO32–39) على لوحة ESP32 للتوثيق.',
    };
  }
  return {
    en: 'Stream live structured serial readings (MODE= or JSON) that cross the lab physical threshold.',
    ar: 'بث قراءات تسلسلية مهيكلة (MODE= أو JSON) تتجاوز العتبة الفيزيائية للتجربة.',
  };
}

export function ingestTelemetryLine(
  prev: SiliconVerificationTracker,
  line: string,
): SiliconVerificationTracker {
  const frame = parseSerialTelemetryLine(line);
  if (frame.format === 'unstructured') return prev;

  let sawLow = prev.sawLowThreshold;
  let sawHigh = prev.sawHighThreshold;
  const sawMode = prev.sawStructuredMode || Boolean(frame.mode);
  const sampleCount = prev.sampleCount + 1;

  if (prev.moduleId === 'lamp') {
    if ((frame.adc !== undefined && frame.adc < 450) || (frame.pwm !== undefined && frame.pwm >= 120)) {
      sawLow = true;
    }
    if (
      (frame.adc !== undefined && frame.adc >= 450) ||
      frame.mode === 'NIGHTLIGHT' ||
      frame.mode === 'OFF'
    ) {
      sawHigh = true;
    }
  } else if (prev.moduleId === 'rover') {
    if (frame.distCm !== undefined && frame.distCm < 25) sawLow = true;
    if (frame.distCm !== undefined && frame.distCm >= 25) sawHigh = true;
  } else if (prev.moduleId === 'esp32_mqtt' || prev.moduleId === 'falaj') {
    const validAdc1 =
      frame.gpio === undefined || /^GPIO3[2-9]$/i.test(frame.gpio);
    if (validAdc1 && (frame.adc !== undefined || frame.soilPct !== undefined)) {
      sawLow = true;
    }
    if (
      frame.mode === 'MQTT_PUBLISHED' ||
      frame.mode === 'IRRIGATING' ||
      (frame.format === 'json' && validAdc1 && sampleCount >= 2)
    ) {
      sawHigh = true;
    }
  } else {
    // Generic / HVAC / Wadi / Solar physical crossing
    if (
      (frame.tempC !== undefined && frame.tempC >= 28) ||
      (frame.distCm !== undefined && frame.distCm < 40) ||
      (frame.adc !== undefined && frame.adc > 0)
    ) {
      sawLow = true;
    }
    if (sawMode || sampleCount >= 2) {
      sawHigh = true;
    }
  }

  const verified = prev.verified || (sawLow && sawHigh);
  return {
    moduleId: prev.moduleId,
    sampleCount,
    sawLowThreshold: sawLow,
    sawHighThreshold: sawHigh,
    sawStructuredMode: sawMode,
    verified,
    latestFrame: frame,
    progressHint: getHintForModule(prev.moduleId, sawLow, sawHigh, verified),
  };
}
