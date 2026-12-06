import type {
  CircuitMetrics,
  ModifyChallengeRule,
  ModifyValidationResult,
} from '../types';

export const STARTER_LAMP_CODE = `// Level 1: Smart Light-Adaptive Lamp (Arduino Uno)
const int LDR_PIN = A0;       // Voltage divider midpoint (0-5V)
const int LED_PIN = 9;        // Hardware PWM pin (~D9)
const int DARK_THRESHOLD = 450;

void setup() {
  pinMode(LED_PIN, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int lightRaw = analogRead(LDR_PIN);
  int pwmOut = 0;

  if (lightRaw < DARK_THRESHOLD) {
    pwmOut = map(lightRaw, 0, DARK_THRESHOLD, 255, 0);
    pwmOut = constrain(pwmOut, 0, 255);
  }

  analogWrite(LED_PIN, pwmOut);
  Serial.print("ADC=");
  Serial.print(lightRaw);
  Serial.print(" | PWM=");
  Serial.println(pwmOut);
  delay(200);
}`;

export const MODIFY_STARTER_CODE = `// Challenge: Add Desert Corridor Nightlight Mode
// 1. Raise DARK_THRESHOLD to between 550 and 700
// 2. Keep a minimum safety glow (MIN_PWM between 25 and 60) even in bright light
// 3. Print "MODE=" in Serial Monitor alongside ADC and PWM

const int LDR_PIN = A0;
const int LED_PIN = 9;
const int DARK_THRESHOLD = 450; // TODO: adjust to 550..700
const int MIN_PWM = 0;          // TODO: set safety floor 25..60

void setup() {
  pinMode(LED_PIN, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int lightRaw = analogRead(LDR_PIN);
  int pwmOut = MIN_PWM;

  if (lightRaw < DARK_THRESHOLD) {
    pwmOut = map(lightRaw, 0, DARK_THRESHOLD, 255, MIN_PWM);
    pwmOut = constrain(pwmOut, MIN_PWM, 255);
  }

  analogWrite(LED_PIN, pwmOut);
  Serial.print("ADC=");
  Serial.print(lightRaw);
  Serial.print(" | PWM=");
  Serial.println(pwmOut);
  delay(200);
}`;

export interface SimulationConfig {
  darkThreshold: number;
  minPwm: number;
  maxPwm: number;
}

export const DEFAULT_SIM_CONFIG: SimulationConfig = {
  darkThreshold: 450,
  minPwm: 0,
  maxPwm: 255,
};

/**
 * Pure electronics model for the Arduino Uno + LDR (10k pull-down) + PWM LED (220 Ohm).
 * lightPercent: 0 (pitch dark, ~2 lux) to 100 (bright Gulf noon sunlight indoors, ~1000 lux).
 */
export function simulateLightLampCircuit(
  lightPercent: number,
  config: SimulationConfig = DEFAULT_SIM_CONFIG,
): CircuitMetrics {
  const clampedPercent = Math.max(0, Math.min(100, lightPercent));
  const luxEstimate = Math.round(2 + Math.pow(clampedPercent / 100, 1.8) * 998);

  // Realistic CdS LDR resistance curve: ~100 kOhm in darkness down to ~600 Ohm in bright light
  const ldrResistanceOhm = Math.round(
    600 + 99400 * Math.pow(1 - clampedPercent / 100, 2.4),
  );
  const fixedResistorOhm = 10000;
  const vcc = 5.0;

  // Voltage divider with LDR tied to 5V and 10kOhm tied to GND:
  // Higher light -> lower R_LDR -> higher V_out -> higher ADC
  const dividerVoltage = Number(
    ((vcc * fixedResistorOhm) / (ldrResistanceOhm + fixedResistorOhm)).toFixed(2),
  );
  const adcValue = Math.max(
    0,
    Math.min(1023, Math.round((dividerVoltage / vcc) * 1023)),
  );

  const threshold = Math.max(100, Math.min(950, config.darkThreshold));
  const minPwm = Math.max(0, Math.min(200, config.minPwm));
  const maxPwm = Math.max(minPwm, Math.min(255, config.maxPwm));

  let pwmValue = minPwm;
  if (adcValue < threshold) {
    const ratio = (threshold - adcValue) / threshold;
    pwmValue = Math.round(minPwm + ratio * (maxPwm - minPwm));
  }
  pwmValue = Math.max(minPwm, Math.min(maxPwm, pwmValue));

  const dutyCyclePercent = Math.round((pwmValue / 255) * 100);

  // Average LED forward current through 220 Ohm resistor (Vf = 2.0V for amber/white indicator)
  const effectiveVoltage = vcc * (pwmValue / 255);
  const peakCurrentMa = (vcc - 2.0) / 220 * 1000; // ~13.6 mA peak
  const ledCurrentMa =
    pwmValue === 0
      ? 0
      : Number((peakCurrentMa * (pwmValue / 255)).toFixed(1));

  let lampState: CircuitMetrics['lampState'] = 'OFF';
  if (pwmValue === 0) {
    lampState = 'OFF';
  } else if (pwmValue <= Math.max(minPwm, 65) && adcValue >= threshold) {
    lampState = 'NIGHTLIGHT';
  } else if (pwmValue < 150) {
    lampState = 'DIM';
  } else {
    lampState = 'BRIGHT';
  }

  const modeTag =
    minPwm > 0 ? ` | MODE=${lampState}` : '';
  const serialLine = `ADC=${adcValue} | V=${dividerVoltage.toFixed(2)}V | PWM=${pwmValue} (${dutyCyclePercent}%)${modeTag}`;

  return {
    lightPercent: clampedPercent,
    luxEstimate,
    ldrResistanceOhm,
    dividerVoltage,
    adcValue,
    pwmValue,
    dutyCyclePercent,
    ledCurrentMa,
    lampState,
    serialLine,
  };
}

