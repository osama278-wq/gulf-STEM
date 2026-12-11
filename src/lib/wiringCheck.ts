/**
 * Pre-Run Interactive Breadboard Wiring Check Engine.
 * Enforces the 5 Golden Electrical Safety Rules before virtual power-on:
 * 5V_TTL, 3V3_ONLY, ADC1_WIFI, ISOLATED_POWER, LAB_SAFETY.
 */
import type { BilingualText, EncyclopediaRuleTag } from '../types';

export type WiringLabId = 'lamp' | 'rover' | 'esp32_mqtt';

export interface WiringChoiceOption {
  id: string;
  label: BilingualText;
  isSafe: boolean;
  ruleTag?: EncyclopediaRuleTag;
  feedback: BilingualText;
}

export interface WiringSlot {
  id: string;
  componentLabel: BilingualText;
  options: WiringChoiceOption[];
}

export interface WiringCheckDefinition {
  moduleId: WiringLabId;
  title: BilingualText;
  slots: WiringSlot[];
}

export interface WiringEvaluationResult {
  allSelected: boolean;
  passed: boolean;
  violations: Array<{
    slotId: string;
    ruleTag: EncyclopediaRuleTag;
    feedback: BilingualText;
  }>;
  passedCount: number;
  totalSlots: number;
}

