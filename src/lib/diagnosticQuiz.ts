import type { BilingualText } from '../types';

export type TrackNumber = 1 | 2 | 3 | 4;
export type LabModuleId =
  | 'lamp'
  | 'rover'
  | 'esp32_mqtt'
  | 'falaj'
  | 'solar'
  | 'hvac'
  | 'wadi';

export interface DiagnosticQuestion {
  id: string;
  trackWeight: TrackNumber;
  prompt: BilingualText;
  codeOrFormula?: string;
  options: Array<{
    id: string;
    label: BilingualText;
  }>;
  correctOptionId: string;
}

export interface DiagnosticPlacementResult {
  valid: boolean;
  score: number;
  total: number;
  recommendedTrack: TrackNumber;
  recommendedLabModule: LabModuleId;
  headline: BilingualText;
  rationale: BilingualText;
}

export const DIAGNOSTIC_QUESTIONS: DiagnosticQuestion[] = [
  {
    id: 'dq-physics',
    trackWeight: 1,
    prompt: {
      en: 'An LED (V_f = 2.0V) is powered by an Arduino Uno 5V pin through a 220Ω resistor. Roughly how much current flows through the LED?',
      ar: 'مصباح LED (جهده الأمامي 2.0V) متصل بمنفذ Arduino Uno ذي 5V عبر مقاومة 220Ω. ما قيمة التيار المار فيه تقريباً؟',
    },
    codeOrFormula: 'I = (V_source − V_f) / R = (5.0V − 2.0V) / 220Ω',
    options: [
      { id: 'a', label: { en: '~13.6 mA (safe for Uno 40 mA pin limit)', ar: 'نحو 13.6 mA (آمن ضمن حد 40 mA للمنفذ)' } },
      { id: 'b', label: { en: '~73 mA (burns the LED instantly)', ar: 'نحو 73 mA (يحرق المصباح فوراً)' } },
      { id: 'c', label: { en: '~2.2 mA (too faint to glow)', ar: 'نحو 2.2 mA (خافت جداً لا يضيء)' } },
    ],
    correctOptionId: 'a',
  },
  {
    id: 'dq-robotics',
    trackWeight: 2,
    prompt: {
      en: 'When controlling an Arduino Uno rover from Python via pyserial or a ROS 2 bridge node, why must the motor loop use millis() instead of delay(1000)?',
      ar: 'عند التحكم بروبوت Arduino Uno من Python عبر pyserial أو عقدة ROS 2، لماذا يجب استخدام millis() بدلاً من delay(1000)؟',
    },
    codeOrFormula: 'ros2 topic pub /cmd_vel geometry_msgs/Twist ...',
    options: [
      { id: 'a', label: { en: 'delay() turns off the 5V regulator permanently.', ar: 'دالة delay() تفصل منظم 5V بشكل دائم.' } },
      { id: 'b', label: { en: 'delay() freezes the CPU so incoming serial/ROS stop commands and HC-SR04 checks are missed.', ar: 'تجمد delay() المعالج فتفوته أوامر الإيقاف التسلسلية وقراءات HC-SR04.' } },
      { id: 'c', label: { en: 'Python cannot open a COM port if delay() is compiled.', ar: 'لا تستطيع Python فتح منفذ COM عند وجود delay().' } },
    ],
    correctOptionId: 'b',
  },
  {
    id: 'dq-power',
    trackWeight: 2,
    prompt: {
      en: 'Your Arduino Uno keeps resetting every time an SG90 servo or a DC pump starts moving. What is the engineering fix?',
      ar: 'تعيد لوحة Arduino Uno التشغيل في كل مرة يبدأ فيها محرك SG90 أو مضخة بالحركة. ما الحل الهندسي الصحيح؟',
    },
    codeOrFormula: 'I_stall(SG90) ≈ 0.7 A  >  safe budget of the Uno 5V pin',
    options: [
      { id: 'a', label: { en: 'Add a longer delay() after servo.write().', ar: 'إضافة delay() أطول بعد servo.write().' } },
      { id: 'b', label: { en: 'Power the actuator from a separate 5–6V supply, share GND, and add a bulk capacitor.', ar: 'تغذية المشغّل من مصدر 5–6V منفصل مع ربط GND مشترك وإضافة مكثف.' } },
      { id: 'c', label: { en: 'Move the servo power wire to the 3V3 pin.', ar: 'نقل سلك تغذية السيرفو إلى منفذ 3V3.' } },
    ],
    correctOptionId: 'b',
  },
  {
    id: 'dq-esp32',
    trackWeight: 3,
    prompt: {
      en: 'You are streaming ESP32 sensor readings to an MIT App Inventor Android dashboard over Wi-Fi. Which analog pin bank stays reliable while Wi-Fi is active?',
      ar: 'تقوم ببث قراءات مجسات ESP32 إلى تطبيق Android عبر MIT App Inventor مع تشغيل Wi-Fi. أي مجموعة منافذ تماثلية تبقى مستقرة؟',
    },
    codeOrFormula: 'analogRead(GPIO34)  // vs analogRead(GPIO4) while WiFi.begin()',
    options: [
      { id: 'a', label: { en: 'ADC2 pins (GPIO4, GPIO25) only', ar: 'منافذ ADC2 (GPIO4, GPIO25) فقط' } },
      { id: 'b', label: { en: 'Any 5V-powered pin without a voltage divider', ar: 'أي منفذ متصل بـ 5V دون مقسم جهد' } },
      { id: 'c', label: { en: 'ADC1 pins (GPIO32–GPIO39) with <= 3.3V input scaling', ar: 'منافذ ADC1 (GPIO32–GPIO39) بجهد ≤ 3.3V' } },
    ],
    correctOptionId: 'c',
  },
  {
    id: 'dq-capstone',
    trackWeight: 4,
    prompt: {
      en: 'For a 3D-printed Gulf outdoor wadi flash-flood node powered by solar + LiFePO4, which combination preserves months of autonomy and accurate sensing?',
      ar: 'لعقدة إنذار سيول مطبوعة ثلاثياً تعمل بالطاقة الشمسية في الخليج، أي توليفة تضمن شهوراً من التشغيل وقياساً دقيقاً؟',
    },
    codeOrFormula: '1kΩ/2kΩ Echo Divider + v(T) = 331.3 + 0.606·T + 10 µA Deep Sleep',
    options: [
      { id: 'a', label: { en: '1kΩ/2kΩ 3.33V Echo divider, temperature-compensated speed of sound, and 10 µA ESP32 Deep Sleep.', ar: 'مقسم جهد 1kΩ/2kΩ (3.33V)، وتعويض سرعة الصوت بالحرارة، ونوم عميق 10 µA.' } },
      { id: 'b', label: { en: 'Direct 5V Echo into ESP32 with always-on Wi-Fi polling every 50 ms.', ar: 'توصيل 5V Echo مباشرةً بـ ESP32 مع تشغيل Wi-Fi باستمرار كل 50 ms.' } },
      { id: 'c', label: { en: 'Unprotected PLA enclosure in 50°C sun without common GND.', ar: 'غلاف PLA غير محمي تحت شمس 50°C بدون GND مشترك.' } },
    ],
    correctOptionId: 'a',
  },
];