/**
 * Safe, deterministic static analyzer & validator for the PRIMM Modify C++ challenge.
 * Never executes arbitrary strings; parses numeric constants and required Arduino API calls.
 */
export function validateModifiedLampCode(code: string): ModifyValidationResult {
  const safeCode = typeof code === 'string' ? code.slice(0, 8000) : '';

  const thresholdMatch = safeCode.match(
    /(?:const\s+int|int|#define)\s+DARK_THRESHOLD\s*=?\s*(\d+)/,
  );
  const minPwmMatch = safeCode.match(
    /(?:const\s+int|int|#define)\s+MIN_PWM\s*=?\s*(\d+)/,
  );

  const parsedThreshold = thresholdMatch ? Number(thresholdMatch[1]) : 450;
  const parsedMinPwm = minPwmMatch ? Number(minPwmMatch[1]) : 0;
  const parsedMaxPwm = 255;

  const thresholdValid = parsedThreshold >= 550 && parsedThreshold <= 700;
  const minPwmValid = parsedMinPwm >= 25 && parsedMinPwm <= 60;
  const usesAnalogWrite = /analogWrite\s*\(\s*LED_PIN\s*,/.test(safeCode);
  const usesMapOrConstrain =
    /map\s*\(/.test(safeCode) && /constrain\s*\(/.test(safeCode);
  const usesSerialMode =
    /Serial\.print(?:ln)?\s*\(\s*"[^"]*MODE\s*=/.test(safeCode) ||
    /Serial\.print(?:ln)?\s*\(\s*"MODE/.test(safeCode);

  const rules: ModifyChallengeRule[] = [
    {
      id: 'threshold',
      label: {
        en: 'Calibrate DARK_THRESHOLD (550–700)',
        ar: 'معايرة حد الظلام DARK_THRESHOLD بين 550 و 700',
      },
      passed: thresholdValid,
      detail: {
        en: thresholdValid
          ? `Detected DARK_THRESHOLD = ${parsedThreshold} (within 550–700).`
          : `Detected DARK_THRESHOLD = ${parsedThreshold}. Set it between 550 and 700.`,
        ar: thresholdValid
          ? `تم قراءة DARK_THRESHOLD = ${parsedThreshold} ضمن النطاق المطلوب.`
          : `القيمة الحالية ${parsedThreshold}. عدّل DARK_THRESHOLD ليكون بين 550 و 700.`,
      },
    },
    {
      id: 'min_pwm',
      label: {
        en: 'Set safety nightlight floor MIN_PWM (25–60)',
        ar: 'تحديد حد الإضاءة الليلية الآمن MIN_PWM بين 25 و 60',
      },
      passed: minPwmValid,
      detail: {
        en: minPwmValid
          ? `Detected MIN_PWM = ${parsedMinPwm} (~${Math.round((parsedMinPwm / 255) * 100)}% standby duty).`
          : `Detected MIN_PWM = ${parsedMinPwm}. Set MIN_PWM between 25 and 60 so corridor never goes pitch black.`,
        ar: minPwmValid
          ? `تم ضبط MIN_PWM = ${parsedMinPwm} (حوالي ${Math.round((parsedMinPwm / 255) * 100)}% إضاءة احتياطية).`
          : `القيمة الحالية ${parsedMinPwm}. اجعل MIN_PWM بين 25 و 60 لضمان إضاءة أمان مستمرة.`,
      },
    },
    {
      id: 'pwm_pipeline',
      label: {
        en: 'Preserve safe map(), constrain(), and analogWrite(LED_PIN, ...)',
        ar: 'الحفاظ على دوال map() و constrain() و analogWrite(LED_PIN, ...)',
      },
      passed: usesAnalogWrite && usesMapOrConstrain,
      detail: {
        en:
          usesAnalogWrite && usesMapOrConstrain
            ? 'PWM scaling and hardware output pin D9 verified.'
            : 'Ensure map(), constrain(), and analogWrite(LED_PIN, pwmOut) remain active.',
        ar:
          usesAnalogWrite && usesMapOrConstrain
            ? 'تم التحقق من تحويل إشارة PWM وإخراجها على المنفذ D9.'
            : 'تأكد من وجود دوال map() و constrain() و analogWrite(LED_PIN, pwmOut).',
      },
    },
    {
      id: 'serial_mode',
      label: {
        en: 'Log "MODE=" diagnostic label in Serial Monitor',
        ar: 'طباعة وسم التشخيص "MODE=" في شاشة الاتصال التسلسلي',
      },
      passed: usesSerialMode,
      detail: {
        en: usesSerialMode
          ? 'Serial telemetry includes MODE= status output.'
          : 'Add Serial.print(" | MODE="); to log lamp operating mode.',
        ar: usesSerialMode
          ? 'تتضمن مخرجات Serial وسم الحالة MODE= بنجاح.'
          : 'أضف Serial.print(" | MODE="); لعرض وضع تشغيل المصباح.',
      },
    },
  ];

  return {
    passed: rules.every((r) => r.passed),
    rules,
    parsedThreshold,
    parsedMinPwm,
    parsedMaxPwm,
    usesNightlightFloor: minPwmValid,
    usesSerialPrint: usesSerialMode,
  };
}

export function calculateRubricTotal(scores: Record<string, number>): {
  total: number;
  max: number;
  percent: number;
} {
  const values = Object.values(scores).filter(
    (v) => Number.isFinite(v) && v >= 1 && v <= 4,
  );
  const total = values.reduce((sum, v) => sum + v, 0);
  const max = Math.max(values.length * 4, 16);
  const percent = max > 0 ? Math.round((total / max) * 100) : 0;
  return { total, max, percent };
}
