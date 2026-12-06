import type { GulfProject, ProjectRubricLevel } from '../types';
import {
  FLAGSHIP_BOM,
  FLAGSHIP_FIRMWARE,
  FLAGSHIP_IRRIGATION_META,
  FLAGSHIP_PINOUT,
  FLAGSHIP_PYTHON,
  FLAGSHIP_REALITY_CHECKS,
} from './flagshipIrrigationModule';

/**
 * Osama Al-Sharif Signature Series — Gulf PBL projects for Grades 10–12.
 * Each entry is a full GulfProject (bilingual brief, BOM, pinout, C++ firmware,
 * reality checks, 4-level rubric) plus physics focus and optional Python companion.
 */

function rubric(
  l1: [string, string],
  l2: [string, string],
  l3: [string, string],
  l4: [string, string],
): ProjectRubricLevel[] {
  return [
    { level: 1, label: { en: '1 · Emerging', ar: '1 · مبتدئ' }, criteria: { en: l1[0], ar: l1[1] } },
    { level: 2, label: { en: '2 · Developing', ar: '2 · متطور' }, criteria: { en: l2[0], ar: l2[1] } },
    { level: 3, label: { en: '3 · Proficient', ar: '3 · متقن' }, criteria: { en: l3[0], ar: l3[1] } },
    { level: 4, label: { en: '4 · Exemplary', ar: '4 · متميز' }, criteria: { en: l4[0], ar: l4[1] } },
  ];
}

const GRADE_BAND = 'Grades 10–12';

/* ------------------------------------------------------------------ */
/* 1 · FLAGSHIP — Smart Auto-Irrigation & Falaj Controller            */
/* ------------------------------------------------------------------ */
const flagshipIrrigation: GulfProject = {
  id: FLAGSHIP_IRRIGATION_META.id,
  category: 'agriculture',
  level: 4,
  signature: true,
  gradeBand: GRADE_BAND,
  award: FLAGSHIP_IRRIGATION_META.award,
  fullModuleId: 'flagship-irrigation',
  title: FLAGSHIP_IRRIGATION_META.title,
  gulfContext: {
    en: 'Groundwater conservation for Gulf farms & school gardens',
    ar: 'ترشيد المياه الجوفية في مزارع الخليج وحدائق المدارس',
  },
  gulfProblem: FLAGSHIP_IRRIGATION_META.gulfChallenge,
  summary: {
    en: 'Flagship case study of the 2024 runner-up design: a calibrated capacitive soil sensor and DHT22 drive an isolated relay pump with hysteresis, heat lockout and dry-run protection, while a Python pyserial controller logs every litre to CSV.',
    ar: 'دراسة الحالة الرئيسية لتصميم المركز الثاني 2024: مجس رطوبة سعوي معاير و DHT22 يتحكمان بمضخة معزولة عبر مرحّل مع تخلف ومنع الري وقت الحر وحماية من التشغيل الجاف، بينما يسجّل متحكم Python كل لتر في ملف CSV.',
  },
  platform: FLAGSHIP_IRRIGATION_META.platform,
  voltage: '5V Logic · Isolated 5V Pump Loop (Relay)',
  durationHours: FLAGSHIP_IRRIGATION_META.durationHours,
  imageUrl: '/src/assets/images/gulf_smart_irrigation_1796537283501.jpg',
  schematicBadge: 'UNO A0 · D2 · D5 · D7 → RELAY → PUMP',
  bom: FLAGSHIP_BOM,
  wiringTable: FLAGSHIP_PINOUT,
  starterCode: FLAGSHIP_FIRMWARE,
  companionCode: {
    language: 'python',
    title: { en: 'Python Telemetry Controller (pyserial)', ar: 'متحكم القياس عن بعد بلغة Python (pyserial)' },
    code: FLAGSHIP_PYTHON,
  },
  physicsFocus: {
    title: { en: 'Capacitive sensing & two-point calibration', ar: 'الاستشعار السعوي والمعايرة ثنائية النقاط' },
    formula: 'C = ε₀·εr·A / d   →   moisture% = (DRY − raw)/(DRY − WET) × 100',
    explanation: {
      en: 'Water’s relative permittivity (≈ 80) dwarfs dry soil’s (≈ 3–5), so capacitance rises as soil wets and the sensor’s output voltage falls. Two measured end-points turn ADC counts into a meaningful percentage.',
      ar: 'السماحية النسبية للماء (≈ 80) أكبر بكثير من التربة الجافة (≈ 3–5)، فتزداد السعة مع البلل وينخفض جهد خرج المجس. نقطتا قياس طرفيتان تحوّلان عدّات ADC إلى نسبة مئوية ذات معنى.',
    },
  },
  realityChecks: FLAGSHIP_REALITY_CHECKS,
  rubric: rubric(
    ['Pump switches on a single threshold with delay(); no calibration or isolation.', 'تعمل المضخة بعتبة واحدة مع delay()؛ دون معايرة أو عزل.'],
    ['Calibrated moisture % and isolated relay pump, but no safety layer or telemetry.', 'نسبة رطوبة معايرة ومضخة معزولة عبر مرحّل، لكن دون طبقة أمان أو قياس عن بعد.'],
    ['Non-blocking firmware with hysteresis, dry-run and max-runtime protection, plus Python CSV logging.', 'برنامج غير حاجز مع تخلف وحماية من التشغيل الجاف والحد الأقصى للزمن، مع تسجيل CSV عبر Python.'],
    ['Field-trialled against a timer bed; litres-saved evidence, heat lockout, and a competition-grade bilingual pitch.', 'تجربة ميدانية مقابل حوض بالمؤقت؛ أدلة اللترات الموفّرة، ومنع الري وقت الحر، وعرض ثنائي اللغة بمستوى المسابقات.'],
  ),
};

