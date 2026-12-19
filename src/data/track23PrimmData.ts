import type {
  BilingualText,
  CodeHotspot,
  ModifyChallengeRule,
  PredictQuestion,
  RubricCriterion,
} from '../types';
import { validateEsp32SecretsCode } from '../lib/esp32MqttSim';

export interface TrackModifyValidation {
  passed: boolean;
  rules: ModifyChallengeRule[];
}

/* ==================== LEVEL 2: ROVER & L298N PRIMM DATA ==================== */

export const ROVER_PREDICT_QUESTIONS: PredictQuestion[] = [
  {
    id: 'r1',
    prompt: {
      en: '1. Your rover uses a 7.4V 2S LiPo battery feeding an L298N H-bridge (~2.0V internal Darlington voltage drop). Roughly what maximum voltage reaches the DC gearmotors at 100% PWM?',
      ar: '1. يعتمد الروبوت على بطارية LiPo 2S بجهد 7.4V تغذي مشغل L298N (هبوط جهد داخلي ~2.0V). كم يبلغ الجهد الأقصى الواصل للمحركات تقريباً عند PWM = 100%؟',
    },
    codeHint: 'V_motor_max = V_battery − V_drop(L298N) = 7.4V − 2.0V',
    options: [
      { id: 'a', label: { en: '~5.4V — strong enough to drive 6V DC motors cleanly', ar: 'حوالي 5.4V — كافٍ لتشغيل محركات 6V بقوة وثبات' } },
      { id: 'b', label: { en: '7.4V — H-bridges have zero voltage drop', ar: '7.4V — مشغلات H-bridge لا تفقد أي جهد داخلياً' } },
      { id: 'c', label: { en: '14.8V — the L298N doubles battery voltage', ar: '14.8V — مشغل L298N يضاعف جهد البطارية' } },
    ],
    correctOptionId: 'a',
    explanation: {
      en: 'Bipolar Darlington transistors inside the L298N drop ~1.8V–2.0V under load. Starting from a 7.4V 2S pack leaves ~5.4V for the motors, whereas a 5V supply would fall to ~3.0V and stall.',
      ar: 'تفقد ترانزستورات Darlington داخل L298N قرابة 1.8V–2.0V تحت الحمل. لذا توفر بطارية 7.4V نحو 5.4V للمحركات، بينما يهبط مصدر 5V إلى 3.0V فتتوقف المحركات.',
    },
  },
  {
    id: 'r2',
    prompt: {
      en: '2. Why must L298N motors be powered from an isolated 7.4V battery pack with a Common GND wire to Arduino Uno, instead of from the Uno 5V pin?',
      ar: '2. لماذا يجب تغذية محركات L298N من بطارية خارجية 7.4V مع سلك أرضي مشترك GND مع Arduino Uno، بدلاً من منفذ 5V باللوحة؟',
    },
    codeHint: 'I_stall(2× DC motors) ≈ 1.4–2.0 A  vs  Uno 5V USB/Reg limit ≈ 500 mA',
    options: [
      { id: 'a', label: { en: 'Arduino 5V pin cannot output DC current', ar: 'منفذ 5V في Arduino لا يخرج تياراً مستمراً' } },
      { id: 'b', label: { en: 'Motor stall currents cause Uno 5V brownout resets, while Common GND provides the 0V reference for IN1–IN4 signals', ar: 'تيار إقلاع المحركات يسبب هبوط جهد وإعادة تشغيل للوحة، بينما يضمن GND المشترك مرجع 0V لإشارات IN1–IN4' } },
      { id: 'c', label: { en: 'Common GND is optional as long as ENA/ENB jumpers are installed', ar: 'الأرضي المشترك اختياري طالما وصلات ENA/ENB موجودة' } },
    ],
    correctOptionId: 'b',
    explanation: {
      en: 'Two DC gearmotors draw 1.4A+ at startup, collapsing the Uno 5V rail (FAULT_UNO_BROWNOUT). An isolated 7.4V pack carries the motor current, and Common GND gives PWM/IN1–IN4 logic a shared 0V reference.',
      ar: 'يسحب محركان عند الإقلاع أكثر من 1.4A مما يسقط خط 5V ويعيد تشغيل Uno. البطارية المعزولة تحمل تيار المحركات بينما يوفر GND المشترك مرجع 0V لإشارات التحكم.',
    },
  },
  {
    id: 'r3',
    prompt: {
      en: '3. In Gulf outdoor testing at 42°C, how does air temperature affect the HC-SR04 ultrasonic ping, and why should pulseIn() include a 25000UL timeout?',
      ar: '3. أثناء اختبار الروبوت في حرارة الخليج 42°C، كيف تؤثر الحرارة في سرعة صوت HC-SR04، ولماذا نضيف مهلة 25000UL داخل pulseIn()؟',
    },
    codeHint: 'v(T) = 331.3 + 0.606 × T   |   pulseIn(ECHO_PIN, HIGH, 25000UL)',
    options: [
      { id: 'a', label: { en: 'Warmer air increases sound speed (~356.8 m/s), and the timeout prevents the loop from freezing for 1 second if no echo returns', ar: 'الهواء الأدفأ يرفع سرعة الصوت (~356.8 m/s)، والمهلة تمنع تجمد الحلقة لثانية كاملة عند غياب الصدى' } },
      { id: 'b', label: { en: 'Warmer air slows sound down to 100 m/s and pulseIn() ignores timeouts', ar: 'الهواء الأدفأ يبطئ الصوت إلى 100 m/s ودالة pulseIn() تتجاهل المهلة' } },
      { id: 'c', label: { en: 'Temperature only affects LED brightness, not ultrasonic acoustics', ar: 'الحرارة تؤثر في المصابيح فقط ولا تغيّر سرعة الموجات فوق الصوتية' } },
    ],
    correctOptionId: 'a',
    explanation: {
      en: 'At 42°C, sound travels at ~356.8 m/s vs 343.4 m/s at 20°C (~4% shift). Without a 25 ms timeout, pulseIn() blocks for 1000 ms on open-sky echoes, delaying emergency braking.',
      ar: 'عند 42°C تصل سرعة الصوت إلى 356.8 m/s مقارنة بـ 343.4 m/s عند 20°C. وبدون مهلة 25 ms تتجمد pulseIn() لمدة ثانية كاملة مما يؤخر الفرملة الطارئة.',
    },
  },
];