export const WIRING_CHALLENGES: Record<WiringLabId, WiringCheckDefinition> = {
  lamp: {
    moduleId: 'lamp',
    title: {
      en: 'Pre-Run Wiring Check · Arduino Uno 5V Adaptive Lamp',
      ar: 'فحص التوصيل قبل التشغيل · مصباح Arduino Uno بجهد 5V',
    },
    slots: [
      {
        id: 'led_resistor',
        componentLabel: { en: 'LED Series Resistor on ~D9', ar: 'مقاومة حماية LED على المنفذ ~D9' },
        options: [
          {
            id: '220ohm',
            label: { en: '220Ω series resistor (~13.6 mA safe)', ar: 'مقاومة 220Ω على التوالي (~13.6 mA آمن)' },
            isSafe: true,
            feedback: { en: 'Safe! 220Ω protects both the LED and ATmega328P pin.', ar: 'توصيل آمن! مقاومة 220Ω تحمي المصباح ومنفذ المعالج.' },
          },
          {
            id: 'direct_wire',
            label: { en: 'Direct jumper wire (0Ω, no resistor)', ar: 'سلك مباشر بدون مقاومة (0Ω)' },
            isSafe: false,
            ruleTag: '5V_TTL',
            feedback: {
              en: 'OVER-CURRENT HAZARD: Wiring an LED directly to 5V exceeds the 40 mA ATmega328P pin limit and burns out the LED.',
              ar: 'خطر تيار زائد: توصيل LED مباشرة بـ 5V يتجاوز حد 40 mA لمنفذ ATmega328P ويحرق المصباح.',
            },
          },
        ],
      },
      {
        id: 'ldr_divider',
        componentLabel: { en: 'LDR Pull-Down Leg to GND', ar: 'مقاومة السحب السفلية لمقسم LDR إلى GND' },
        options: [
          {
            id: '10k_gnd',
            label: { en: '10kΩ resistor to GND (midpoint to A0)', ar: 'مقاومة 10kΩ إلى GND (المنتصف إلى A0)' },
            isSafe: true,
            feedback: { en: 'Correct voltage divider ratio for 0–5V ADC range.', ar: 'نسبة مقسم جهد صحيحة لمدى قراءة 0–5V.' },
          },
          {
            id: 'floating_a0',
            label: { en: 'Leave A0 floating without pull-down', ar: 'ترك المنفذ A0 عائماً دون مقاومة سحب' },
            isSafe: false,
            ruleTag: 'LAB_SAFETY',
            feedback: {
              en: 'FLOATING INPUT: Without a 10kΩ resistor to GND, A0 picks up random EMI noise and never tracks ambient light.',
              ar: 'مدخل عائم: دون مقاومة 10kΩ نحو GND سيلتقط A0 ضوضاء عشوائية ولا يقيس الإضاءة.',
            },
          },
        ],
      },
      {
        id: 'pwm_pin',
        componentLabel: { en: 'LED Signal Pin Selection', ar: 'اختيار منفذ إشارة PWM للمصباح' },
        options: [
          {
            id: 'pin_d9',
            label: { en: '~D9 (Hardware PWM capable)', ar: 'المنفذ ~D9 (يدعم PWM عتادي)' },
            isSafe: true,
            feedback: { en: 'Hardware Timer1 PWM enables smooth 0–255 dimming.', ar: 'منفذ PWM عتادي يتيح تعتيم 0–255 بسلاسة.' },
          },
          {
            id: 'pin_d8',
            label: { en: 'D8 (Digital only, no ~ PWM)', ar: 'المنفذ D8 (رقمي فقط دون PWM)' },
            isSafe: false,
            ruleTag: '5V_TTL',
            feedback: {
              en: 'NO HARDWARE PWM: Pin D8 cannot dim via analogWrite(); use a tilde (~) pin such as ~D9.',
              ar: 'لا يدعم PWM: المنفذ D8 لا يعتّم الإضاءة؛ استخدم منفذاً يحمل علامة (~) مثل ~D9.',
            },
          },
        ],
      },
    ],
  },
  rover: {
    moduleId: 'rover',
    title: {
      en: 'Pre-Run Wiring Check · L298N Rover Power Isolation',
      ar: 'فحص التوصيل قبل التشغيل · عزل طاقة روبوت L298N',
    },
    slots: [
      {
        id: 'motor_rail',
        componentLabel: { en: 'L298N Motor Supply (12V Terminal)', ar: 'تغذية محركات L298N (طرف 12V)' },
        options: [
          {
            id: 'lipo_7v4',
            label: { en: 'Isolated 7.4V 2S LiPo battery pack', ar: 'بطارية 7.4V 2S LiPo معزولة' },
            isSafe: true,
            feedback: { en: 'Safe isolated motor rail with headroom for ~2.0V L298N drop.', ar: 'تغذية معزولة آمنة تكفي هبوط جهد L298N البالغ ~2.0V.' },
          },
          {
            id: 'uno_5v',
            label: { en: 'Arduino Uno 5V pin', ar: 'منفذ 5V في لوحة Arduino Uno' },
            isSafe: false,
            ruleTag: 'ISOLATED_POWER',
            feedback: {
              en: 'ISOLATED POWER VIOLATION: Stall current from DC motors will brown out and reset Arduino Uno.',
              ar: 'مخالفة عزل الطاقة: تيار بدء المحركات يسبب هبوط جهد وإعادة تشغيل فورية للوحة Uno.',
            },
          },
        ],
      },
      {
        id: 'common_gnd',
        componentLabel: { en: 'Reference Ground Link', ar: 'وصلة الأرضي المشترك (Common GND)' },
        options: [
          {
            id: 'shared_gnd',
            label: { en: 'Tie Arduino GND to L298N GND', ar: 'ربط GND في Arduino مع GND في L298N' },
            isSafe: true,
            feedback: { en: 'Common reference allows clean 5V IN1–IN4 logic switching.', ar: 'المرجع المشترك يضمن قراءة إشارات IN1–IN4 بدقة.' },
          },
          {
            id: 'no_gnd',
            label: { en: 'Keep grounds completely separate', ar: 'إبقاء الأرضي منفصلاً تماماً' },
            isSafe: false,
            ruleTag: 'ISOLATED_POWER',
            feedback: {
              en: 'MISSING COMMON GND: Without a shared ground return, L298N logic inputs float unpredictably.',
              ar: 'أرضي مشترك مفقود: دون ربط GND تبقى مداخل L298N عائمة وتتصرف بعشوائية.',
            },
          },
        ],
      },
    ],
  },
  esp32_mqtt: {
    moduleId: 'esp32_mqtt',
    title: {
      en: 'Pre-Run Wiring Check · ESP32 3.3V & ADC1 Safety',
      ar: 'فحص التوصيل قبل التشغيل · حماية 3.3V ومنفذ ADC1 لـ ESP32',
    },
    slots: [
      {
        id: 'rx_divider',
        componentLabel: { en: '5V Sensor / UART TX → ESP32 RX', ar: 'إشارة 5V القادمة إلى منفذ استقبال ESP32' },
        options: [
          {
            id: 'div_1k_2k',
            label: { en: '1kΩ series + 2kΩ to GND (3.33V safe)', ar: 'مقسم 1kΩ توالي + 2kΩ إلى GND ‏(3.33V آمن)' },
            isSafe: true,
            feedback: { en: 'Clamps 5.0V safely to 3.33V within ESP32 spec.', ar: 'يخفض جهد 5.0V بأمان إلى 3.33V ضمن حدود ESP32.' },
          },
          {
            id: 'direct_5v',
            label: { en: 'Direct 5V wire into ESP32 GPIO', ar: 'سلك 5V مباشر إلى منفذ ESP32' },
            isSafe: false,
            ruleTag: '3V3_ONLY',
            feedback: {
              en: '3.3V ONLY VIOLATION: Direct 5V permanently damages ESP32 silicon!',
              ar: 'مخالفة حد 3.3V: توصيل 5V مباشرة يحرق شريحة ESP32 بشكل دائم!',
            },
          },
        ],
      },
      {
        id: 'adc_bank',
        componentLabel: { en: 'Analog Sensor Pin (Wi-Fi Active)', ar: 'منفذ المجس التماثلي مع تشغيل Wi-Fi' },
        options: [
          {
            id: 'gpio34',
            label: { en: 'GPIO34 (ADC1_CH6 · Wi-Fi Safe)', ar: 'GPIO34 (مجموعة ADC1 · آمن مع Wi-Fi)' },
            isSafe: true,
            feedback: { en: 'ADC1 works continuously alongside Wi-Fi MQTT telemetry.', ar: 'مجموعة ADC1 تعمل باستقرار كامل أثناء بث Wi-Fi.' },
          },
          {
            id: 'gpio4',
            label: { en: 'GPIO4 (ADC2_CH0 · Shared with Wi-Fi)', ar: 'GPIO4 (مجموعة ADC2 · متعارض مع Wi-Fi)' },
            isSafe: false,
            ruleTag: 'ADC1_WIFI',
            feedback: {
              en: 'ADC2 WI-FI CONFLICT: analogRead() fails on GPIO4 as soon as WiFi.begin() activates.',
              ar: 'تعارض ADC2 مع Wi-Fi: تفشل القراءة على GPIO4 فور تفعيل WiFi.begin().',
            },
          },
        ],
      },
    ],
  },
};

export function evaluateWiringSelections(
  moduleId: WiringLabId,
  selections: Record<string, string>,
): WiringEvaluationResult {
  const challenge = WIRING_CHALLENGES[moduleId];
  const violations: WiringEvaluationResult['violations'] = [];
  let passedCount = 0;
  let selectedCount = 0;

  for (const slot of challenge.slots) {
    const chosenId = selections[slot.id];
    const opt = slot.options.find((o) => o.id === chosenId);
    if (!opt) continue;
    selectedCount += 1;
    if (opt.isSafe) {
      passedCount += 1;
    } else {
      violations.push({
        slotId: slot.id,
        ruleTag: opt.ruleTag ?? 'LAB_SAFETY',
        feedback: opt.feedback,
      });
    }
  }

  const allSelected = selectedCount === challenge.slots.length;
  return {
    allSelected,
    passed: allSelected && violations.length === 0,
    violations,
    passedCount,
    totalSlots: challenge.slots.length,
  };
}