/* ------------------------------------------------------------------ */
/* 2 · Solar PV Dust-Wiper & Irradiance Tracker                        */
/* ------------------------------------------------------------------ */
const solarTracker: GulfProject = {
  id: 'sig-solar-wiper-tracker',
  category: 'solar',
  level: 4,
  signature: true,
  gradeBand: GRADE_BAND,
  linkedLessonId: 'L4-02',
  title: {
    en: 'Solar PV Dust-Wiper & Irradiance Tracker',
    ar: 'مسّاحة غبار الألواح الشمسية ومتتبّع الإشعاع',
  },
  gulfContext: {
    en: 'Shamal dust & sun-angle losses on GCC rooftop PV',
    ar: 'خسائر الغبار وزاوية الشمس في ألواح الأسطح الخليجية',
  },
  gulfProblem: {
    en: 'Rooftop PV in Oman and the wider Gulf loses output twice: Arabian Peninsula dust storms cut efficiency by roughly 15–30%, and fixed panels face the sun squarely for only part of the day. Students build one controller that steers a panel toward the brightest sky with dual LDRs and dry-wipes it only when measured yield drops below what the sunlight should deliver.',
    ar: 'تخسر الألواح الشمسية على الأسطح في عُمان والخليج مرتين: تخفض العواصف الترابية في شبه الجزيرة العربية الكفاءة بنحو 15–30%، والألواح الثابتة لا تواجه الشمس مباشرة إلا جزءاً من اليوم. يبني الطلاب متحكماً واحداً يوجّه اللوح نحو الجهة الأكثر سطوعاً بـ LDR مزدوج، ويمسحه جافاً فقط عندما ينخفض الإنتاج المقاس عمّا يجب أن تعطيه أشعة الشمس.',
  },
  summary: {
    en: 'ESP32 reads East/West LDRs on ADC1 to servo-track the sun (SG90 tilt, LEDC 50 Hz), compares panel voltage against an irradiance proxy to compute a Soiling Attenuation Ratio, and runs an L298N dry-wiper pass (no scarce freshwater) between limit switches only in daylight.',
    ar: 'يقرأ ESP32 حساسَي LDR شرقي وغربي على ADC1 لتتبّع الشمس بمحرك SG90 (إشارة LEDC بتردد 50 Hz)، ويقارن جهد اللوح بمؤشر الإشعاع لحساب مؤشر التغبّر، ويشغّل مسّاحة L298N بين مفتاحي النهاية نهاراً فقط.',
  },
  platform: 'ESP32-WROOM-32E · ADC1 + LEDC Servo + L298N',
  voltage: '3.3V Logic · Servo 5V buck · Wiper 7.4V · Shared GND',
  durationHours: 12,
  imageUrl: '/src/assets/images/gulf_solar_tracker_1796537281176.jpg',
  schematicBadge: 'LDR-E 34 · LDR-W 35 · PV 32 · SERVO 18 · L298N 25/26/27',
  bom: [
    'ESP32-WROOM-32E DevKit (arduino-esp32 core 3.x)',
    '2× GL5528 LDR + 2× 10kΩ (East/West divider, with a central shade fin)',
    'Small 6V PV panel + 100kΩ / 47kΩ divider → GPIO32',
    'SG90 micro servo (tilt axis) on a 5V 2A buck converter',
    'L298N driver + 6–12V gear-motor wiper with microfibre blade',
    '2× limit switches (home / end), INPUT_PULLUP',
    '7.4V 2S Li-ion pack with fuse + 470µF bulk capacitor',
  ],
  wiringTable: [
    { componentPin: 'LDR East divider midpoint', boardPin: 'GPIO34 (ADC1_CH6)', railOrSignal: '3V3 divider', note: { en: 'Input-only ADC1 pin — keeps working with Wi-Fi on.', ar: 'منفذ إدخال فقط على ADC1 — يبقى صالحاً مع تشغيل Wi-Fi.' } },
    { componentPin: 'LDR West divider midpoint', boardPin: 'GPIO35 (ADC1_CH7)', railOrSignal: '3V3 divider', note: { en: 'Match both LDRs: swap them and check the difference changes sign.', ar: 'طابق الحساسين: بدّل مكانيهما وتأكد أن إشارة الفرق تنعكس.' } },
    { componentPin: 'PV (+) → 100kΩ → node → 47kΩ → GND', boardPin: 'GPIO32 (ADC1_CH4)', railOrSignal: '≤ 2.3V at 7.2V Voc', note: { en: 'Vout = Vpv × 47/147. Never connect the panel directly to a GPIO.', ar: 'Vout = Vpv × 47/147. لا توصل اللوح مباشرة بأي منفذ.' } },
    { componentPin: 'SG90 signal', boardPin: 'GPIO18', railOrSignal: '50 Hz PWM · 0.5–2.4 ms', note: { en: 'Servo red/brown go to the 5V buck, not the ESP32. Share GND.', ar: 'سلكا الأحمر والبني للسيرفو إلى محول 5V وليس ESP32. اربط GND مشتركاً.' } },
    { componentPin: 'L298N ENA / IN1 / IN2', boardPin: 'GPIO27 / GPIO25 / GPIO26', railOrSignal: '3.3V logic ≥ 2.3V VIH', note: { en: 'Remove the ENA jumper to use PWM. L298N drops ≈ 2V — budget for heat.', ar: 'أزل جسر ENA لاستخدام PWM. يفقد L298N نحو 2V — احسب الحرارة.' } },
    { componentPin: 'Limit HOME / END', boardPin: 'GPIO14 / GPIO33', railOrSignal: 'INPUT_PULLUP → GND', note: { en: 'Hardware end-stops beat timers: the blade can jam on sand.', ar: 'مفاتيح النهاية أفضل من المؤقتات: قد تعلق الشفرة بالرمل.' } },
  ],
  starterCode: `// Signature Series · Solar PV Dust-Wiper & Irradiance Tracker (ESP32, core 3.x)
const int PIN_LDR_E = 34, PIN_LDR_W = 35, PIN_PV = 32;
const int PIN_SERVO = 18, PIN_ENA = 27, PIN_IN1 = 25, PIN_IN2 = 26;
const int PIN_HOME = 14, PIN_END = 33;

const int   DEADBAND      = 60;      // ADC counts before we move
const int   DAYLIGHT_MIN  = 1200;    // ignore tracking/soiling at night
const float CLEAN_RATIO   = 1.00f;   // pvAdc / irradiance on a CLEAN day (calibrate!)
const float SOILING_TRIG  = 0.85f;   // wipe below 85 % of clean yield
const unsigned long WIPE_COOLDOWN_MS = 3600000UL;

int tiltDeg = 90;
enum WiperState { IDLE, TO_END, TO_HOME };
WiperState wiper = IDLE;
unsigned long lastTrack = 0, lastSoil = 0, lastWipe = 0, wipeStarted = 0;

void servoWrite(int deg) {                       // 50 Hz, 16-bit LEDC
  deg = constrain(deg, 15, 165);
  uint32_t us = map(deg, 0, 180, 500, 2400);
  ledcWrite(PIN_SERVO, (us * 65535UL) / 20000UL);
}

void motor(int dir, int duty) {                  // dir: 1 fwd, -1 rev, 0 stop
  digitalWrite(PIN_IN1, dir > 0);
  digitalWrite(PIN_IN2, dir < 0);
  ledcWrite(PIN_ENA, dir == 0 ? 0 : duty);
}

void setup() {
  Serial.begin(115200);
  analogReadResolution(12);
  pinMode(PIN_IN1, OUTPUT); pinMode(PIN_IN2, OUTPUT);
  pinMode(PIN_HOME, INPUT_PULLUP); pinMode(PIN_END, INPUT_PULLUP);
  ledcAttach(PIN_SERVO, 50, 16);
  ledcAttach(PIN_ENA, 1000, 8);
  servoWrite(tiltDeg);
  motor(0, 0);
}

void loop() {
  unsigned long now = millis();
  int e = analogRead(PIN_LDR_E), w = analogRead(PIN_LDR_W);
  int irradiance = (e + w) / 2;

  // 1) Sun tracking: nudge 1° every 40 ms toward the brighter LDR
  if (now - lastTrack >= 40 && irradiance > DAYLIGHT_MIN && wiper == IDLE) {
    lastTrack = now;
    int diff = e - w;
    if (abs(diff) > DEADBAND) { tiltDeg += (diff > 0) ? -1 : 1; servoWrite(tiltDeg); }
  }

  // 2) Soiling index every 10 s: actual PV yield vs what the sky should give
  if (now - lastSoil >= 10000 && irradiance > DAYLIGHT_MIN) {
    lastSoil = now;
    float ratio = (float)analogRead(PIN_PV) / (float)irradiance;
    float soilingIndex = ratio / CLEAN_RATIO;          // 1.0 = clean
    Serial.printf("E=%d W=%d tilt=%d SI=%.2f\\n", e, w, tiltDeg, soilingIndex);
    if (soilingIndex < SOILING_TRIG && wiper == IDLE &&
        (lastWipe == 0 || now - lastWipe > WIPE_COOLDOWN_MS)) {
      wiper = TO_END; wipeStarted = now; motor(1, 170);
    }
  }

  // 3) Wiper state machine with end-stops + 8 s jam timeout
  if (wiper != IDLE && now - wipeStarted > 8000) { motor(0, 0); wiper = IDLE; Serial.println("JAM!"); }
  if (wiper == TO_END && digitalRead(PIN_END) == LOW)   { wiper = TO_HOME; wipeStarted = now; motor(-1, 170); }
  if (wiper == TO_HOME && digitalRead(PIN_HOME) == LOW) { motor(0, 0); wiper = IDLE; lastWipe = now; }
}`,
  physicsFocus: {
    title: { en: 'Cosine law of irradiance & soiling index', ar: 'قانون جيب التمام للإشعاع ومؤشر التغبّر' },
    formula: 'P ∝ G·cos θ   ·   SI = (V_pv / G_ldr) / (V_pv / G_ldr)_clean',
    explanation: {
      en: 'Power on a tilted panel scales with the cosine of the sun’s angle of incidence, so tracking pays off most in early morning and late afternoon. Normalising panel output by an LDR irradiance proxy separates "dusty" from "cloudy".',
      ar: 'تتناسب القدرة على اللوح المائل مع جيب تمام زاوية سقوط الشمس، لذا يكون التتبّع أكثر فائدة صباحاً وعصراً. قسمة خرج اللوح على مؤشر الإشعاع من LDR تميّز بين "مغبّر" و"غائم".',
    },
  },
  realityChecks: [
    { en: 'Mount a small vertical shade fin between the two LDRs — without it both sensors see the same sky and the tracker hunts.', ar: 'ثبّت حاجز ظل عمودي صغير بين الحساسين — بدونه يرى الحساسان السماء نفسها ويتذبذب المتتبّع.' },
    { en: 'Wipe dry and never at dawn: dew plus fine dust becomes mud streaks that cut output further.', ar: 'امسح جافاً ولا تمسح فجراً: الندى مع الغبار الناعم يتحول إلى خطوط طين تقلل الإنتاج أكثر.' },
    { en: 'PV voltage must pass through the 100kΩ/47kΩ divider; open-circuit voltage on a hot day can exceed the nameplate.', ar: 'يجب أن يمر جهد اللوح عبر المقسم 100kΩ/47kΩ؛ جهد الدائرة المفتوحة قد يتجاوز القيمة الاسمية.' },
    { en: 'Fuse the 2S Li-ion pack and keep it out of direct sun — cells above 60 °C degrade fast and can vent.', ar: 'ضع منصهراً لبطارية 2S وأبعدها عن الشمس المباشرة — الخلايا فوق 60 °C تتلف سريعاً وقد تنفث غازات.' },
  ],
  rubric: rubric(
    ['Servo sweeps on a timer; wiper runs on a schedule.', 'يتحرك السيرفو بمؤقت؛ وتعمل المسّاحة بجدول ثابت.'],
    ['Dual-LDR tracking works on ADC1 but jitters; no soiling measurement.', 'التتبّع بـ LDR مزدوج يعمل على ADC1 لكنه يتذبذب؛ دون قياس التغبّر.'],
    ['Deadband tracking, soiling index with daylight gate, end-stop wiper state machine, isolated power rails.', 'تتبّع بنطاق ميت، ومؤشر تغبّر بشرط النهار، وآلة حالات للمسّاحة بمفاتيح نهاية، وخطوط طاقة معزولة.'],
    ['Logs energy gain (tracked vs fixed) and pre/post-wipe recovery over a week, with humidity-aware wiping.', 'يسجل مكسب الطاقة (متتبّع مقابل ثابت) واستعادة الإنتاج قبل/بعد المسح لأسبوع، مع مسح يراعي الرطوبة.'],
  ),
};