export const ROVER_INVESTIGATE_SKETCH = `// Level 2: Obstacle-Avoiding Rover (Uno + L298N + HC-SR04)
const int ENA = 5, ENB = 6;        // Hardware PWM speed pins (~D5, ~D6)
const int IN1 = 7, IN2 = 8;        // Left motor H-bridge direction
const int IN3 = 12, IN4 = 13;      // Right motor H-bridge direction
const int TRIG_PIN = 9, ECHO_PIN = 10;
const int BRAKE_LIMIT_CM = 25;     // Emergency stop threshold (cm)
const int CRUISE_PWM = 185;        // Safe motor speed (0..255)

void setMotors(int leftPwm, int rightPwm) {
  digitalWrite(IN1, leftPwm >= 0);  digitalWrite(IN2, leftPwm < 0);
  digitalWrite(IN3, rightPwm >= 0); digitalWrite(IN4, rightPwm < 0);
  analogWrite(ENA, constrain(abs(leftPwm), 0, 255));
  analogWrite(ENB, constrain(abs(rightPwm), 0, 255));
}

float measureCm(float tempC) {
  digitalWrite(TRIG_PIN, LOW);  delayMicroseconds(2);
  digitalWrite(TRIG_PIN, HIGH); delayMicroseconds(10);
  digitalWrite(TRIG_PIN, LOW);
  unsigned long echoUs = pulseIn(ECHO_PIN, HIGH, 25000UL);
  if (echoUs == 0) return 400.0f;
  float speedCmPerUs = (331.3f + 0.606f * tempC) / 10000.0f;
  return (echoUs * speedCmPerUs) / 2.0f;
}

void loop() {
  float dist = measureCm(38.0f);
  if (dist < BRAKE_LIMIT_CM) {
    setMotors(0, 0);
    Serial.print("DIST="); Serial.print(dist, 1); Serial.println(" | MODE=BRAKE");
  } else {
    setMotors(CRUISE_PWM, CRUISE_PWM);
    Serial.print("DIST="); Serial.print(dist, 1); Serial.println(" | MODE=CRUISE");
  }
}`;

export const ROVER_HOTSPOTS: CodeHotspot[] = [
  {
    id: 'rover-pwm-pins',
    lineStart: 2,
    lineEnd: 4,
    title: { en: 'L298N PWM & Direction Bus', ar: 'منافذ السرعة PWM والاتجاه لمشغل L298N' },
    concept: { en: 'H-Bridge Control & Pin Allocation', ar: 'التحكم بجسر H وتوزيع المنافذ' },
    explanation: {
      en: 'ENA (~D5) and ENB (~D6) carry hardware PWM speed signals, while IN1–IN4 select forward/reverse polarity across the two H-bridge channels.',
      ar: 'ينقل المنفذان ENA (~D5) و ENB (~D6) إشارة PWM للتحكم بالسرعة، بينما تحدد IN1–IN4 اتجاه دوران كل محرك.',
    },
    pinRefs: ['~D5 (ENA)', '~D6 (ENB)', 'D7/D8 (IN1/IN2)', 'D12/D13 (IN3/IN4)'],
  },
  {
    id: 'rover-constrain',
    lineStart: 9,
    lineEnd: 14,
    title: { en: 'Safe Differential Drive & Clamping', ar: 'القيادة التفاضلية الآمنة وتقييد PWM' },
    concept: { en: 'Actuator Protection', ar: 'حماية المشغلات' },
    explanation: {
      en: 'constrain(abs(leftPwm), 0, 255) guarantees signed speed commands never wrap around the 8-bit PWM timer register.',
      ar: 'تضمن دالة constrain(abs(leftPwm), 0, 255) عدم تجاوز حدود مؤقت PWM ذي 8-bit عند عكس الاتجاه.',
    },
    formula: 'V_eff = (V_batt − 2.0V) × (PWM / 255)',
  },
  {
    id: 'rover-echo-math',
    lineStart: 16,
    lineEnd: 24,
    title: { en: 'Temperature-Compensated Time-of-Flight', ar: 'قياس المسافة مع تصحيح الحرارة والمهلة' },
    concept: { en: 'Acoustics & Non-Blocking Timeout', ar: 'صوتيات الموجات ومنع التجمّد' },
    explanation: {
      en: 'A 25,000 µs timeout bounds echo wait time to ~4.2 m while v(T) = 331.3 + 0.606·T corrects distance accuracy in 38–48°C Gulf heat.',
      ar: 'تحدد المهلة 25,000 µs أقصى زمن انتظار بنحو 4.2 م، وتصحح معادلة v(T) سرعة الصوت في حرارة الخليج.',
    },
    formula: 'd = (echoUs × (331.3 + 0.606·T) / 10000) / 2',
    pinRefs: ['D9 (TRIG)', 'D10 (ECHO)'],
  },
  {
    id: 'rover-fsm',
    lineStart: 26,
    lineEnd: 35,
    title: { en: 'Brake Interlock & Serial Telemetry', ar: 'قفل الفرملة الطارئة وسجل القياس' },
    concept: { en: 'Closed-Loop Safety State Machine', ar: 'آلة حالات السلامة المغلقة' },
    explanation: {
      en: 'Comparing live distance against BRAKE_LIMIT_CM halts both wheels immediately and logs MODE=BRAKE or MODE=CRUISE for bench telemetry.',
      ar: 'مقارنة المسافة الحية بـ BRAKE_LIMIT_CM توقف العجلتين فوراً وتطبع MODE=BRAKE أو MODE=CRUISE للتحقق.',
    },
  },
];