/**
 * Evaluates a student's 5-question quick-start diagnostic and recommends
 * the optimal starting track (1–4) and interactive PRIMM lab module.
 */
export function evaluateDiagnosticPlacement(
  answers: Record<string, string>,
): DiagnosticPlacementResult {
  const allAnswered = DIAGNOSTIC_QUESTIONS.every((q) => Boolean(answers[q.id]));
  if (!allAnswered) {
    return {
      valid: false,
      score: 0,
      total: DIAGNOSTIC_QUESTIONS.length,
      recommendedTrack: 1,
      recommendedLabModule: 'lamp',
      headline: {
        en: 'Complete all 5 questions to calculate your track placement',
        ar: 'أجب عن الأسئلة الخمسة لحساب مسارك التعليمي الأنسب',
      },
      rationale: {
        en: 'Select one engineering answer per question to unlock your personalized track recommendation.',
        ar: 'اختر إجابة هندسية واحدة لكل سؤال لتحديد نقطة البداية المناسبة لمستواك.',
      },
    };
  }

  let score = 0;
  for (const q of DIAGNOSTIC_QUESTIONS) {
    if (answers[q.id] === q.correctOptionId) {
      score += 1;
    }
  }

  if (score <= 1) {
    return {
      valid: true,
      score,
      total: DIAGNOSTIC_QUESTIONS.length,
      recommendedTrack: 1,
      recommendedLabModule: 'lamp',
      headline: {
        en: 'Recommended Start: Track 1 — Physics of Circuits & Arduino C++',
        ar: 'البداية الموصى بها: المسار 1 — فيزياء الدوائر الكهربائية و Arduino C++',
      },
      rationale: {
        en: 'Build rock-solid mastery in Ohm’s law, LDR voltage dividers, hardware PWM, and non-blocking millis() in our guided PRIMM Lab before moving to robotics.',
        ar: 'ابنِ أساساً متيناً في قانون أوم ومقسمات الجهد وتعتيم PWM ودالة millis() في مختبر PRIMM قبل الانتقال إلى الروبوتات.',
      },
    };
  }

  if (score === 2) {
    return {
      valid: true,
      score,
      total: DIAGNOSTIC_QUESTIONS.length,
      recommendedTrack: 2,
      recommendedLabModule: 'rover',
      headline: {
        en: 'Recommended Start: Track 2 — Robotics, Actuators & Python/ROS Control',
        ar: 'البداية الموصى بها: المسار 2 — الروبوتات والمشغلات والتحكم بـ Python و ROS',
      },
      rationale: {
        en: 'You already know circuit basics. Advance to L298N differential H-bridges, servo kinematics, ultrasonic navigation, and Python-Arduino / ROS 2 serial telemetry.',
        ar: 'لديك أساس جيد في الدوائر؛ انتقل الآن إلى محركات L298N وكينماتيكا السيرفو والتكامل التسلسلي بين Python و Arduino ومفاهيم ROS.',
      },
    };
  }

  if (score === 3) {
    return {
      valid: true,
      score,
      total: DIAGNOSTIC_QUESTIONS.length,
      recommendedTrack: 3,
      recommendedLabModule: 'esp32_mqtt',
      headline: {
        en: 'Recommended Start: Track 3 — 3.3V ESP32, IoT & Android App Inventor',
        ar: 'البداية الموصى بها: المسار 3 — متحكم ESP32 3.3V وإنترنت الأشياء و MIT App Inventor',
      },
      rationale: {
        en: 'Master 3.3V safety rules, ADC1 vs ADC2 Wi-Fi constraints, MQTT/JSON streaming, and MIT App Inventor mobile dashboards for Gulf telemetry systems.',
        ar: 'أتقن قواعد الحماية بجهد 3.3V وتعارض ADC2 مع Wi-Fi وبث MQTT/JSON وبناء تطبيقات التحكم عبر MIT App Inventor.',
      },
    };
  }

  return {
    valid: true,
    score,
    total: DIAGNOSTIC_QUESTIONS.length,
    recommendedTrack: 4,
    recommendedLabModule: 'wadi',
    headline: {
      en: 'Recommended Start: Track 4 — Gulf Applied Capstones, 3D Printing & Edge AI',
      ar: 'البداية الموصى بها: المسار 4 — مشاريع التخرج الخليجية والطباعة ثلاثية الأبعاد والذكاء الطرفي',
    },
    rationale: {
      en: 'Strong mastery! Jump directly into Grade 12 Gulf Applied Capstones featuring 3D-printed enclosures, OpenCV/TinyML concepts, 10 µA Deep Sleep, and field-grade engineering rubrics.',
      ar: 'إتقان متقدم! انطلق مباشرة إلى مشاريع التخرج الخليجية مع الطباعة ثلاثية الأبعاد ومفاهيم OpenCV/TinyML والنوم العميق 10 µA.',
    },
  };
}