/* ------------------------------------------------------------------ */
/* 3 · Zero-Waste Smart Classroom HVAC & Occupancy Optimizer          */
/* ------------------------------------------------------------------ */
const hvacOptimizer: GulfProject = {
  id: 'sig-hvac-occupancy',
  category: 'cooling',
  level: 4,
  signature: true,
  gradeBand: GRADE_BAND,
  linkedLessonId: 'L4-03',
  title: {
    en: 'Zero-Waste Smart Classroom HVAC & Occupancy Optimizer',
    ar: 'محسّن التكييف الذكي للفصل حسب الإشغال (صفر هدر)',
  },
  gulfContext: {
    en: 'AC is 60–70% of summer electricity load in Gulf schools',
    ar: 'التكييف يمثل 60–70% من أحمال الكهرباء صيفاً في مدارس الخليج',
  },
  gulfProblem: {
    en: 'Air-conditioning makes up roughly 60–70% of the summer electricity load in Gulf schools, yet it often runs at full setpoint in empty rooms, during breaks, and with the classroom door propped open. An occupancy-aware controller relaxes the setpoint 2 minutes after the room empties and pauses cooling when the door stays open — without making occupied lessons uncomfortable.',
    ar: 'يمثل التكييف نحو 60–70% من أحمال الكهرباء صيفاً في مدارس الخليج، ومع ذلك يعمل غالباً بكامل طاقته في فصول فارغة وأثناء الاستراحات ومع بقاء باب الفصل مفتوحاً. متحكم يراعي الإشغال يرفع نقطة الضبط بعد دقيقتين من خلو الفصل ويوقف التبريد مؤقتاً عند بقاء الباب مفتوحاً — دون الإضرار براحة الحصص.',
  },
  summary: {
    en: 'ESP32 fuses DHT22 heat index, HC-SR501 PIR occupancy and a magnetic door reed switch with a non-blocking 2-minute millis() setback timer, switching between COMFORT 24 °C / SETBACK 27 °C / DOOR-OPEN pause, and shows live status plus estimated energy saved on an SSD1306 OLED.',
    ar: 'يدمج ESP32 مؤشر الحرارة من DHT22 والإشغال من PIR طراز HC-SR501 ومفتاح الباب المغناطيسي مع مؤقت توفير غير حاجز مدته دقيقتان عبر millis()، ويتنقل بين وضع الراحة 24 °C والتوفير 27 °C وإيقاف الباب المفتوح، ويعرض الحالة والطاقة الموفّرة المقدّرة على شاشة OLED.',
  },
  platform: 'ESP32-WROOM-32E · DHT22 + PIR + Door Reed + OLED 0x3C',
  voltage: '3.3V Logic · PIR/relay on 5V with 3.3V-safe signals',
  durationHours: 10,
  imageUrl: '/src/assets/images/gulf_smart_cooling_1796537283496.jpg',
  schematicBadge: 'DHT 4 · PIR 27 · DOOR 13 · RELAY 26 · I2C 21/22',
  bom: [
    'ESP32-WROOM-32E DevKit',
    'DHT22 / AM2302 (10kΩ pull-up to 3V3)',
    'HC-SR501 PIR (5V supply, 3.3V output)',
    'Magnetic door reed switch + magnet on the door frame',
    '0.96" SSD1306 OLED, I2C 0x3C',
    '3.3V-trigger relay module (or 5V module via 2N2222 + 1kΩ)',
    '12V DC fan / "AC-enable" indicator lamp as the safe classroom load',
  ],
  wiringTable: [
    { componentPin: 'DHT22 DATA', boardPin: 'GPIO4', railOrSignal: '3V3 · 10kΩ pull-up', note: { en: 'Power the DHT22 from 3V3 so its data line never exceeds 3.3V.', ar: 'غذِّ DHT22 من 3V3 حتى لا يتجاوز خط البيانات 3.3V.' } },
    { componentPin: 'PIR OUT', boardPin: 'GPIO27', railOrSignal: 'HC-SR501 OUT = 3.3V', note: { en: 'Module VCC is 5V but its output is 3.3V — safe. Set the jumper to "H" (retrigger).', ar: 'يتغذى المستشعر بـ 5V لكن خرجه 3.3V — آمن. اضبط الجسر على "H" لإعادة التشغيل.' } },
    { componentPin: 'Door reed switch', boardPin: 'GPIO13 ↔ GND', railOrSignal: 'INPUT_PULLUP · LOW = closed', note: { en: 'Door closed = magnet near = LOW. Door open or cut wire = HIGH → cooling pauses after a 30 s grace.', ar: 'باب مغلق = مغناطيس قريب = LOW. فتح الباب أو قطع السلك = HIGH → يتوقف التبريد بعد مهلة 30 ثانية.' } },
    { componentPin: 'OLED SDA / SCL', boardPin: 'GPIO21 / GPIO22', railOrSignal: 'I2C 400 kHz · 3V3', note: { en: 'Run an I2C scanner first; some modules are 0x3D.', ar: 'شغّل ماسح I2C أولاً؛ بعض الشاشات عنوانها 0x3D.' } },
    { componentPin: 'Relay IN', boardPin: 'GPIO26', railOrSignal: 'ACTIVE-HIGH (3.3V module)', note: { en: '5V active-LOW modules may never fully switch OFF from a 3.3V pin — use a 3.3V module or a transistor.', ar: 'وحدات 5V منخفضة التفعيل قد لا تنطفئ تماماً من منفذ 3.3V — استخدم وحدة 3.3V أو ترانزستور.' } },
  ],
  starterCode: `// Signature Series · Zero-Waste Smart Classroom HVAC & Occupancy Optimizer (ESP32)
#include <DHT.h>
#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>

const int PIN_DHT = 4, PIN_PIR = 27, PIN_DOOR = 13, PIN_RELAY = 26;
const float COMFORT_C = 24.0, SETBACK_C = 27.0, BAND_C = 0.8;
const unsigned long SETBACK_AFTER_MS = 120000UL;   // non-blocking 2-minute setback timer
const unsigned long DOOR_GRACE_MS    = 30000UL;    // short door openings are OK
const float AC_KW = 2.5;                           // nameplate of the classroom split unit

DHT dht(PIN_DHT, DHT22);
Adafruit_SSD1306 oled(128, 64, &Wire, -1);

float tempC = NAN, rh = NAN, heatIdx = NAN;
bool cooling = false;
unsigned long lastMotion = 0, doorOpenedAt = 0, lastDht = 0, lastUi = 0, lastTick = 0;
unsigned long savedMs = 0;                         // time the AC was held off by the optimizer
const char* mode = "BOOT";

void setup() {
  Serial.begin(115200);
  pinMode(PIN_PIR, INPUT);
  pinMode(PIN_DOOR, INPUT_PULLUP);
  pinMode(PIN_RELAY, OUTPUT);
  digitalWrite(PIN_RELAY, LOW);
  dht.begin();
  if (!oled.begin(SSD1306_SWITCHCAPVCC, 0x3C)) Serial.println("OLED not found");
}

void loop() {
  unsigned long now = millis();
  if (digitalRead(PIN_PIR) == HIGH) lastMotion = now;
  bool occupied = (lastMotion != 0) && (now - lastMotion < SETBACK_AFTER_MS);

  bool doorOpen = digitalRead(PIN_DOOR) == HIGH;
  if (!doorOpen) doorOpenedAt = 0;
  else if (doorOpenedAt == 0) doorOpenedAt = now;
  bool doorLock = doorOpen && (now - doorOpenedAt > DOOR_GRACE_MS);

  if (now - lastDht >= 2500) {
    lastDht = now;
    float t = dht.readTemperature(), h = dht.readHumidity();
    if (!isnan(t) && !isnan(h)) { tempC = t; rh = h; heatIdx = dht.computeHeatIndex(t, h, false); }
  }

  float setpoint = occupied ? COMFORT_C : SETBACK_C;
  bool wouldCoolAtComfort = !isnan(tempC) && tempC > COMFORT_C;
  if (doorLock)          { cooling = false; mode = "DOOR OPEN"; }
  else if (isnan(tempC)) { mode = "SENSOR?"; }                 // hold last state
  else {
    if (!cooling && tempC > setpoint + BAND_C) cooling = true;
    if (cooling && tempC < setpoint - BAND_C)  cooling = false;
    mode = occupied ? "COMFORT" : "SETBACK";
  }
  digitalWrite(PIN_RELAY, cooling ? HIGH : LOW);

  // Energy-savings estimate: time the AC is OFF only because of the optimizer
  if (now - lastTick >= 1000) {
    if (!cooling && wouldCoolAtComfort) savedMs += now - lastTick;
    lastTick = now;
  }
  float savedKwh = AC_KW * (savedMs / 3600000.0);

  if (now - lastUi >= 1000) {
    lastUi = now;
    oled.clearDisplay(); oled.setTextColor(SSD1306_WHITE);
    oled.setTextSize(1); oled.setCursor(0, 0);  oled.printf("Mode: %s", mode);
    oled.setTextSize(2); oled.setCursor(0, 12); oled.printf("%.1fC", tempC);
    oled.setTextSize(1); oled.setCursor(0, 32); oled.printf("RH %.0f%%  HI %.1fC", rh, heatIdx);
    oled.setCursor(0, 42); oled.printf("Set %.0fC AC %s", setpoint, cooling ? "ON" : "OFF");
    oled.setCursor(0, 53); oled.printf("Saved %.2f kWh", savedKwh);
    oled.display();
    Serial.printf("{\\"t\\":%.1f,\\"rh\\":%.0f,\\"occ\\":%d,\\"door\\":%d,\\"ac\\":%d,\\"kwh_saved\\":%.3f}\\n",
                  tempC, rh, occupied, doorOpen, cooling, savedKwh);
  }
}`,
  physicsFocus: {
    title: { en: 'Sensible heat load & setpoint setback', ar: 'الحمل الحراري المحسوس ورفع نقطة الضبط' },
    formula: 'Q = U·A·ΔT   ·   E_saved ≈ P_AC × t_off',
    explanation: {
      en: 'Heat leaking through walls and glass is proportional to the indoor–outdoor temperature difference. On a 45 °C day, raising an empty room from 24 °C to 27 °C cuts ΔT from 21 to 18 K — about a 14 % lower conduction load — and every hour the compressor stays off saves roughly its rated power in kWh.',
      ar: 'تسرّب الحرارة عبر الجدران والزجاج يتناسب مع فرق الحرارة بين الداخل والخارج. في يوم حرارته 45 °C، رفع الفصل الفارغ من 24 إلى 27 °C يخفض ΔT من 21 إلى 18 K — أي حمل توصيل أقل بنحو 14% — وكل ساعة يتوقف فيها الضاغط توفّر تقريباً قدرته المقننة بالكيلوواط ساعة.',
    },
  },
  realityChecks: [
    { en: 'A PIR sees motion, not presence: students sitting still in an exam can look "vacant" after 2 minutes. Test during a quiet lesson, and consider a CO₂ sensor as a level-4 extension.', ar: 'مستشعر PIR يرى الحركة لا الوجود: الطلاب الساكنون في الامتحان قد يبدون "غائبين" بعد دقيقتين. اختبر خلال حصة هادئة، وفكّر بمجس CO₂ كتوسعة للمستوى 4.' },
    { en: 'Never wire into the real AC unit or mains. Switch a 12V fan or an indicator lamp that represents the "AC-enable" signal.', ar: 'لا توصل أبداً بالمكيّف الحقيقي أو الكهرباء المنزلية. شغّل مروحة 12V أو مصباح مؤشر يمثل إشارة "تفعيل المكيّف".' },
    { en: 'Mount the DHT22 away from the AC outlet and sunny windows, or the controller will short-cycle on false readings.', ar: 'ثبّت DHT22 بعيداً عن مخرج المكيّف والنوافذ المشمسة، وإلا سيتشغل المتحكم ويتوقف بسرعة بسبب قراءات خاطئة.' },
  ],
  rubric: rubric(
    ['Relay follows a single temperature threshold only.', 'يتبع المرحّل عتبة حرارة واحدة فقط.'],
    ['Adds PIR occupancy but toggles instantly and ignores the door.', 'يضيف إشغال PIR لكنه يتبدل فوراً ويتجاهل الباب.'],
    ['Comfort/setback setpoints with hysteresis, 2-minute millis() setback timer, door grace lock, OLED status and kWh-saved estimate, 3.3V-safe relay drive.', 'نقطتا ضبط راحة/توفير مع تخلف، ومؤقت توفير دقيقتين عبر millis()، وقفل الباب مع مهلة، وعرض OLED مع تقدير الطاقة الموفّرة، وتشغيل مرحّل آمن على 3.3V.'],
    ['Logs a week of relay on-time vs a fixed-schedule baseline and presents measured kWh saved to school leadership.', 'يسجّل زمن تشغيل المرحّل لأسبوع مقابل جدول ثابت ويعرض الكيلوواط ساعة الموفّرة المقاسة على إدارة المدرسة.'],
  ),
};