export const ROVER_MODIFY_STARTER_CODE = `// Level 2 Modify Challenge: Desert Rover Safe-Speed & Timeout Calibration
// 1. Set BRAKE_LIMIT_CM between 25 and 40 cm for safe stopping distance
// 2. Set CRUISE_PWM between 140 and 210 and clamp with constrain()
// 3. Add a timeout (15000UL..35000UL) inside pulseIn(ECHO_PIN, HIGH, ...)
// 4. Print "MODE=" in Serial Monitor when cruising or braking

const int ENA = 5, ENB = 6;
const int IN1 = 7, IN2 = 8, IN3 = 12, IN4 = 13;
const int TRIG_PIN = 9, ECHO_PIN = 10;
const int BRAKE_LIMIT_CM = 10;   // TODO: raise to 25..40 cm
const int CRUISE_PWM = 255;      // TODO: lower to 140..210

float measureCm() {
  digitalWrite(TRIG_PIN, LOW); delayMicroseconds(2);
  digitalWrite(TRIG_PIN, HIGH); delayMicroseconds(10);
  digitalWrite(TRIG_PIN, LOW);
  unsigned long us = pulseIn(ECHO_PIN, HIGH); // TODO: add 25000UL timeout
  return (us == 0) ? 400.0f : (us * 0.0354f) / 2.0f;
}

void loop() {
  float d = measureCm();
  if (d < BRAKE_LIMIT_CM) {
    analogWrite(ENA, 0);
    analogWrite(ENB, 0);
    Serial.println(d);
  } else {
    analogWrite(ENA, CRUISE_PWM); // TODO: clamp with constrain()
    analogWrite(ENB, CRUISE_PWM);
    Serial.println(d);
  }
}`;

export const ROVER_MODIFY_SOLUTION_CODE = `// Verified Desert Rover Calibration Solution
const int ENA = 5, ENB = 6;
const int IN1 = 7, IN2 = 8, IN3 = 12, IN4 = 13;
const int TRIG_PIN = 9, ECHO_PIN = 10;
const int BRAKE_LIMIT_CM = 30;
const int CRUISE_PWM = 180;

float measureCm() {
  digitalWrite(TRIG_PIN, LOW); delayMicroseconds(2);
  digitalWrite(TRIG_PIN, HIGH); delayMicroseconds(10);
  digitalWrite(TRIG_PIN, LOW);
  unsigned long us = pulseIn(ECHO_PIN, HIGH, 25000UL);
  return (us == 0) ? 400.0f : (us * 0.0354f) / 2.0f;
}

void loop() {
  float d = measureCm();
  int safePwm = constrain(CRUISE_PWM, 0, 210);
  if (d < BRAKE_LIMIT_CM) {
    analogWrite(ENA, 0);
    analogWrite(ENB, 0);
    Serial.print("DIST="); Serial.print(d, 1); Serial.println(" | MODE=BRAKE");
  } else {
    analogWrite(ENA, safePwm);
    analogWrite(ENB, safePwm);
    Serial.print("DIST="); Serial.print(d, 1); Serial.println(" | MODE=CRUISE");
  }
}`;