/* ------------------------------------------------------------------ */
/* 4 · Solar Wadi Flash-Flood & Rooftop Tank Telemetry Node            */
/* ------------------------------------------------------------------ */
const tankWadiGauge: GulfProject = {
  id: 'sig-tank-wadi-gauge',
  category: 'water',
  level: 4,
  signature: true,
  gradeBand: GRADE_BAND,
  linkedLessonId: 'L4-04',
  title: {
    en: 'Connected Rooftop Water-Tank & Wadi Flood Gauge',
    ar: 'مقياس خزان السطح المتصل ومنسوب الوادي',
  },
  gulfContext: {
    en: 'Rooftop tanks & flash floods in Oman’s wadis',
    ar: 'خزانات الأسطح والفيضانات المفاجئة في أودية عُمان',
  },
  gulfProblem: {
    en: 'Families discover an empty rooftop tank only when the tap runs dry, and wadi crossings flood within minutes after mountain storms. One solar ESP32 node — mounted over a tank or a wadi culvert — sleeps between readings, measures water level ultrasonically, tracks rate-of-rise in cm/min, sounds a local siren and pushes MQTT alerts to a student-built MIT App Inventor phone app.',
    ar: 'تكتشف الأسر فراغ خزان السطح فقط عندما ينقطع الماء، وتغمر المياه معابر الأودية خلال دقائق بعد عواصف الجبال. عقدة ESP32 شمسية واحدة — فوق خزان أو عبّارة وادٍ — تنام بين القراءات، وتقيس المنسوب بالموجات فوق الصوتية، وتتابع معدل الارتفاع بوحدة cm/min، وتطلق صفارة محلية وترسل تنبيهات MQTT إلى تطبيق هاتف يصممه الطلاب بـ MIT App Inventor.',
  },
  summary: {
    en: 'HC-SR04 ECHO is level-shifted through a 1kΩ/2kΩ divider to ESP32 GPIO19. The node wakes from Deep Sleep every 60 s, keeps the previous level in RTC memory to compute rate-of-rise, connects to Wi-Fi only to report or alert, and drives a local siren during a surge.',
    ar: 'يُخفَّض جهد ECHO من HC-SR04 عبر مقسم 1kΩ/2kΩ إلى GPIO19 في ESP32. تستيقظ العقدة من النوم العميق كل 60 ثانية، وتحفظ المنسوب السابق في ذاكرة RTC لحساب معدل الارتفاع، وتتصل بـ Wi-Fi فقط للإبلاغ أو التنبيه، وتشغّل صفارة محلية عند ارتفاع المياه.',
  },
  platform: 'ESP32-WROOM-32E · HC-SR04 + Deep Sleep + MQTT + App Inventor',
  voltage: '3.3V Logic · HC-SR04 on 5V · 1kΩ/2kΩ ECHO divider · Solar Li-ion',
  durationHours: 12,
  imageUrl: '/src/assets/images/gulf_water_desal_1796537285850.jpg',
  schematicBadge: 'TRIG 18 · ECHO 19 (1k/2k) · SIREN 23 · SENSOR PWR 25 · MQTT',
  bom: [
    'ESP32-WROOM-32E DevKit (or a low-quiescent board for true µA sleep)',
    'HC-SR04 ultrasonic sensor (5V) — or waterproof JSN-SR04T for outdoor wadi use',
    '1kΩ + 2kΩ resistors (ECHO level shift)',
    'Logic-level P-MOSFET or load switch to cut sensor power during sleep',
    'Siren/buzzer via 2N2222 + 1kΩ (local alarm)',
    '6V solar panel + TP4056/CN3791 charger + 18650 Li-ion cell',
    'IP65 enclosure, cable gland, sun shade',
    'MQTT broker + Android phone with MIT App Inventor and an MQTT extension',
  ],
  wiringTable: [
    { componentPin: 'HC-SR04 VCC / GND', boardPin: '5V (switched) / GND', railOrSignal: '5V', note: { en: 'The classic HC-SR04 needs 5V. Switch its power off during Deep Sleep or it drains the battery.', ar: 'يحتاج HC-SR04 التقليدي إلى 5V. افصل تغذيته أثناء النوم العميق وإلا استنزف البطارية.' } },
    { componentPin: 'Sensor power switch gate', boardPin: 'GPIO25', railOrSignal: 'HIGH = sensor ON', note: { en: 'Firmware powers the sensor for ~60 ms per wake.', ar: 'يغذّي البرنامج المستشعر نحو 60 ms في كل استيقاظ.' } },
    { componentPin: 'HC-SR04 TRIG', boardPin: 'GPIO18', railOrSignal: '3.3V pulse ≥ 10 µs', note: { en: '3.3V is above the sensor’s HIGH threshold — no shifting needed on TRIG.', ar: 'جهد 3.3V أعلى من عتبة HIGH للمستشعر — لا حاجة لتحويل خط TRIG.' } },
    { componentPin: 'HC-SR04 ECHO → 1kΩ → node', boardPin: 'GPIO19 (node)', railOrSignal: '5V → 3.33V', note: { en: 'node → 2kΩ → GND. Vout = 5 × 2k/(1k+2k) = 3.33V. Direct 5V will damage the ESP32 over time.', ar: 'العقدة → 2kΩ → GND. ‏Vout = 5 × 2k/(1k+2k) = 3.33V. جهد 5V المباشر يتلف ESP32 مع الوقت.' } },
    { componentPin: 'Siren driver base (1kΩ)', boardPin: 'GPIO23', railOrSignal: 'NPN low-side switch', note: { en: 'The siren runs from the battery through the transistor, never from the GPIO.', ar: 'تعمل الصفارة من البطارية عبر الترانزستور وليس من المنفذ مباشرة.' } },
  ],
  starterCode: `// Signature Series · Solar Wadi Flash-Flood & Rooftop Tank Telemetry Node
// ESP32 Deep Sleep + RTC memory rate-of-rise + MQTT alerts + local siren
#include <WiFi.h>
#include <PubSubClient.h>
#include "secrets.h"   // WIFI_SSID, WIFI_PASS, MQTT_HOST — keep out of Git!

const int PIN_TRIG = 18, PIN_ECHO = 19, PIN_SIREN = 23, PIN_SENSOR_PWR = 25;
const uint64_t SLEEP_US          = 60ULL * 1000000ULL;  // wake every 60 s
const int   REPORT_EVERY_WAKES   = 10;                  // routine report every 10 min
const float SENSOR_TO_BOTTOM_CM  = 150.0;               // mount height above tank floor / wadi bed
const float FULL_GAP_CM          = 20.0;
const float LOW_ALERT_PCT        = 20.0;
const float RISE_ALERT_CM_MIN    = 5.0;                 // flash-flood rate-of-rise trigger
const float AIR_TEMP_C           = 35.0;                // replace with a DHT22 reading

RTC_DATA_ATTR float lastLevelCm = NAN;   // survives Deep Sleep
RTC_DATA_ATTR int   wakeCount   = 0;
RTC_DATA_ATTR bool  wasLow      = false;

WiFiClient net;
PubSubClient mqtt(net);
const char* TOPIC_STATE = "gulfstem/school1/tank1/state";
const char* TOPIC_ALERT = "gulfstem/school1/tank1/alert";

float readDistanceCm() {
  digitalWrite(PIN_TRIG, LOW);  delayMicroseconds(2);
  digitalWrite(PIN_TRIG, HIGH); delayMicroseconds(10);
  digitalWrite(PIN_TRIG, LOW);
  unsigned long us = pulseIn(PIN_ECHO, HIGH, 30000UL);   // 30 ms ≈ 5 m timeout
  if (us == 0) return NAN;
  float v = 331.3 + 0.606 * AIR_TEMP_C;                  // m/s, temperature-compensated
  return (us * 1e-6f * v * 100.0f) / 2.0f;               // round trip → one way, cm
}

bool publishAll(const char* stateJson, const char* alert) {
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASS);
  unsigned long t0 = millis();
  while (WiFi.status() != WL_CONNECTED && millis() - t0 < 8000) delay(100);
  if (WiFi.status() != WL_CONNECTED) return false;
  mqtt.setServer(MQTT_HOST, 1883);
  if (!mqtt.connect("gulfstem-tank1")) return false;
  mqtt.publish(TOPIC_STATE, stateJson, true);            // retained: app shows last value
  if (alert) mqtt.publish(TOPIC_ALERT, alert);
  mqtt.loop();
  delay(100);
  mqtt.disconnect();
  return true;
}

void setup() {
  Serial.begin(115200);
  pinMode(PIN_TRIG, OUTPUT); pinMode(PIN_ECHO, INPUT);
  pinMode(PIN_SIREN, OUTPUT); pinMode(PIN_SENSOR_PWR, OUTPUT);
  wakeCount++;

  digitalWrite(PIN_SENSOR_PWR, HIGH); delay(60);         // power up the ranger
  float gap = readDistanceCm();
  digitalWrite(PIN_SENSOR_PWR, LOW);

  if (!isnan(gap)) {
    float levelCm = SENSOR_TO_BOTTOM_CM - gap;
    float pct = constrain((levelCm / (SENSOR_TO_BOTTOM_CM - FULL_GAP_CM)) * 100.0f, 0.0f, 100.0f);
    float riseCmMin = isnan(lastLevelCm) ? 0 : (levelCm - lastLevelCm) / (SLEEP_US / 60e6);
    lastLevelCm = levelCm;

    bool surge = riseCmMin >= RISE_ALERT_CM_MIN;
    bool low = pct < LOW_ALERT_PCT;
    const char* alert = surge ? "WADI_RISING_FAST" : (low && !wasLow) ? "TANK_LOW" : nullptr;
    wasLow = low;

    if (surge) { digitalWrite(PIN_SIREN, HIGH); delay(3000); digitalWrite(PIN_SIREN, LOW); }

    char json[112];
    snprintf(json, sizeof(json), "{\\"level_cm\\":%.1f,\\"pct\\":%.0f,\\"rise_cm_min\\":%.1f,\\"wake\\":%d}",
             levelCm, pct, riseCmMin, wakeCount);
    Serial.println(json);

    if (alert || wakeCount % REPORT_EVERY_WAKES == 0) publishAll(json, alert);  // Wi-Fi only when needed
  }

  esp_sleep_enable_timer_wakeup(SLEEP_US);
  esp_deep_sleep_start();                                // loop() never runs
}

void loop() {}`,
  physicsFocus: {
    title: { en: 'Time-of-flight, sound speed & energy budget', ar: 'زمن الطيران وسرعة الصوت وميزانية الطاقة' },
    formula: 'd = v·t / 2   ·   v ≈ 331.3 + 0.606·T   ·   I_avg = Σ(I·t) / T_cycle',
    explanation: {
      en: 'Sound travels ≈ 343 m/s at 20 °C but ≈ 359 m/s at 45 °C on a Gulf rooftop — ignoring temperature gives a ≈ 4.5 % (≈ 7 cm) error on a 1.5 m tank. Battery life depends on average current: a few seconds awake per minute plus microamp sleep lets a small solar cell run the node through the night.',
      ar: 'ينتقل الصوت بنحو 343 m/s عند 20 °C لكن بنحو 359 m/s عند 45 °C على سطح خليجي — تجاهل الحرارة يسبب خطأ ≈ 4.5% (نحو 7 cm) في خزان ارتفاعه 1.5 m. عمر البطارية يعتمد على متوسط التيار: ثوانٍ قليلة من الاستيقاظ كل دقيقة مع نوم بالميكروأمبير تتيح للوح شمسي صغير تشغيل العقدة طوال الليل.',
    },
  },
  realityChecks: [
    { en: 'Never feed the HC-SR04 5V ECHO directly into an ESP32 pin — always the 1kΩ/2kΩ divider (or a level shifter).', ar: 'لا تُدخل مخرج ECHO بجهد 5V مباشرة إلى ESP32 — استخدم دائماً المقسم 1kΩ/2kΩ أو محوّل مستويات.' },
    { en: 'Dev boards with USB chips and LEDs draw milliamps even in Deep Sleep — measure your real sleep current before trusting a battery-life estimate.', ar: 'لوحات التطوير ذات شرائح USB والمصابيح تسحب مللي أمبيرات حتى في النوم العميق — قِس تيار النوم الفعلي قبل الوثوق بتقدير عمر البطارية.' },
    { en: 'A school wadi gauge is an educational early-warning demo, not an official flood warning — always follow Oman civil-defence alerts.', ar: 'مقياس الوادي المدرسي نموذج تعليمي للإنذار المبكر وليس تحذيراً رسمياً — اتبع دائماً تنبيهات الدفاع المدني في عُمان.' },
    { en: 'Keep Wi-Fi and MQTT credentials in secrets.h and add it to .gitignore before pushing to GitHub.', ar: 'احفظ بيانات Wi-Fi و MQTT في secrets.h وأضفه إلى .gitignore قبل الرفع إلى GitHub.' },
  ],
  rubric: rubric(
    ['Prints raw distance on the Serial Monitor only.', 'يطبع المسافة الخام على الشاشة التسلسلية فقط.'],
    ['Converts to level % with the 1kΩ/2kΩ divider, but stays awake and has no alerts.', 'يحوّل إلى نسبة منسوب مع المقسم 1kΩ/2kΩ لكنه يبقى مستيقظاً ودون تنبيهات.'],
    ['Deep Sleep with RTC-memory rate-of-rise, temperature-compensated level, siren + MQTT alerts, secrets kept out of code.', 'نوم عميق مع حساب معدل الارتفاع من ذاكرة RTC، ومنسوب مصحح حرارياً، وصفارة وتنبيهات MQTT، وإبعاد الأسرار عن الشيفرة.'],
    ['Working App Inventor app with live gauge and push alerts, measured battery-life budget, and field validation against a measuring stick.', 'تطبيق App Inventor يعمل بمؤشر حي وتنبيهات فورية، وميزانية عمر بطارية مقاسة، وتحقق ميداني مقابل مسطرة قياس.'],
  ),
};

/* ------------------------------------------------------------------ */
/* 5 · ROS-Inspired Autonomous Inspection Rover                         */
/* ------------------------------------------------------------------ */
const rosRover: GulfProject = {
  id: 'sig-ros-inspection-rover',
  category: 'robotics',
  level: 4,
  signature: true,
  gradeBand: GRADE_BAND,
  title: {
    en: 'ROS-Inspired Autonomous Inspection Rover',
    ar: 'روبوت الفحص الذاتي المستوحى من ROS',
  },
  gulfContext: {
    en: 'Inspecting pipelines, falaj channels & solar rows',
    ar: 'فحص خطوط الأنابيب وقنوات الأفلاج وصفوف الألواح الشمسية',
  },
  gulfProblem: {
    en: 'Gulf industry relies on robots to inspect long, hot, repetitive corridors — pipeline racks, PV rows, and narrow falaj channels. Students rebuild the core ROS ideas (topics, cmd_vel, a dead-man watchdog, bag logging) with an Arduino base and a Python "node" on a laptop.',
    ar: 'تعتمد صناعات الخليج على الروبوتات لفحص ممرات طويلة وحارة ومتكررة — حوامل الأنابيب وصفوف الألواح الشمسية وقنوات الأفلاج الضيقة. يعيد الطلاب بناء أفكار ROS الأساسية (المواضيع، cmd_vel، مؤقت الحماية، تسجيل البيانات) بقاعدة Arduino و"عقدة" Python على الحاسوب.',
  },
  summary: {
    en: 'Arduino Uno + L298N differential drive subscribes to /cmd_vel over USB serial, publishes /range from an HC-SR04, auto-brakes below 20 cm and stops if commands go silent for 500 ms. A Python node runs teleop or an autonomous patrol and records a CSV "rosbag".',
    ar: 'قاعدة Arduino Uno مع L298N بقيادة تفاضلية تستقبل /cmd_vel عبر المنفذ التسلسلي، وتنشر /range من HC-SR04، وتكبح تلقائياً تحت 20 cm، وتتوقف إذا انقطعت الأوامر 500 ms. وتشغّل عقدة Python التحكم اليدوي أو دورية ذاتية وتسجل "rosbag" بصيغة CSV.',
  },
  platform: 'Arduino Uno · L298N + HC-SR04 + Python 3 (pyserial)',
  voltage: '5V Logic · 7.4V motor pack · Shared GND',
  durationHours: 14,
  imageUrl: '/src/assets/images/gulf_robotics_rover_1796537287273.jpg',
  schematicBadge: 'ENA 5 · ENB 6 · IN 7/8/9/10 · TRIG 3 · ECHO 4',
  bom: [
    'Arduino Uno R3 + USB cable (tether) or HC-05 Bluetooth (extension)',
    'L298N dual H-bridge',
    '2WD/4WD chassis with TT gear motors',
    'HC-SR04 ultrasonic sensor (front)',
    '2S 7.4V Li-ion pack + switch + 3A fuse',
    'Laptop with Python 3 + pyserial',
  ],
  wiringTable: [
    { componentPin: 'L298N ENA / ENB', boardPin: 'D5 / D6', railOrSignal: 'PWM (980 Hz)', note: { en: 'Remove both EN jumpers to enable speed control.', ar: 'أزل جسري EN لتفعيل التحكم بالسرعة.' } },
    { componentPin: 'L298N IN1 / IN2 / IN3 / IN4', boardPin: 'D7 / D8 / D9 / D10', railOrSignal: '5V logic', note: { en: 'Direction pins only — no PWM needed here.', ar: 'منافذ الاتجاه فقط — لا حاجة لـ PWM هنا.' } },
    { componentPin: 'L298N 12V / GND', boardPin: '7.4V pack (+) / common GND', railOrSignal: 'Motor rail', note: { en: 'Uno GND must join the L298N GND or direction signals float.', ar: 'يجب ربط GND في Uno مع GND في L298N وإلا تطفو إشارات الاتجاه.' } },
    { componentPin: 'HC-SR04 TRIG / ECHO', boardPin: 'D3 / D4', railOrSignal: '5V (Uno-native)', note: { en: 'Safe at 5V on the Uno — no divider needed (unlike ESP32).', ar: 'آمن بجهد 5V على Uno — لا حاجة لمقسم (بخلاف ESP32).' } },
  ],
  starterCode: `// Signature Series · ROS-Inspired Inspection Rover — Arduino base node
// Subscribes:  CMD,<linear -100..100>,<angular -100..100>   (/cmd_vel)
// Publishes:   RANGE,<cm>   every 100 ms                     (/range)
//              STATE,<lin>,<ang>,<estop>                     (/status)
const int ENA = 5, IN1 = 7, IN2 = 8, ENB = 6, IN3 = 9, IN4 = 10;
const int TRIG = 3, ECHO = 4;
const unsigned long WATCHDOG_MS = 500;   // dead-man: stop if commands go quiet
const float STOP_CM = 20.0;

int cmdLin = 0, cmdAng = 0;
bool estop = false;
float rangeCm = 400;
unsigned long lastCmd = 0, lastPub = 0;
String rx;

void driveSide(int en, int a, int b, int speed) {
  speed = constrain(speed, -100, 100);
  digitalWrite(a, speed > 0);
  digitalWrite(b, speed < 0);
  analogWrite(en, map(abs(speed), 0, 100, 0, 255));
}

void applyDrive(int lin, int ang) {
  if (lin > 0 && rangeCm < STOP_CM) lin = 0;       // collision guard (forward only)
  driveSide(ENA, IN1, IN2, lin - ang);              // left wheel
  driveSide(ENB, IN3, IN4, lin + ang);              // right wheel
}

float readRangeCm() {
  digitalWrite(TRIG, LOW); delayMicroseconds(2);
  digitalWrite(TRIG, HIGH); delayMicroseconds(10); digitalWrite(TRIG, LOW);
  unsigned long us = pulseIn(ECHO, HIGH, 25000UL);
  return us == 0 ? 400.0 : us * 0.0343 / 2.0;
}

void handleLine(const String& line) {
  if (line.startsWith("CMD,")) {
    int c = line.indexOf(',', 4);
    if (c < 0) return;
    cmdLin = line.substring(4, c).toInt();
    cmdAng = line.substring(c + 1).toInt();
    lastCmd = millis();
    estop = false;
  } else if (line == "ESTOP") {
    estop = true;
  }
}

void setup() {
  int outs[] = {ENA, IN1, IN2, ENB, IN3, IN4, TRIG};
  for (int p : outs) pinMode(p, OUTPUT);
  pinMode(ECHO, INPUT);
  Serial.begin(115200);
  Serial.println("BOOT,rover_base");
}

void loop() {
  while (Serial.available()) {
    char ch = Serial.read();
    if (ch == '\\n') { rx.trim(); handleLine(rx); rx = ""; }
    else if (rx.length() < 32) rx += ch;
  }

  unsigned long now = millis();
  bool stale = now - lastCmd > WATCHDOG_MS;
  if (estop || stale) applyDrive(0, 0); else applyDrive(cmdLin, cmdAng);

  if (now - lastPub >= 100) {
    lastPub = now;
    rangeCm = readRangeCm();
    Serial.print("RANGE,"); Serial.println(rangeCm, 1);
    Serial.print("STATE,"); Serial.print(stale ? 0 : cmdLin); Serial.print(',');
    Serial.print(stale ? 0 : cmdAng); Serial.print(','); Serial.println(estop || stale ? 1 : 0);
  }
}`,
  companionCode: {
    language: 'python',
    title: { en: 'Python Teleop & Patrol Node (pyserial)', ar: 'عقدة Python للتحكم والدورية (pyserial)' },
    code: `#!/usr/bin/env python3
"""ROS-inspired laptop node for the Gulf inspection rover.
pip install pyserial    |    python rover_node.py --port COM6 --mode patrol
"""
import argparse, csv, threading, time
from datetime import datetime
import serial


class TopicBus:
    """Tiny publish/subscribe bus — the same idea as ROS topics."""
    def __init__(self):
        self.subs = {}

    def subscribe(self, topic, callback):
        self.subs.setdefault(topic, []).append(callback)

    def publish(self, topic, msg):
        for cb in self.subs.get(topic, []):
            cb(msg)


class RoverLink:
    def __init__(self, port, bus):
        self.ser = serial.Serial(port, 115200, timeout=0.2)
        time.sleep(2)
        self.bus, self.running = bus, True
        threading.Thread(target=self._rx, daemon=True).start()

    def _rx(self):
        while self.running:
            line = self.ser.readline().decode(errors="ignore").strip()
            parts = line.split(",")
            if parts[0] == "RANGE" and len(parts) == 2:
                self.bus.publish("/range", float(parts[1]))
            elif parts[0] == "STATE" and len(parts) == 4:
                self.bus.publish("/status", tuple(int(p) for p in parts[1:]))

    def cmd_vel(self, lin, ang):
        self.ser.write(f"CMD,{int(lin)},{int(ang)}\\n".encode())

    def estop(self):
        self.ser.write(b"ESTOP\\n")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--port", required=True)
    ap.add_argument("--mode", choices=["patrol", "teleop"], default="patrol")
    args = ap.parse_args()

    bus = TopicBus()
    latest = {"range": 400.0}
    bag = open(f"rosbag_{datetime.now():%H%M%S}.csv", "w", newline="")
    log = csv.writer(bag)
    log.writerow(["time", "topic", "value"])

    bus.subscribe("/range", lambda r: latest.update(range=r))
    bus.subscribe("/range", lambda r: log.writerow([time.time(), "/range", r]))
    bus.subscribe("/status", lambda s: log.writerow([time.time(), "/status", s]))

    rover = RoverLink(args.port, bus)
    print("Ctrl+C = emergency stop")
    try:
        if args.mode == "patrol":
            turning_until = 0.0
            while True:                                    # 10 Hz control loop
                r = latest["range"]
                if time.time() < turning_until:
                    rover.cmd_vel(0, 55)                   # rotate in place
                elif r < 40:
                    print(f"Obstacle at {r:.0f} cm → inspecting & turning")
                    turning_until = time.time() + 0.8
                else:
                    rover.cmd_vel(45, 0)                   # cruise
                time.sleep(0.1)
        else:
            keys = {"w": (60, 0), "s": (-50, 0), "a": (0, 60), "d": (0, -60), "x": (0, 0)}
            while True:
                k = input("w/a/s/d/x > ").strip().lower()
                lin, ang = keys.get(k, (0, 0))
                for _ in range(5):                         # keep watchdog fed ~0.5 s
                    rover.cmd_vel(lin, ang)
                    time.sleep(0.1)
    except KeyboardInterrupt:
        pass
    finally:
        rover.estop()
        rover.running = False
        bag.close()
        print("Stopped. Bag saved.")


if __name__ == "__main__":
    main()
`,
  },
  physicsFocus: {
    title: { en: 'Differential-drive kinematics', ar: 'حركيات القيادة التفاضلية' },
    formula: 'v_L = v − ω·b/2   ·   v_R = v + ω·b/2',
    explanation: {
      en: 'A two-wheel robot turns by giving each side a different speed. Linear speed v and angular speed ω (the ROS /cmd_vel pair) map directly to left/right wheel commands, with b the track width.',
      ar: 'يدور الروبوت ثنائي العجلات بإعطاء كل جانب سرعة مختلفة. السرعة الخطية v والزاوية ω (زوج /cmd_vel في ROS) تتحولان مباشرة إلى أوامر العجلتين اليسرى واليمنى، حيث b عرض المسار.',
    },
  },
  realityChecks: [
    { en: 'The 500 ms watchdog is the most important line in the sketch: if the USB cable snags or Python crashes, the rover must stop by itself.', ar: 'مؤقت الحماية 500 ms هو أهم سطر في البرنامج: إذا علق كابل USB أو تعطل Python يجب أن يتوقف الروبوت وحده.' },
    { en: 'HC-SR04 has a ≈ 15° cone and misses thin poles or angled surfaces — treat it as a bumper, not a map.', ar: 'لمستشعر HC-SR04 مخروط ≈ 15° وقد لا يرى الأعمدة الرفيعة أو الأسطح المائلة — اعتبره مصدّاً لا خريطة.' },
    { en: 'L298N loses ≈ 2V as heat; on a 7.4V pack the motors see ≈ 5.4V. Fuse the battery and let the heatsink breathe.', ar: 'يفقد L298N نحو 2V كحرارة؛ مع بطارية 7.4V يصل للمحركات ≈ 5.4V. ضع منصهراً للبطارية واترك المبدد الحراري مكشوفاً.' },
  ],
  rubric: rubric(
    ['Rover drives forward/back with delay() and no sensing.', 'يتحرك الروبوت للأمام والخلف بـ delay() دون استشعار.'],
    ['Obstacle avoidance on-board, but no host link or safety watchdog.', 'تجنّب العوائق على اللوحة، لكن دون ربط بالحاسوب أو مؤقت حماية.'],
    ['cmd_vel/range serial protocol, 500 ms dead-man watchdog, forward collision guard, Python patrol node with bag logging.', 'بروتوكول cmd_vel/range، ومؤقت حماية 500 ms، وحماية تصادم أمامية، وعقدة Python للدورية مع تسجيل البيانات.'],
    ['Adds wheel encoders for odometry and plots the patrol path from the bag; ports the node to real ROS 2 (rclpy) as an extension.', 'يضيف مشفرات العجلات لحساب المسار ويرسمه من السجل؛ وينقل العقدة إلى ROS 2 الحقيقي (rclpy) كتوسعة.'],
  ),
};