export function validateRoverModifyCode(code: string): TrackModifyValidation {
  const brakeMatch = code.match(/\bBRAKE_LIMIT_CM\s*=\s*(\d+)/);
  const brakeVal = brakeMatch ? Number(brakeMatch[1]) : NaN;
  const brakeOk = Number.isFinite(brakeVal) && brakeVal >= 25 && brakeVal <= 40;

  const pwmMatch = code.match(/\bCRUISE_PWM\s*=\s*(\d+)/);
  const pwmVal = pwmMatch ? Number(pwmMatch[1]) : NaN;
  const hasConstrain = /\bconstrain\s*\(/.test(code);
  const pwmOk = Number.isFinite(pwmVal) && pwmVal >= 140 && pwmVal <= 210 && hasConstrain;

  const timeoutMatch = code.match(/pulseIn\s*\(\s*ECHO_PIN\s*,\s*HIGH\s*,\s*(\d+)\s*(?:UL|ul|U|u|L|l)?\s*\)/);
  const timeoutVal = timeoutMatch ? Number(timeoutMatch[1]) : NaN;
  const timeoutOk = Number.isFinite(timeoutVal) && timeoutVal >= 15000 && timeoutVal <= 35000;

  const modeOk = /Serial\.print(?:ln)?\s*\([^)]*MODE=/i.test(code);

  const rules: ModifyChallengeRule[] = [
    {
      id: 'brake_limit',
      label: { en: 'Safe BRAKE_LIMIT_CM (25–40 cm)', ar: 'حد فرملة آمن BRAKE_LIMIT_CM (25–40 سم)' },
      passed: brakeOk,
      detail: brakeOk
        ? { en: `Detected BRAKE_LIMIT_CM = ${brakeVal} cm (safe braking margin).`, ar: `تم ضبط BRAKE_LIMIT_CM = ${brakeVal} سم (هامش توقف آمن).` }
        : { en: 'Set BRAKE_LIMIT_CM between 25 and 40 cm so the rover stops before impact.', ar: 'اضبط BRAKE_LIMIT_CM بين 25 و 40 سم لإيقاف الروبوت قبل الاصطدام.' },
    },
    {
      id: 'cruise_pwm',
      label: { en: 'Bounded CRUISE_PWM (140–210) with constrain()', ar: 'تقييد سرعة CRUISE_PWM (140–210) مع constrain()' },
      passed: pwmOk,
      detail: pwmOk
        ? { en: `Detected CRUISE_PWM = ${pwmVal} with constrain() clamping.`, ar: `تم ضبط CRUISE_PWM = ${pwmVal} مع حماية constrain().` }
        : { en: 'Set CRUISE_PWM between 140 and 210 and protect PWM output with constrain().', ar: 'اضبط CRUISE_PWM بين 140 و 210 واستخدم دالة constrain().' },
    },
    {
      id: 'echo_timeout',
      label: { en: 'Non-blocking pulseIn() timeout (15000–35000 µs)', ar: 'مهلة pulseIn() بدون تجمّد (15000–35000 µs)' },
      passed: timeoutOk,
      detail: timeoutOk
        ? { en: `Detected pulseIn timeout ${timeoutVal} µs — prevents 1-second loop stalls.`, ar: `تم ضبط مهلة pulseIn عند ${timeoutVal} µs لمنع تجمد الحلقة.` }
        : { en: 'Pass a 3rd timeout argument (e.g. 25000UL) to pulseIn(ECHO_PIN, HIGH, 25000UL).', ar: 'أضف معامل المهلة الثالث (مثل 25000UL) في pulseIn(ECHO_PIN, HIGH, 25000UL).' },
    },
    {
      id: 'mode_telemetry',
      label: { en: 'Log "MODE=" telemetry in Serial Monitor', ar: 'طباعة وسم "MODE=" في شاشة Serial Monitor' },
      passed: modeOk,
      detail: modeOk
        ? { en: 'Structured MODE= drive telemetry detected.', ar: 'تم رصد طباعة حالة القيادة بصيغة MODE=.' }
        : { en: 'Include Serial.print("MODE=...") so WebSerial and lab logs verify drive states.', ar: 'أضف Serial.print("MODE=...") لتوثيق حالات القيادة والتحقق عبر WebSerial.' },
    },
  ];

  return { passed: rules.every((r) => r.passed), rules };
}

export const ROVER_RUBRIC: RubricCriterion[] = [
  {
    id: 'circuit',
    title: { en: 'Isolated Motor Rail & Common GND Safety', ar: 'عزل تغذية المحركات وسلامة الأرضي المشترك' },
    levels: [
      { level: 1, label: { en: '1 · Emerging', ar: '1 · مبتدئ' }, descriptor: { en: 'Motors drawn from Uno 5V pin or GND missing.', ar: 'تغذية المحركات من 5V أو غياب GND.' } },
      { level: 2, label: { en: '2 · Developing', ar: '2 · متطور' }, descriptor: { en: 'External battery used but voltage drop unmeasured.', ar: 'بطارية خارجية دون حساب هبوط الجهد.' } },
      { level: 3, label: { en: '3 · Proficient', ar: '3 · متقن' }, descriptor: { en: 'Isolated 7.4V LiPo + Common GND + ~2.0V L298N drop verified.', ar: 'بطارية 7.4V معزولة وGND مشترك وحساب هبوط ~2.0V.' } },
      { level: 4, label: { en: '4 · Exemplary', ar: '4 · متميز' }, descriptor: { en: 'Full pre-run wiring pass + brownout fault test documented.', ar: 'اجتياز فحص التوصيل المسبق وتوثيق اختبار هبوط الجهد.' } },
    ],
  },
  {
    id: 'code',
    title: { en: 'C++ Kinematics & Ultrasonic Timeout Logic', ar: 'شيفرة القيادة التفاضلية ومهلة الموجات فوق الصوتية' },
    levels: [
      { level: 1, label: { en: '1 · Emerging', ar: '1 · مبتدئ' }, descriptor: { en: 'Starter code unmodified; no pulseIn timeout.', ar: 'الشيفرة غير معدلة وبدون مهلة pulseIn.' } },
      { level: 2, label: { en: '2 · Developing', ar: '2 · متطور' }, descriptor: { en: 'Threshold changed but missing constrain() or MODE= log.', ar: 'تعديل العتبة دون constrain() أو سجل MODE=.' } },
      { level: 3, label: { en: '3 · Proficient', ar: '3 · متقن' }, descriptor: { en: 'All 4 Modify checks pass cleanly without shortcut.', ar: 'اجتياز جميع فحوصات التعديل الأربعة بدقة.' } },
      { level: 4, label: { en: '4 · Exemplary', ar: '4 · متميز' }, descriptor: { en: 'Adds temperature-compensated v(T) and SG90 evasion scan.', ar: 'يضيف تصحيح سرعة الصوت v(T) ومسح سيرفو SG90.' } },
    ],
  },
  {
    id: 'testing',
    title: { en: 'Empirical Bench & Fault Injection Evidence', ar: 'الأدلة القياسية واختبار الأعطال' },
    levels: [
      { level: 1, label: { en: '1 · Emerging', ar: '1 · مبتدئ' }, descriptor: { en: 'Single distance tested with no numbers logged.', ar: 'اختبار مسافة واحدة دون أرقام.' } },
      { level: 2, label: { en: '2 · Developing', ar: '2 · متطور' }, descriptor: { en: 'Recorded cruise and brake qualitatively only.', ar: 'وصف السير والتوقف دون قياسات عددية.' } },
      { level: 3, label: { en: '3 · Proficient', ar: '3 · متقن' }, descriptor: { en: 'Logged V_mot, RPM, echo µs across cruise and obstacle states.', ar: 'توثيق V_mot وRPM وزمن الصدى في السير والفرملة.' } },
      { level: 4, label: { en: '4 · Exemplary', ar: '4 · متميز' }, descriptor: { en: 'Compared 25°C vs 45°C sound speed and fault recovery behavior.', ar: 'مقارنة سرعة الصوت عند 25°C و45°C وتحليل الأعطال.' } },
    ],
  },
  {
    id: 'reflection',
    title: { en: 'Engineering Reflection & Gulf Robotics Upgrade', ar: 'التأمل الهندسي وتطوير روبوتات الخليج' },
    levels: [
      { level: 1, label: { en: '1 · Emerging', ar: '1 · مبتدئ' }, descriptor: { en: 'Brief note without trade-offs.', ar: 'ملاحظة موجزة دون تحليل المقايضات.' } },
      { level: 2, label: { en: '2 · Developing', ar: '2 · متطور' }, descriptor: { en: 'Mentions next step generally.', ar: 'يذكر خطوة تحسين عامة.' } },
      { level: 3, label: { en: '3 · Proficient', ar: '3 · متقن' }, descriptor: { en: 'Evaluates MOSFET driver (TB6612FNG) vs L298N heat/drop.', ar: 'يقارن بين مشغل MOSFET وL298N من حيث الهبوط والحرارة.' } },
      { level: 4, label: { en: '4 · Exemplary', ar: '4 · متميز' }, descriptor: { en: 'Proposes ROS 2 / pyserial dead-man watchdog for desert inspection.', ar: 'يقترح تكامل ROS 2 أو مؤقت أمان لفحص محطات الخليج.' } },
    ],
  },
];

/* ==================== LEVEL 3: ESP32 3.3V IoT PRIMM DATA ==================== */

export const ESP32_PREDICT_QUESTIONS: PredictQuestion[] = [
  {
    id: 'e1',
    prompt: {
      en: '1. On ESP32-WROOM-32E, which analog pin bank works reliably with analogRead() while Wi-Fi and MQTT are actively transmitting?',
      ar: '1. في شريحة ESP32-WROOM-32E، أي مجموعة منافذ تناظرية تعمل بثبات مع analogRead() أثناء نشاط Wi-Fi و MQTT؟',
    },
    codeHint: 'WiFi.begin(...) + analogRead(pin)  →  ADC1 vs ADC2',
    options: [
      { id: 'a', label: { en: 'ADC1 only (GPIO32–GPIO39, e.g. GPIO34)', ar: 'منافذ ADC1 فقط (GPIO32–GPIO39 مثل GPIO34)' } },
      { id: 'b', label: { en: 'ADC2 only (GPIO4, GPIO12, GPIO15)', ar: 'منافذ ADC2 فقط (GPIO4 و GPIO12 و GPIO15)' } },
      { id: 'c', label: { en: 'All GPIO pins share Wi-Fi with zero conflict', ar: 'جميع المنافذ تعمل مع Wi-Fi بدون أي تعارض' } },
    ],
    correctOptionId: 'a',
    explanation: {
      en: 'The ESP32 Wi-Fi radio hardware locks ADC2 whenever Wi-Fi is active. Always wire analog sensors (LDR, capacitive soil, voltage dividers) to ADC1 channels GPIO32–39.',
      ar: 'تستحوذ وحدة Wi-Fi على محوّل ADC2 أثناء الاتصال، لذا يجب توصيل جميع المجسات التناظرية بمنافذ ADC1 (GPIO32–39) حصراً.',
    },
  },
  {
    id: 'e2',
    prompt: {
      en: '2. A 5V sensor TX or HC-SR04 ECHO line feeds a 1kΩ (top) / 2kΩ (bottom) resistive voltage divider into an ESP32 RX pin. What voltage arrives at the ESP32?',
      ar: '2. يمر خط إشارة 5V عبر مقسّم جهد 1kΩ (علوي) و 2kΩ (سفلي) نحو منفذ ESP32. ما قيمة الجهد الواصل للشريحة؟',
    },
    codeHint: 'V_out = V_in × R_bottom / (R_top + R_bottom) = 5.0V × 2kΩ / 3kΩ',
    options: [
      { id: 'a', label: { en: '1.67V — too low to read digital HIGH', ar: '1.67V — منخفض جداً لقراءة الإشارة الرقمية HIGH' } },
      { id: 'b', label: { en: '3.33V — safe for 3.3V ESP32 silicon and cleanly above HIGH threshold', ar: '3.33V — آمن لشريحة ESP32 بجهد 3.3V وواضح كقراءة HIGH' } },
      { id: 'c', label: { en: '4.50V — still safe because ESP32 pins are 5V-tolerant', ar: '4.50V — آمن لأن منافذ ESP32 تتحمل 5V' } },
    ],
    correctOptionId: 'b',
    explanation: {
      en: 'ESP32 pins are strictly 3.3V max (NOT 5V-tolerant). A 1kΩ/2kΩ divider scales 5.0V cleanly to 3.33V, protecting the ESD diodes while registering logic HIGH.',
      ar: 'منافذ ESP32 لا تتحمل 5V أبداً. مقسم 1kΩ/2kΩ يخفض 5.0V بدقة إلى 3.33V لحماية الدوائر الداخلية وضمان قراءة منطقية صحيحة.',
    },
  },
  {
    id: 'e3',
    prompt: {
      en: '3. According to OWASP IoT security practice, where should school Wi-Fi passwords and MQTT broker credentials be stored in an ESP32 project?',
      ar: '3. وفق معايير أمن إنترنت الأشياء OWASP IoT، أين يجب حفظ كلمات مرور Wi-Fi ومفاتيح MQTT في مشروع ESP32؟',
    },
    codeHint: '#include "secrets.h"   // listed in .gitignore',
    options: [
      { id: 'a', label: { en: 'Hardcoded directly inside main.ino and committed to GitHub', ar: 'كتابتها مباشرة داخل main.ino ورفعها إلى GitHub' } },
      { id: 'b', label: { en: 'Broadcast inside every MQTT JSON payload so teammates can read them', ar: 'بثها داخل حزمة JSON عبر MQTT ليراها الزملاء' } },
      { id: 'c', label: { en: 'Isolated inside a .gitignore-excluded secrets.h header (or encrypted NVS)', ar: 'عزلها داخل ملف secrets.h مستثنى في .gitignore أو ذاكرة NVS مشفرة' } },
    ],
    correctOptionId: 'c',
    explanation: {
      en: 'Isolating credentials in a git-ignored secrets.h file prevents accidental password leaks in student repositories, screenshots, and competition portfolios.',
      ar: 'عزل بيانات الدخول في ملف secrets.h مستثنى من Git يمنع تسريب كلمات المرور في مستودعات الطلاب أو تقارير المسابقات.',
    },
  },
];

export const ESP32_INVESTIGATE_SKETCH = `// Level 3: ESP32 3.3V Level-Shifted IoT Telemetry Node
#include <WiFi.h>
#include <PubSubClient.h>
#include "secrets.h"               // OWASP: Wi-Fi & MQTT secrets isolated

const int SENSOR_PIN = 34;         // ADC1_CH6 (input-only, Wi-Fi safe!)
const int RX_SHIFTED_PIN = 16;     // 5V UART TX shifted via 1k/2k -> 3.33V
const unsigned long PUB_MS = 2000UL;
unsigned long lastPubMs = 0;

void setup() {
  Serial.begin(115200);
  analogReadResolution(12);        // 12-bit ADC: 0..4095
  WiFi.begin(WIFI_SSID, WIFI_PASS);
}

void loop() {
  unsigned long now = millis();
  if (now - lastPubMs >= PUB_MS) {
    lastPubMs = now;
    int raw12 = analogRead(SENSOR_PIN);
    float volts = (raw12 / 4095.0f) * 3.3f;
    String json = String("{\\"adc_raw\\":") + raw12 +
                  ",\\"v_adc\\":" + String(volts, 2) + "}";
    Serial.println(json);
  }
}`;

export const ESP32_HOTSPOTS: CodeHotspot[] = [
  {
    id: 'esp-secrets',
    lineStart: 2,
    lineEnd: 4,
    title: { en: 'OWASP Credential Isolation (secrets.h)', ar: 'عزل كلمات المرور بملف secrets.h' },
    concept: { en: 'OWASP IoT Security I1', ar: 'أمن إنترنت الأشياء OWASP I1' },
    explanation: {
      en: 'Keeping WIFI_SSID and WIFI_PASS in a separate git-ignored secrets.h file lets students share firmware publicly without exposing lab network keys.',
      ar: 'حفظ WIFI_SSID و WIFI_PASS في ملف secrets.h منفصل يتيح مشاركة الكود بأمان دون كشف مفاتيح شبكة المختبر.',
    },
  },
  {
    id: 'esp-adc1',
    lineStart: 6,
    lineEnd: 7,
    title: { en: 'ADC1 Wi-Fi-Safe Pin & 1kΩ/2kΩ RX Guard', ar: 'منفذ ADC1 الآمن ومقسّم الجهد 1kΩ/2kΩ' },
    concept: { en: '3.3V Silicon Protection', ar: 'حماية شريحة 3.3V' },
    explanation: {
      en: 'GPIO34 belongs to ADC1 so Wi-Fi never interrupts sampling. GPIO16 receives 5V sensor TX stepped down to 3.33V through a 1kΩ/2kΩ divider.',
      ar: 'ينتمي GPIO34 إلى ADC1 فلا يتعارض مع Wi-Fi، ويستقبل GPIO16 إشارة 5V بعد خفضها إلى 3.33V عبر مقسم 1kΩ/2kΩ.',
    },
    formula: 'V_RX = 5.0V × 2kΩ / (1kΩ + 2kΩ) = 3.33V',
    pinRefs: ['GPIO34 (ADC1)', 'GPIO16 (RX2)', '3V3', 'GND'],
  },
  {
    id: 'esp-adc12',
    lineStart: 12,
    lineEnd: 14,
    title: { en: '12-Bit ADC Resolution (0–4095)', ar: 'دقة المحوّل التناظري 12-bit (0–4095)' },
    concept: { en: 'ADC Quantization vs Arduino 10-Bit', ar: 'تكميم ADC مقارنة بـ Arduino 10-bit' },
    explanation: {
      en: 'ESP32 samples 0–3.3V into 4096 discrete steps (~0.8 mV/step), 4× finer than Arduino Uno 10-bit (0–1023).',
      ar: 'تقسّم ESP32 مجال 0–3.3V إلى 4096 درجة (~0.8 mV لكل خطوة)، أي أدق بأربع مرات من Arduino Uno.',
    },
    formula: 'V_adc = (raw12 / 4095.0) × 3.3V',
  },
  {
    id: 'esp-millis-json',
    lineStart: 18,
    lineEnd: 26,
    title: { en: 'Non-Blocking millis() MQTT JSON Cadence', ar: 'بث JSON غير محجوب باستخدام millis()' },
    concept: { en: 'Event-Driven IoT Telemetry', ar: 'القياس السحابي بالزمن الحقيقي' },
    explanation: {
      en: 'Using millis() instead of delay(2000) keeps Wi-Fi/MQTT keepalive packets responsive while streaming structured JSON telemetry.',
      ar: 'استخدام millis() بدلاً من delay(2000) يبقي اتصال Wi-Fi و MQTT نشطاً ومستقراً أثناء إرسال حزم JSON.',
    },
  },
];

export const ESP32_MODIFY_STARTER_CODE = `// Level 3 Modify Challenge: Secure 3.3V ESP32 Telemetry Node
// 1. Replace hardcoded WIFI_PASS with #include "secrets.h"
// 2. Move SENSOR_PIN from ADC2 (GPIO4) to an ADC1 pin (GPIO32..39)
// 3. Replace blocking delay(2000) with a non-blocking millis() timer
// 4. Print structured JSON containing "adc_raw"

#include <WiFi.h>
const char* WIFI_SSID = "SchoolLabWiFi";
const char* WIFI_PASS = "GulfPass2026"; // TODO: remove & use secrets.h!
const int SENSOR_PIN = 4;               // TODO: ADC2 conflicts with Wi-Fi!

void setup() {
  Serial.begin(115200);
  WiFi.begin(WIFI_SSID, WIFI_PASS);
}

void loop() {
  int raw12 = analogRead(SENSOR_PIN);
  Serial.println(raw12);
  delay(2000); // TODO: replace with millis() interval
}`;

export const ESP32_MODIFY_SOLUTION_CODE = `// Verified Level 3 ESP32 3.3V Secure Telemetry Solution
#include <WiFi.h>
#include "secrets.h"

const int SENSOR_PIN = 34;         // ADC1_CH6 (Wi-Fi safe)
const unsigned long PUB_MS = 2000UL;
unsigned long lastPubMs = 0;

void setup() {
  Serial.begin(115200);
  analogReadResolution(12);
  WiFi.begin(WIFI_SSID, WIFI_PASS);
}

void loop() {
  unsigned long now = millis();
  if (now - lastPubMs >= PUB_MS) {
    lastPubMs = now;
    int raw12 = analogRead(SENSOR_PIN);
    float volts = (raw12 / 4095.0f) * 3.3f;
    Serial.print("{\\"adc_raw\\":");
    Serial.print(raw12);
    Serial.print(",\\"v_adc\\":");
    Serial.print(volts, 2);
    Serial.println("}");
  }
}`;

export function validateEsp32ModifyCode(code: string): TrackModifyValidation {
  const base = validateEsp32SecretsCode(code);
  const secretsCheck = base.checks.find((c) => c.id === 'secrets_header');
  const adc1Check = base.checks.find((c) => c.id === 'adc1_pin');
  const usesMillis = /\bmillis\s*\(\s*\)/.test(code) && !/\bdelay\s*\(\s*[1-9]\d{2,}\s*\)/.test(code);
  const hasJsonTelemetry = /adc_raw|MODE=/i.test(code) && /Serial\.print/i.test(code);

  const rules: ModifyChallengeRule[] = [
    {
      id: 'secrets_header',
      label: { en: 'OWASP secrets.h isolation (no hardcoded password)', ar: 'عزل كلمات المرور في secrets.h (بدون نص صريح)' },
      passed: Boolean(secretsCheck?.passed),
      detail: secretsCheck?.passed
        ? { en: 'Includes secrets.h with zero hardcoded credentials.', ar: 'تم تضمين secrets.h دون أي كلمات مرور صريحة.' }
        : { en: 'Add #include "secrets.h" and remove hardcoded WIFI_PASS string literals.', ar: 'أضف #include "secrets.h" وأزل كلمة المرور النصية WIFI_PASS.' },
    },
    {
      id: 'adc1_pin',
      label: { en: 'Wi-Fi-safe ADC1 analog pin (GPIO32–39)', ar: 'اختيار منفذ تناظري ADC1 آمن مع Wi-Fi (GPIO32–39)' },
      passed: Boolean(adc1Check?.passed),
      detail: adc1Check?.passed
        ? { en: 'Analog sensor wired to Wi-Fi-safe ADC1 channel.', ar: 'المستشعر موصل بقناة ADC1 آمنة مع Wi-Fi.' }
        : { en: 'Move SENSOR_PIN off ADC2 (e.g. GPIO4) to an ADC1 pin such as GPIO34.', ar: 'انقل SENSOR_PIN من ADC2 (مثل GPIO4) إلى منفذ ADC1 مثل GPIO34.' },
    },
    {
      id: 'millis_timer',
      label: { en: 'Non-blocking millis() publish loop', ar: 'مؤقت بث غير محجوب باستخدام millis()' },
      passed: usesMillis,
      detail: usesMillis
        ? { en: 'Non-blocking millis() scheduling keeps MQTT keepalive responsive.', ar: 'جدولة millis() تحافظ على استقرار اتصال Wi-Fi/MQTT.' }
        : { en: 'Replace blocking delay(2000) with a millis() interval check.', ar: 'استبدل delay(2000) المحجوبة بفحص زمني عبر millis().' },
    },
    {
      id: 'json_payload',
      label: { en: 'Structured JSON telemetry ("adc_raw" or "MODE=")', ar: 'طباعة قياسات JSON منظمة ("adc_raw" أو "MODE=")' },
      passed: hasJsonTelemetry,
      detail: hasJsonTelemetry
        ? { en: 'Structured JSON / telemetry Serial output verified.', ar: 'تم التحقق من طباعة حزمة JSON المنظمة.' }
        : { en: 'Print structured JSON containing "adc_raw" via Serial.print().', ar: 'اطبع حزمة JSON منظمة تحتوي على "adc_raw" عبر Serial.print().' },
    },
  ];

  return { passed: rules.every((r) => r.passed), rules };
}

export const ESP32_RUBRIC: RubricCriterion[] = [
  {
    id: 'circuit',
    title: { en: '3.3V Level-Shifting & ADC1 Hardware Architecture', ar: 'تحويل الجهد إلى 3.3V واختيار منافذ ADC1' },
    levels: [
      { level: 1, label: { en: '1 · Emerging', ar: '1 · مبتدئ' }, descriptor: { en: 'Direct 5V into ESP32 or ADC2 pin used with Wi-Fi.', ar: 'إدخال 5V مباشرة أو استخدام ADC2 مع Wi-Fi.' } },
      { level: 2, label: { en: '2 · Developing', ar: '2 · متطور' }, descriptor: { en: 'ADC1 chosen but divider resistor values exceed 3.35V.', ar: 'اختيار ADC1 لكن مقسم الجهد يتجاوز 3.35V.' } },
      { level: 3, label: { en: '3 · Proficient', ar: '3 · متقن' }, descriptor: { en: '1kΩ/2kΩ divider yields 3.33V and analog sensor sits on ADC1.', ar: 'مقسم 1kΩ/2kΩ يعطي 3.33V والمستشعر على ADC1.' } },
      { level: 4, label: { en: '4 · Exemplary', ar: '4 · متميز' }, descriptor: { en: 'Verified divider math + strapping pins avoided + wiring check passed.', ar: 'تحقق رياضي من المقسم وتجنب منافذ الإقلاع واجتياز الفحص.' } },
    ],
  },
  {
    id: 'code',
    title: { en: 'OWASP secrets.h Hygiene & Non-Blocking MQTT Logic', ar: 'أمان secrets.h ومنطق MQTT غير المحجوب' },
    levels: [
      { level: 1, label: { en: '1 · Emerging', ar: '1 · مبتدئ' }, descriptor: { en: 'Hardcoded password and blocking delay() remain.', ar: 'كلمة مرور صريحة واستخدام delay() محجوبة.' } },
      { level: 2, label: { en: '2 · Developing', ar: '2 · متطور' }, descriptor: { en: 'Uses secrets.h but still polls ADC2 or blocks loop.', ar: 'يستخدم secrets.h لكن لا يزال يقرأ ADC2 أو يحجب الحلقة.' } },
      { level: 3, label: { en: '3 · Proficient', ar: '3 · متقن' }, descriptor: { en: 'All 4 Modify checks pass cleanly with 12-bit JSON output.', ar: 'اجتياز الفحوصات الأربعة بدقة مع مخرجات JSON بدقة 12-bit.' } },
      { level: 4, label: { en: '4 · Exemplary', ar: '4 · متميز' }, descriptor: { en: 'Adds MQTTS/TLS port 8883 note and reconnect backoff.', ar: 'يضيف تشفير MQTTS/TLS وإعادة اتصال ذكية.' } },
    ],
  },
  {
    id: 'testing',
    title: { en: '12-Bit Calibration & Telemetry Verification', ar: 'معايرة 12-bit والتحقق من القياسات السحابية' },
    levels: [
      { level: 1, label: { en: '1 · Emerging', ar: '1 · مبتدئ' }, descriptor: { en: 'No numeric ADC or divider voltage recorded.', ar: 'دون تسجيل أرقام ADC أو جهد المقسم.' } },
      { level: 2, label: { en: '2 · Developing', ar: '2 · متطور' }, descriptor: { en: 'Logged one raw ADC number without voltage math.', ar: 'توثيق رقم ADC واحد دون حساب الجهد.' } },
      { level: 3, label: { en: '3 · Proficient', ar: '3 · متقن' }, descriptor: { en: 'Logged 12-bit ADC, V_RX divider output, and JSON payload.', ar: 'توثيق قراءة 12-bit وجهد V_RX وحزمة JSON.' } },
      { level: 4, label: { en: '4 · Exemplary', ar: '4 · متميز' }, descriptor: { en: 'Compared ADC1 vs ADC2 behavior under active Wi-Fi quantitatively.', ar: 'مقارنة رقمية بين ADC1 و ADC2 أثناء نشاط Wi-Fi.' } },
    ],
  },
  {
    id: 'reflection',
    title: { en: 'IoT Security & Gulf Field Deployment Reflection', ar: 'التأمل في أمن IoT والنشر الميداني الخليجي' },
    levels: [
      { level: 1, label: { en: '1 · Emerging', ar: '1 · مبتدئ' }, descriptor: { en: 'Short comment without security or power trade-offs.', ar: 'تعليق قصير دون مقايضات الأمان أو الطاقة.' } },
      { level: 2, label: { en: '2 · Developing', ar: '2 · متطور' }, descriptor: { en: 'Notes general next step for IoT dashboard.', ar: 'يذكر خطوة عامة للوحة إنترنت الأشياء.' } },
      { level: 3, label: { en: '3 · Proficient', ar: '3 · متقن' }, descriptor: { en: 'Connects OWASP checklist items to school Wi-Fi deployment.', ar: 'يربط بنود OWASP بنشر الأجهزة في شبكة المدرسة.' } },
      { level: 4, label: { en: '4 · Exemplary', ar: '4 · متميز' }, descriptor: { en: 'Designs deep-sleep power budget and MIT App Inventor JSON endpoint.', ar: 'يصمم ميزانية طاقة للنوم العميق وربط MIT App Inventor.' } },
    ],
  },
];