/* ------------------------------------------------------------------ */
/* 6 · 3D-Printed Smart Prosthetic / Robotic Arm Prototype              */
/* ------------------------------------------------------------------ */
const prostheticArm: GulfProject = {
  id: 'sig-prosthetic-arm',
  category: 'robotics',
  level: 4,
  signature: true,
  gradeBand: GRADE_BAND,
  title: {
    en: '3D-Printed Smart Prosthetic / Robotic Arm Prototype',
    ar: 'نموذج ذراع روبوتية / طرف صناعي ذكي مطبوع ثلاثي الأبعاد',
  },
  gulfContext: {
    en: 'Assistive technology & Omani/Gulf maker culture',
    ar: 'التقنيات المساعدة وثقافة المصنّعين في عُمان والخليج',
  },
  gulfProblem: {
    en: 'Commercial prosthetic hands are expensive and slow to resize for growing children. Students design a 2-link arm and force-sensing gripper in CAD, 3D-print it, and program inverse kinematics so the hand reaches a target point and grips gently without crushing objects.',
    ar: 'الأيدي الصناعية التجارية باهظة الثمن ويصعب تعديل مقاسها للأطفال في مرحلة النمو. يصمم الطلاب ذراعاً من وصلتين وقابضاً يستشعر القوة ببرامج CAD، ويطبعونها ثلاثياً، ويبرمجون الحركيات العكسية لتصل اليد إلى نقطة الهدف وتقبض برفق دون سحق الأجسام.',
  },
  summary: {
    en: 'Arduino Uno drives base, shoulder, elbow and gripper servos from an external 6V rail. Serial targets "X120 Y80" are solved with 2-link inverse kinematics, joints ease smoothly with millis(), and an FSR on the fingertip stops the gripper at a set force.',
    ar: 'يشغّل Arduino Uno محركات القاعدة والكتف والمرفق والقابض من خط 6V خارجي. تُحل الأهداف التسلسلية "X120 Y80" بالحركيات العكسية لوصلتين، وتتحرك المفاصل بسلاسة عبر millis()، ويوقف مستشعر القوة FSR في طرف الإصبع القابض عند قوة محددة.',
  },
  platform: 'Arduino Uno · 4× SG90/MG90S + FSR · Tinkercad/Fusion CAD',
  voltage: '5V Logic · External 6V 3A servo rail · Shared GND',
  durationHours: 16,
  schematicBadge: 'SERVO 3/5/6/9 · FSR A0 · L1 = L2 = 80 mm',
  bom: [
    'Arduino Uno R3',
    '3× MG90S metal-gear servos (base, shoulder, elbow) + 1× SG90 (gripper)',
    'FSR-402 force sensor + 10kΩ resistor (divider on A0)',
    '6V 3A regulated supply (or 5V 3A buck) + 1000µF capacitor on the servo rail',
    'PLA/PETG filament — links L1 = L2 = 80 mm, printed at 25–30 % infill',
    'M2/M3 screws, servo horns, 608 bearing for the base (optional)',
  ],
  wiringTable: [
    { componentPin: 'Base / Shoulder / Elbow / Gripper signal', boardPin: 'D3 / D5 / D6 / D9', railOrSignal: '50 Hz servo PWM', note: { en: 'The Servo library uses Timer1 — analogWrite() on D9/D10 is disabled while servos are attached.', ar: 'تستخدم مكتبة Servo المؤقت Timer1 — يتعطل analogWrite() على D9/D10 أثناء ربط المحركات.' } },
    { componentPin: 'Servo red (+) / brown (−)', boardPin: '6V rail / common GND', railOrSignal: 'External supply', note: { en: 'Four servos can stall at > 2.5A together. Never power them from the Uno 5V pin.', ar: 'قد تسحب أربعة محركات معاً أكثر من 2.5A عند التوقف. لا تغذّها أبداً من منفذ 5V في Uno.' } },
    { componentPin: 'FSR → 5V; FSR node → 10kΩ → GND', boardPin: 'A0', railOrSignal: 'Voltage divider', note: { en: 'More force → lower FSR resistance → higher A0 voltage.', ar: 'قوة أكبر → مقاومة FSR أقل → جهد أعلى على A0.' } },
  ],
  starterCode: `// Signature Series · 3D-Printed Smart Prosthetic / Robotic Arm (2-link IK)
#include <Servo.h>
#include <math.h>

const float L1 = 80.0, L2 = 80.0;              // link lengths in mm (match your CAD!)
const int PIN_BASE = 3, PIN_SHOULDER = 5, PIN_ELBOW = 6, PIN_GRIP = 9, PIN_FSR = A0;
const int SHOULDER_OFFSET = 0, ELBOW_OFFSET = 0;    // degrees: calibrate horn mounting
const int GRIP_OPEN = 20, GRIP_CLOSED = 110, GRIP_FORCE_LIMIT = 550;   // FSR ADC counts

Servo base, shoulder, elbow, grip;
float cur[3] = {90, 90, 90}, target[3] = {90, 90, 90};
int gripPos = GRIP_OPEN;
bool closing = false;
unsigned long lastStep = 0, lastGrip = 0;
String rx;

// Inverse kinematics: (x, y) in the arm plane → shoulder & elbow angles (degrees)
bool solveIK(float x, float y, float& thShoulder, float& thElbow) {
  float d2 = x * x + y * y;
  float c2 = (d2 - L1 * L1 - L2 * L2) / (2 * L1 * L2);
  if (c2 < -1.0 || c2 > 1.0) return false;      // target out of reach
  float t2 = acos(c2);                           // elbow-down solution
  float t1 = atan2(y, x) - atan2(L2 * sin(t2), L1 + L2 * cos(t2));
  thShoulder = degrees(t1);
  thElbow = degrees(t2);
  return true;
}

void handle(String cmd) {
  cmd.toUpperCase();
  if (cmd.startsWith("X")) {                      // "X120 Y80" or "X120 Y80 B45"
    int yi = cmd.indexOf('Y'), bi = cmd.indexOf('B');
    if (yi < 0) return;
    float x = cmd.substring(1, yi).toFloat();
    float y = cmd.substring(yi + 1, bi < 0 ? cmd.length() : bi).toFloat();
    float s, e;
    if (!solveIK(x, y, s, e)) { Serial.println("ERR unreachable"); return; }
    target[1] = constrain(s + SHOULDER_OFFSET, 0, 180);
    target[2] = constrain(e + ELBOW_OFFSET, 0, 180);
    if (bi > 0) target[0] = constrain(cmd.substring(bi + 1).toFloat(), 0, 180);
    Serial.print("OK shoulder="); Serial.print(target[1]); Serial.print(" elbow="); Serial.println(target[2]);
  } else if (cmd == "GRIP") { closing = true; }
  else if (cmd == "OPEN") { closing = false; gripPos = GRIP_OPEN; grip.write(gripPos); }
}

void setup() {
  Serial.begin(115200);
  base.attach(PIN_BASE); shoulder.attach(PIN_SHOULDER); elbow.attach(PIN_ELBOW); grip.attach(PIN_GRIP);
  base.write(90); shoulder.write(90); elbow.write(90); grip.write(GRIP_OPEN);
  Serial.println("Arm ready: send X<mm> Y<mm> [B<deg>], GRIP, OPEN");
}

void loop() {
  while (Serial.available()) {
    char c = Serial.read();
    if (c == '\\n') { rx.trim(); handle(rx); rx = ""; } else if (rx.length() < 32) rx += c;
  }

  unsigned long now = millis();
  if (now - lastStep >= 15) {                     // ease every joint 1° per 15 ms
    lastStep = now;
    Servo* joints[3] = {&base, &shoulder, &elbow};
    for (int i = 0; i < 3; i++) {
      if (fabs(target[i] - cur[i]) >= 1) cur[i] += (target[i] > cur[i]) ? 1 : -1;
      joints[i]->write((int)cur[i]);
    }
  }

  if (closing && now - lastGrip >= 25) {          // close until force limit
    lastGrip = now;
    int force = analogRead(PIN_FSR);
    if (force >= GRIP_FORCE_LIMIT || gripPos >= GRIP_CLOSED) {
      closing = false;
      Serial.print("GRIP HOLD force="); Serial.println(force);
    } else {
      grip.write(++gripPos);
    }
  }
}`,
  physicsFocus: {
    title: { en: 'Inverse kinematics & servo torque', ar: 'الحركيات العكسية وعزم المحرك' },
    formula: 'cos θ₂ = (x² + y² − L₁² − L₂²) / (2·L₁·L₂)   ·   τ = m·g·r',
    explanation: {
      en: 'The law of cosines turns a target point into joint angles. Torque grows with lever arm: a 50 g object held 160 mm from the shoulder needs ≈ 0.08 N·m (≈ 0.8 kg·cm) before the arm’s own weight — size servos and print lighter links accordingly.',
      ar: 'يحوّل قانون جيب التمام نقطة الهدف إلى زوايا المفاصل. يزداد العزم مع طول الذراع: جسم كتلته 50 g على بعد 160 mm من الكتف يحتاج ≈ 0.08 N·m (≈ 0.8 kg·cm) قبل وزن الذراع نفسها — اختر المحركات واطبع وصلات أخف وفق ذلك.',
    },
  },
  realityChecks: [
    { en: 'Design press-fit holes 0.2–0.3 mm oversize and print links flat so layer lines run along the load path — vertical prints snap at the layer joints.', ar: 'صمم الثقوب بزيادة 0.2–0.3 mm وأطبع الوصلات مسطحة لتسير طبقات الطباعة مع اتجاه الحمل — الطباعة العمودية تنكسر عند خطوط الطبقات.' },
    { en: 'PLA softens around 55–60 °C — a car in Gulf summer is hotter. Use PETG for any part that leaves the air-conditioned lab.', ar: 'يلين PLA عند نحو 55–60 °C — والسيارة في صيف الخليج أسخن. استخدم PETG لأي قطعة تغادر المختبر المكيّف.' },
    { en: 'This is a learning prototype, not a medical device. Any user trial must involve a clinician and parent consent.', ar: 'هذا نموذج تعليمي وليس جهازاً طبياً. أي تجربة على مستخدم تتطلب إشراف مختص طبي وموافقة ولي الأمر.' },
    { en: 'Keep fingers clear of the gripper during tests and add a 1000µF capacitor on the servo rail to stop brown-out resets.', ar: 'أبعد الأصابع عن القابض أثناء الاختبار وأضف مكثف 1000µF على خط المحركات لمنع إعادة التشغيل بسبب هبوط الجهد.' },
  ],
  rubric: rubric(
    ['Servos move to hard-coded angles; parts printed from downloaded files.', 'تتحرك المحركات لزوايا ثابتة؛ والقطع مطبوعة من ملفات جاهزة.'],
    ['Own CAD links and smooth joint motion, but no inverse kinematics or force sensing.', 'وصلات مصممة ذاتياً وحركة مفاصل سلسة، لكن دون حركيات عكسية أو استشعار قوة.'],
    ['Working 2-link IK from serial targets, FSR force-limited grip, isolated servo power, documented CAD tolerances.', 'حركيات عكسية لوصلتين تعمل من أهداف تسلسلية، وقبض محدود بقوة FSR، وطاقة محركات معزولة، وتفاوتات CAD موثقة.'],
    ['Measures reach accuracy (mm error) across the workspace, iterates CAD for weight/torque, and presents an accessible-design case study.', 'يقيس دقة الوصول (خطأ بالمليمتر) عبر مجال العمل، ويحسّن CAD للوزن والعزم، ويعرض دراسة حالة للتصميم الشامل.'],
  ),
};

/* ------------------------------------------------------------------ */
/* 7 · Dual-MCU Autonomous Inspection Rover (spec suite #5)             */
/* ------------------------------------------------------------------ */
const dualMcuRover: GulfProject = {
  id: 'sig-dual-mcu-rover',
  category: 'robotics',
  level: 4,
  signature: true,
  gradeBand: GRADE_BAND,
  title: {
    en: 'Dual-MCU Autonomous Inspection Rover (Uno + ESP32)',
    ar: 'روبوت الفحص الذاتي ثنائي المعالجات (Uno + ESP32)',
  },
  gulfContext: {
    en: 'Industrial robot architecture: real-time core + wireless brain',
    ar: 'معمارية الروبوتات الصناعية: نواة فورية + عقل لاسلكي',
  },
  gulfProblem: {
    en: 'Industrial inspection robots in Gulf refineries, ports and solar farms split their brains: a deterministic controller keeps the motors and collision reflexes safe, while a networked processor streams telemetry. Students mirror that design — an Arduino Uno owns 5V motor PWM and obstacle avoidance, an ESP32 streams 3.3V Wi-Fi JSON over a protected UART link.',
    ar: 'تقسم روبوتات الفحص الصناعية في مصافي الخليج وموانئه ومحطاته الشمسية "عقلها" إلى جزأين: متحكم حتمي يحافظ على سلامة المحركات وردود فعل تجنب الاصطدام، ومعالج متصل بالشبكة يبث البيانات. يحاكي الطلاب هذا التصميم — Arduino Uno يدير PWM المحركات بجهد 5V وتجنب العوائق، و ESP32 يبث JSON عبر Wi-Fi بجهد 3.3V من خلال رابط UART محمي.',
  },
  summary: {
    en: 'Uno drives an L298N and an HC-SR04 reflex brake; ESP32 hosts a phone-friendly Wi-Fi control page and JSON telemetry. They talk over 115200-baud UART with <TYPE,…*CS> framing, an XOR checksum, a 500 ms dead-man stop, and a 1kΩ/2kΩ divider on the Uno TX → ESP32 RX2 line.',
    ar: 'يشغّل Uno مشغّل L298N وكابح الطوارئ عبر HC-SR04؛ ويستضيف ESP32 صفحة تحكم Wi-Fi مناسبة للهاتف وبيانات JSON. يتواصلان عبر UART بسرعة 115200 بإطارات <TYPE,…*CS> ومجموع تحقق XOR وإيقاف أمان بعد 500 ms ومقسم 1kΩ/2kΩ على خط Uno TX ← ESP32 RX2.',
  },
  platform: 'Arduino Uno (5V) + ESP32-WROOM-32E (3.3V) · UART 115200',
  voltage: '5V Uno ⇄ 1kΩ/2kΩ ⇄ 3.3V ESP32 · 7.4V motor pack · Star GND',
  durationHours: 16,
  imageUrl: '/src/assets/images/gulf_robotics_rover_1796537287273.jpg',
  schematicBadge: 'UNO D1→1k/2k→GPIO16 · GPIO17→D0 · L298N 5/4/6 · 9/10/11',
  bom: [
    'Arduino Uno R3 + ESP32-WROOM-32E DevKit',
    'L298N dual H-bridge + 2WD/4WD chassis with TT gear motors',
    'HC-SR04 ultrasonic sensor on the Uno (5V native)',
    '1kΩ + 2kΩ resistors (Uno TX → ESP32 RX2 level shift)',
    '2S 7.4V Li-ion pack + switch + 3A fuse; 5V buck for the ESP32',
    'Phone or laptop on the rover’s Wi-Fi access point',
  ],
  wiringTable: [
    { componentPin: 'Uno TX (D1) → 1kΩ → node', boardPin: 'ESP32 RX2 (GPIO16)', railOrSignal: '5V → 3.33V', note: { en: 'node → 2kΩ → GND. The only line that needs shifting.', ar: 'العقدة → 2kΩ → GND. الخط الوحيد الذي يحتاج تحويلاً.' } },
    { componentPin: 'ESP32 TX2 (GPIO17)', boardPin: 'Uno RX (D0)', railOrSignal: '3.3V → 5V input', note: { en: 'The Uno reads ≥ 3.0V as HIGH — no step-up needed. Unplug D0/D1 while uploading to the Uno.', ar: 'يقرأ Uno الجهد ≥ 3.0V كمنطق HIGH — لا حاجة لرفع الجهد. افصل D0/D1 أثناء رفع البرنامج إلى Uno.' } },
    { componentPin: 'HC-SR04 TRIG / ECHO', boardPin: 'Uno D7 / D8', railOrSignal: '5V native', note: { en: 'Obstacle reflex lives on the Uno so braking never waits for Wi-Fi.', ar: 'رد فعل تجنب العوائق على Uno حتى لا ينتظر الكبح شبكة Wi-Fi.' } },
    { componentPin: 'L298N ENA / IN1 / IN2', boardPin: 'Uno ~D5 / D4 / D6', railOrSignal: 'PWM + direction', note: { en: 'Left motor. Remove the ENA jumper for PWM speed.', ar: 'المحرك الأيسر. أزل جسر ENA للتحكم بالسرعة.' } },
    { componentPin: 'L298N ENB / IN3 / IN4', boardPin: 'Uno ~D9 / D10 / D11', railOrSignal: 'PWM + direction', note: { en: 'Right motor. Remove the ENB jumper for PWM speed.', ar: 'المحرك الأيمن. أزل جسر ENB للتحكم بالسرعة.' } },
    { componentPin: 'Star ground', boardPin: 'Uno GND ─ ESP32 GND ─ L298N GND', railOrSignal: 'Common reference', note: { en: 'Without a shared GND the UART bytes arrive garbled.', ar: 'بدون أرضي مشترك تصل بايتات UART مشوّهة.' } },
  ],
  starterCode: `// Signature Series · Dual-MCU Rover — Arduino Uno real-time base
// RX from ESP32:  <CMD,lin,ang*CS>   (lin/ang -100..100)    TX to ESP32: <RNG,cm*CS>, <STA,lin,ang,stop*CS>
// CS = XOR of every byte between '<' and '*', as 2 hex digits.
const int ENA = 5, IN1 = 4, IN2 = 6, ENB = 9, IN3 = 10, IN4 = 11, TRIG = 7, ECHO = 8;
const unsigned long DEADMAN_MS = 500;
const float STOP_CM = 20.0;

char frame[40]; uint8_t fLen = 0; bool inFrame = false;
int cmdLin = 0, cmdAng = 0; unsigned long lastCmd = 0, lastPub = 0;
float rangeCm = 400;

uint8_t xorOf(const char* s, int n) { uint8_t c = 0; for (int i = 0; i < n; i++) c ^= s[i]; return c; }

void sendFrame(const char* body) {
  char out[48];
  snprintf(out, sizeof(out), "<%s*%02X>", body, xorOf(body, strlen(body)));
  Serial.println(out);
}

void side(int en, int a, int b, int v) {
  v = constrain(v, -100, 100);
  digitalWrite(a, v > 0); digitalWrite(b, v < 0);
  analogWrite(en, map(abs(v), 0, 100, 0, 255));
}

void handleFrame(char* f) {               // f = "CMD,40,-10*3A"
  char* star = strchr(f, '*');
  if (!star) return;
  uint8_t want = (uint8_t)strtol(star + 1, nullptr, 16);
  if (xorOf(f, star - f) != want) return; // corrupted by motor EMI → discard
  *star = '\\0';
  if (strncmp(f, "CMD,", 4) == 0) {
    char* c = strchr(f + 4, ',');
    if (!c) return;
    cmdLin = atoi(f + 4); cmdAng = atoi(c + 1); lastCmd = millis();
  }
}

float readRange() {
  digitalWrite(TRIG, LOW); delayMicroseconds(2);
  digitalWrite(TRIG, HIGH); delayMicroseconds(10); digitalWrite(TRIG, LOW);
  unsigned long us = pulseIn(ECHO, HIGH, 25000UL);
  return us == 0 ? 400.0 : us * 0.0343 / 2.0;
}

void setup() {
  int outs[] = {ENA, IN1, IN2, ENB, IN3, IN4, TRIG};
  for (int p : outs) pinMode(p, OUTPUT);
  pinMode(ECHO, INPUT);
  Serial.begin(115200);                   // D0/D1 ⇄ ESP32 UART2
}

void loop() {
  while (Serial.available()) {            // non-blocking byte state machine
    char ch = Serial.read();
    if (ch == '<') { inFrame = true; fLen = 0; }
    else if (ch == '>' && inFrame) { frame[fLen] = '\\0'; handleFrame(frame); inFrame = false; }
    else if (inFrame && fLen < sizeof(frame) - 1) frame[fLen++] = ch;
  }

  unsigned long now = millis();
  bool stale = now - lastCmd > DEADMAN_MS;
  int lin = stale ? 0 : cmdLin, ang = stale ? 0 : cmdAng;
  if (lin > 0 && rangeCm < STOP_CM) lin = 0;   // local reflex beats any remote command
  side(ENA, IN1, IN2, lin - ang);
  side(ENB, IN3, IN4, lin + ang);

  if (now - lastPub >= 100) {
    lastPub = now;
    rangeCm = readRange();
    char body[32];
    snprintf(body, sizeof(body), "RNG,%d", (int)rangeCm);        sendFrame(body);
    snprintf(body, sizeof(body), "STA,%d,%d,%d", lin, ang, stale); sendFrame(body);
  }
}`,
  companionCode: {
    language: 'cpp',
    filename: 'rover_esp32_bridge.ino',
    title: { en: 'ESP32 Wi-Fi Bridge (UART2 ⇄ Wi-Fi JSON)', ar: 'جسر ESP32 اللاسلكي (UART2 ⇄ Wi-Fi JSON)' },
    code: `// Signature Series · Dual-MCU Rover — ESP32 wireless brain
// Creates Wi-Fi AP "GulfRover", serves a control page, streams JSON telemetry.
#include <WiFi.h>
#include <WebServer.h>

WebServer server(80);
String rx; int rangeCm = -1, staLin = 0, staAng = 0, staStop = 1;
unsigned long lastCmdSent = 0; int wantLin = 0, wantAng = 0; unsigned long lastWeb = 0;

uint8_t xorOf(const String& s) { uint8_t c = 0; for (char ch : s) c ^= ch; return c; }

void sendCmd(int lin, int ang) {
  String body = "CMD," + String(lin) + "," + String(ang);
  char cs[3]; snprintf(cs, sizeof(cs), "%02X", xorOf(body));
  Serial2.print("<" + body + "*" + cs + ">\\n");
}

void parseFrame(const String& f) {           // "RNG,42*1F"
  int star = f.indexOf('*');
  if (star < 0) return;
  String body = f.substring(0, star);
  if (xorOf(body) != (uint8_t)strtol(f.substring(star + 1).c_str(), nullptr, 16)) return;
  if (body.startsWith("RNG,")) rangeCm = body.substring(4).toInt();
  else if (body.startsWith("STA,")) sscanf(body.c_str(), "STA,%d,%d,%d", &staLin, &staAng, &staStop);
}

const char PAGE[] PROGMEM = R"HTML(<!doctype html><meta name=viewport content="width=device-width">
<h3>Gulf Rover</h3><p id=t>...</p>
<button onclick="go(60,0)">Forward</button><button onclick="go(0,60)">Left</button>
<button onclick="go(0,-60)">Right</button><button onclick="go(-50,0)">Back</button>
<button onclick="go(0,0)">STOP</button>
<script>let c=[0,0];function go(l,a){c=[l,a]}
setInterval(()=>fetch('/cmd?lin='+c[0]+'&ang='+c[1]),200);
setInterval(async()=>{t.textContent=JSON.stringify(await (await fetch('/telemetry')).json())},500)</script>)HTML";

void setup() {
  Serial.begin(115200);
  Serial2.begin(115200, SERIAL_8N1, 16, 17);   // RX2 = GPIO16 (via 1k/2k), TX2 = GPIO17
  WiFi.softAP("GulfRover", "rover-2024");
  server.on("/", [] { server.send_P(200, "text/html", PAGE); });
  server.on("/cmd", [] {
    wantLin = constrain(server.arg("lin").toInt(), -100, 100);
    wantAng = constrain(server.arg("ang").toInt(), -100, 100);
    lastWeb = millis();
    server.send(200, "text/plain", "ok");
  });
  server.on("/telemetry", [] {
    char json[96];
    snprintf(json, sizeof(json), "{\\"range_cm\\":%d,\\"lin\\":%d,\\"ang\\":%d,\\"stopped\\":%d}",
             rangeCm, staLin, staAng, staStop);
    server.send(200, "application/json", json);
  });
  server.begin();
}

void loop() {
  server.handleClient();
  while (Serial2.available()) {
    char ch = Serial2.read();
    if (ch == '<') rx = "";
    else if (ch == '>') parseFrame(rx);
    else if (rx.length() < 40) rx += ch;
  }
  // Forward the phone's command at 10 Hz; if the phone goes quiet, send nothing → Uno dead-man stops.
  if (millis() - lastWeb < 500 && millis() - lastCmdSent >= 100) {
    lastCmdSent = millis();
    sendCmd(wantLin, wantAng);
  }
}`,
  },
  physicsFocus: {
    title: { en: 'Serial timing budget & logic-level physics', ar: 'ميزانية زمن الاتصال التسلسلي وفيزياء مستويات المنطق' },
    formula: 't_byte = 10 bits / 115200 baud ≈ 87 µs   ·   V_out = 5 × 2k / (1k + 2k) = 3.33 V',
    explanation: {
      en: 'An 8N1 byte is 10 bits on the wire, so a 20-byte frame costs ≈ 1.7 ms at 115200 baud versus ≈ 21 ms at 9600 — fast enough to keep a 10 Hz control loop responsive. The divider keeps the Uno’s 5V TX inside the ESP32’s 3.3V limit while staying above its ≈ 2.5V HIGH threshold.',
      ar: 'البايت بصيغة 8N1 يساوي 10 بتات على السلك، لذا يستغرق إطار من 20 بايتاً ≈ 1.7 ms عند 115200 مقابل ≈ 21 ms عند 9600 — سريع بما يكفي لحلقة تحكم 10 Hz. يحافظ المقسم على خط TX من Uno ضمن حد 3.3V في ESP32 مع بقائه فوق عتبة HIGH البالغة ≈ 2.5V.',
    },
  },
  realityChecks: [
    { en: 'Unplug the D0/D1 jumpers before uploading to the Uno — the USB programmer shares those pins with the ESP32 link.', ar: 'افصل أسلاك D0/D1 قبل رفع البرنامج إلى Uno — المبرمج عبر USB يشارك هذين المنفذين مع رابط ESP32.' },
    { en: 'The collision reflex and the 500 ms dead-man stop run on the Uno, so a Wi-Fi drop or ESP32 reboot can never leave the motors running.', ar: 'رد فعل الاصطدام وإيقاف الأمان 500 ms يعملان على Uno، فلا يمكن لانقطاع Wi-Fi أو إعادة تشغيل ESP32 أن يترك المحركات تعمل.' },
    { en: 'Change the default AP password before demos and keep the rover on a test stand for the first power-up.', ar: 'غيّر كلمة مرور نقطة الوصول الافتراضية قبل العروض وضع الروبوت على حامل اختبار في أول تشغيل.' },
  ],
  rubric: rubric(
    ['Single-board rover; no wireless link.', 'روبوت بلوحة واحدة؛ دون رابط لاسلكي.'],
    ['ESP32 and Uno exchange plain text, but no level shift, checksum or failsafe.', 'يتبادل ESP32 و Uno نصاً عادياً، لكن دون تحويل جهد أو مجموع تحقق أو إيقاف أمان.'],
    ['1kΩ/2kΩ shifted UART, <TYPE,…*CS> framing with XOR checksum, 500 ms dead-man stop, local collision reflex, phone control page.', 'UART مع مقسم 1kΩ/2kΩ، وإطارات <TYPE,…*CS> بمجموع تحقق XOR، وإيقاف أمان 500 ms، ورد فعل اصطدام محلي، وصفحة تحكم بالهاتف.'],
    ['Measures link error rate with motors running, logs telemetry, and documents the architecture like an industrial robotics design review.', 'يقيس معدل أخطاء الرابط أثناء دوران المحركات، ويسجل البيانات، ويوثّق المعمارية كمراجعة تصميم روبوتات صناعية.'],
  ),
};

export const SIGNATURE_PROJECTS: GulfProject[] = [
  flagshipIrrigation,
  solarTracker,
  hvacOptimizer,
  tankWadiGauge,
  dualMcuRover,
  rosRover,
  prostheticArm,
];

export const FLAGSHIP_PROJECT = flagshipIrrigation;
