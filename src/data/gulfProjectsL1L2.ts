import type { GulfProject } from '../types';

export const GULF_PROJECTS_L1_L2: GulfProject[] = [
  // ==================== LEVEL 1 ====================
  {
    id: 'proj-l1-crosswalk',
    category: 'robotics',
    level: 1,
    title: {
      en: 'Smart Pedestrian Crosswalk (millis() State Machine)',
      ar: 'معبر المشاة الذكي (آلة حالات بدون حجب millis)',
    },
    gulfContext: {
      en: 'School Zone Traffic Safety across GCC Campuses',
      ar: 'سلامة عبور الطلاب أمام المدارس في مدن الخليج',
    },
    gulfProblem: {
      en: 'During school dismissal in high-traffic Gulf districts, pedestrians need deterministic crosswalk signals that respond immediately to a crossing request without freezing the controller during delay() calls.',
      ar: 'أثناء انصراف الطلاب في شوارع الخليج المزدحمة، يحتاج المشاة إلى إشارة عبور حتمية تستجيب فوراً لزر الطلب دون تجميد المتحكم باستخدام delay().',
    },
    summary: {
      en: 'Non-blocking traffic and pedestrian controller using millis() state transitions, INPUT_PULLUP debouncing, and clear vehicle/pedestrian safety interlocks.',
      ar: 'نظام تحكم لإشارات السيارات والمشاة يعمل بآلة حالات تعتمد على millis() بدون حجب مع زر طلب INPUT_PULLUP وقفل أمان بين الإشارات.',
    },
    platform: 'Arduino Uno · 5V TTL',
    voltage: '5V USB / TTL',
    durationHours: 1.5,
    schematicBadge: 'D2 BTN · D4–D8 LEDs · millis()',
    bom: [
      'Arduino Uno R3 (ATmega328P)',
      '5× 5mm LEDs (Car Red/Amber/Green + Walk Red/Green)',
      '5× 220Ω ¼W Current-Limiting Resistors',
      '1× Momentary Pushbutton (wired to GND with INPUT_PULLUP)',
      'Solderless Breadboard & Jumper Wires',
    ],
    wiringTable: [
      {
        componentPin: 'Pushbutton Lead 1 / Lead 2',
        boardPin: 'D2 / GND',
        railOrSignal: 'INPUT_PULLUP (Active LOW)',
        note: {
          en: 'Uses internal pull-up resistor; no external 10kΩ resistor needed.',
          ar: 'يستخدم مقاومة السحب الداخلية دون الحاجة لمقاومة خارجية.',
        },
      },
      {
        componentPin: 'Car Red / Amber / Green LEDs (+)',
        boardPin: 'D4 / D5 / D6 via 220Ω',
        railOrSignal: '5V Digital Output (~13.6 mA)',
        note: {
          en: 'One dedicated 220Ω resistor per LED anode; never share one resistor across lit LEDs.',
          ar: 'مقاومة 220Ω مستقلة لكل مصباح LED لحماية المنافذ.',
        },
      },
      {
        componentPin: 'Walk Red / Green LEDs (+)',
        boardPin: 'D7 / D8 via 220Ω',
        railOrSignal: '5V Digital Output',
        note: {
          en: 'Walk Green turns ON only when Car Red is locked active.',
          ar: 'لا يعمل أخضر المشاة إلا بعد تأكيد قفل أحمر السيارات.',
        },
      },
      {
        componentPin: 'All LED Cathodes (-)',
        boardPin: 'GND Rail',
        railOrSignal: '0V Reference',
        note: {
          en: 'Connect flat edge (short leg) to common breadboard GND rail.',
          ar: 'وصّل الطرف المسطح (القصير) بخط الأرضي المشترك GND.',
        },
      },
    ],
    starterCode: `// Level 1: Smart Pedestrian Crosswalk (Non-Blocking millis() State Machine)
const int BTN_PIN = 2;
const int CAR_RED = 4, CAR_AMBER = 5, CAR_GREEN = 6;
const int WALK_RED = 7, WALK_GREEN = 8;

enum State { CAR_GO, CAR_CAUTION, PED_WALK };
State currentState = CAR_GO;
unsigned long stateStartMs = 0;
bool walkRequested = false;

void setLights(bool cr, bool ca, bool cg, bool wr, bool wg) {
  digitalWrite(CAR_RED, cr); digitalWrite(CAR_AMBER, ca); digitalWrite(CAR_GREEN, cg);
  digitalWrite(WALK_RED, wr); digitalWrite(WALK_GREEN, wg);
}

void setup() {
  pinMode(BTN_PIN, INPUT_PULLUP);
  for (int p = 4; p <= 8; p++) pinMode(p, OUTPUT);
  setLights(0, 0, 1, 1, 0);
  stateStartMs = millis();
  Serial.begin(9600);
}

void loop() {
  unsigned long now = millis();
  if (digitalRead(BTN_PIN) == LOW && currentState == CAR_GO) {
    walkRequested = true;
  }

  if (currentState == CAR_GO && walkRequested && now - stateStartMs >= 3000) {
    currentState = CAR_CAUTION;
    stateStartMs = now;
    setLights(0, 1, 0, 1, 0);
    Serial.println("STATE=CAR_CAUTION");
  } else if (currentState == CAR_CAUTION && now - stateStartMs >= 2000) {
    currentState = PED_WALK;
    stateStartMs = now;
    walkRequested = false;
    setLights(1, 0, 0, 0, 1);
    Serial.println("STATE=PED_WALK");
  } else if (currentState == PED_WALK && now - stateStartMs >= 5000) {
    currentState = CAR_GO;
    stateStartMs = now;
    setLights(0, 0, 1, 1, 0);
    Serial.println("STATE=CAR_GO");
  }
}`,
    realityChecks: [
      {
        en: 'Never use delay(5000) inside crosswalk logic — button presses during delay() are missed completely.',
        ar: 'تجنب استخدام delay(5000) داخل منطق الإشارة لأن المتحكم سيتجاهل ضغط زر المشاة خلالها.',
      },
      {
        en: 'Always enforce an all-red clearance buffer (1–2s) in real roadways before turning Walk Green ON.',
        ar: 'في الطرق الفعلية يُضاف فاصل أحمر شامل لمدة 1–2 ثانية قبل تشغيل أخضر المشاة.',
      },
      {
        en: 'Mechanical pushbuttons bounce for 5–20 ms; latch walkRequested cleanly to prevent double triggers.',
        ar: 'الأزرار الميكانيكية ترتد لمدة 5–20 ms؛ احفظ الطلب في متغير منطقي لتفادي التكرار.',
      },
    ],
    rubric: [
      {
        level: 1,
        label: { en: '1 · Emerging', ar: '1 · مبتدئ' },
        criteria: {
          en: 'LEDs blink sequentially using blocking delay() calls; button unresponsive.',
          ar: 'تومض المصابيح بتسلسل delay() محجوب دون استجابة فورية للزر.',
        },
      },
      {
        level: 2,
        label: { en: '2 · Developing', ar: '2 · متطور' },
        criteria: {
          en: 'Button triggers transition, but vehicle and pedestrian green can briefly overlap.',
          ar: 'يستجيب الزر لكن قد يتداخل أخضر السيارات والمشاة للحظات.',
        },
      },
      {
        level: 3,
        label: { en: '3 · Proficient', ar: '3 · متقن' },
        criteria: {
          en: 'Clean millis() state machine with INPUT_PULLUP latch and safe mutual exclusion.',
          ar: 'آلة حالات نظيفة بـ millis() مع زر INPUT_PULLUP واستبعاد متبادل آمن.',
        },
      },
      {
        level: 4,
        label: { en: '4 · Exemplary', ar: '4 · متميز' },
        criteria: {
          en: 'Adds flashing amber pedestrian countdown, all-red safety buffer, and Serial state logging.',
          ar: 'يضيف وميضاً تحذيرياً قبل انتهاء العبور وفاصلاً أحمر شاملاً وسجل Serial.',
        },
      },
    ],
  },
  {
    id: 'proj-l1-adaptive-lamp',
    category: 'solar',
    level: 1,
    title: {
      en: 'Classroom Light-Adaptive Lamp (LDR + PWM)',
      ar: 'مصباح الفصل الذكي المتكيف مع الإضاءة (LDR + PWM)',
    },
    gulfContext: {
      en: 'Daylight Harvesting in Sun-Rich GCC Schools',
      ar: 'استثمار ضوء النهار الطبيعي في مدارس دول الخليج',
    },
    gulfProblem: {
      en: 'Gulf schools receive intense natural daylight for 10+ hours daily, yet classroom and corridor lighting often stays at 100% power, wasting electricity and adding indoor heat.',
      ar: 'تتمتع مدارس الخليج بإضاءة نهارية قوية لأكثر من 10 ساعات يومياً، لكن مصابيح الفصول والممرات تبقى مضاءة بالكامل مما يهدر الكهرباء ويزيد الحرارة.',
    },
    summary: {
      en: 'Flagship Level 1 PRIMM lab: reads an LDR + 10kΩ voltage divider on A0 and smoothly modulates LED brightness on hardware PWM pin ~D9 with a corridor safety floor.',
      ar: 'مشروع المستوى الأول التفاعلي: يقرأ مقسم الجهد LDR + 10kΩ على A0 ويعتم مصباح LED بسلاسة عبر PWM على ~D9 مع حد أمان ليلي.',
    },
    platform: 'Arduino Uno · Interactive Lab',
    voltage: '5V USB / TTL',
    durationHours: 1,
    schematicBadge: 'A0 LDR Divider · ~D9 PWM LED',
    bom: [
      'Arduino Uno R3 (ATmega328P)',
      'GL5528 CdS Photoresistor (LDR)',
      '10kΩ ¼W Pull-Down Resistor',
      '5mm High-Brightness LED + 220Ω Resistor',
      'Breadboard & Jumper Wires',
    ],
    wiringTable: [
      {
        componentPin: 'LDR Lead 1 / Lead 2',
        boardPin: '5V / A0 Node',
        railOrSignal: '5V Voltage Divider Top',
        note: {
          en: 'Brighter daylight reduces R_LDR, raising voltage at A0.',
          ar: 'زيادة الضوء تقلل مقاومة LDR فترفع الجهد عند A0.',
        },
      },
      {
        componentPin: '10kΩ Resistor',
        boardPin: 'A0 Node / GND',
        railOrSignal: 'Divider Pull-Down',
        note: {
          en: 'Required to form a readable 0–5V voltage divider.',
          ar: 'ضرورية لتكوين مقسم جهد مقروء بين 0 و 5V.',
        },
      },
      {
        componentPin: 'LED Anode (+) via 220Ω',
        boardPin: '~D9 (Hardware PWM)',
        railOrSignal: '490 Hz PWM (0–255)',
        note: {
          en: '220Ω caps LED peak current to ~13.6 mA (well under 20 mA pin limit).',
          ar: 'المقاومة 220Ω تحد التيار إلى ~13.6 mA لحماية المصباح والمعالج.',
        },
      },
      {
        componentPin: 'LED Cathode (-)',
        boardPin: 'GND',
        railOrSignal: '0V Return',
        note: {
          en: 'Verify flat-edge polarity before powering USB.',
          ar: 'تأكد من قطبية الطرف المسطح قبل التغذية.',
        },
      },
    ],
    starterCode: `// Level 1: Classroom Light-Adaptive Lamp (LDR + PWM)
const int LDR_PIN = A0;
const int LED_PIN = 9;          // Hardware PWM (~D9)
const int DARK_THRESHOLD = 600;
const int MIN_PWM = 30;         // Standby safety floor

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
  Serial.print("ADC="); Serial.print(lightRaw);
  Serial.print(" | PWM="); Serial.println(pwmOut);
  delay(200);
}`,
    realityChecks: [
      {
        en: 'Only pins marked with ~ (D3, D5, D6, D9, D10, D11) support hardware analogWrite() PWM on Arduino Uno.',
        ar: 'المنافذ الموسومة بالرمز ~ فقط تدعم PWM العتادي على Arduino Uno.',
      },
      {
        en: 'Always clamp map() results with constrain(pwmOut, MIN_PWM, 255) because map() extrapolates out-of-range inputs.',
        ar: 'قيّد ناتج map() دائماً بدالة constrain() لتفادي تجاوز حدود 8-bit.',
      },
      {
        en: 'Place the LDR away from the LED beam to avoid optical self-feedback oscillation.',
        ar: 'أبعد مستشعر LDR عن ضوء المصباح المباشر لمنع الاهتزاز الضوئي الذاتي.',
      },
    ],
    rubric: [
      {
        level: 1,
        label: { en: '1 · Emerging', ar: '1 · مبتدئ' },
        criteria: {
          en: 'LED switches ON/OFF digitally without smooth PWM scaling or resistor verification.',
          ar: 'تشغيل وإطفاء رقمي فقط دون تدرج PWM أو تحقق من المقاومات.',
        },
      },
      {
        level: 2,
        label: { en: '2 · Developing', ar: '2 · متطور' },
        criteria: {
          en: 'LDR divider reads on A0 and dims LED, but lacks constrain() clamping.',
          ar: 'يعمل مقسم LDR والتعتيم ولكن بدون تقييد constrain().',
        },
      },
      {
        level: 3,
        label: { en: '3 · Proficient', ar: '3 · متقن' },
        criteria: {
          en: 'Calibrated DARK_THRESHOLD, smooth inverse PWM on ~D9, and clean Serial logs.',
          ar: 'معايرة دقيقة لـ DARK_THRESHOLD وتعتيم عكسي سلس وسجلات Serial واضحة.',
        },
      },
      {
        level: 4,
        label: { en: '4 · Exemplary', ar: '4 · متميز' },
        criteria: {
          en: 'Includes corridor nightlight floor (MIN_PWM), Ohm’s law verification, and hysteresis note.',
          ar: 'يتضمن إضاءة أمان دنيا وتحققاً حسابياً لقانون أوم ومعالجة التذبذب.',
        },
      },
    ],
    linkedLessonId: 'L1-02',
  },
  {
    id: 'proj-l1-battery-checker',
    category: 'solar',
    level: 1,
    title: {
      en: 'Battery Health Checker (Voltage Divider)',
      ar: 'فاحص صحة البطاريات (مقسّم الجهد التناظري)',
    },
    gulfContext: {
      en: 'Preventing Deep Discharge in Solar & Robotics Packs',
      ar: 'حماية بطاريات الروبوتات والطاقة الشمسية من التفريغ العميق',
    },
    gulfProblem: {
      en: 'In Gulf heat, over-discharging 9V or 2S Li-Ion battery packs permanently ruins cells and causes robotics brownouts during competitions. Students need a safe voltage tester that protects the 5V ADC.',
      ar: 'في حرارة الخليج، يؤدي التفريغ المفرط لبطاريات 9V أو Li-Ion إلى تلف الخلايا وإعادة تشغيل الروبوتات فجأة؛ نحتاج فاحص جهد يحمي مدخل 5V ADC.',
    },
    summary: {
      en: 'Measures battery voltages up to 15V safely using a 10kΩ / 4.7kΩ resistive voltage divider on A1, classifying status across Green (Healthy), Amber (Charge Soon), and Red (Critical) LEDs.',
      ar: 'يقيس جهد البطاريات حتى 15V بأمان عبر مقسم جهد 10kΩ / 4.7kΩ على A1، ويصنف الحالة عبر 3 مصابيح LED (سليم / يحتاج شحن / حرج).',
    },
    platform: 'Arduino Uno · 5V ADC',
    voltage: '5V Logic · Up to 15V Input',
    durationHours: 1.5,
    schematicBadge: '10kΩ / 4.7kΩ Divider → A1',
    bom: [
      'Arduino Uno R3',
      '1× 10kΩ (R1, top) + 1× 4.7kΩ (R2, bottom) 1% Precision Resistors',
      '3× LEDs (Green, Amber, Red) + 3× 220Ω Resistors',
      'Test Battery Pack (e.g., 9V or 7.4V 2S Li-Ion)',
      'Digital Multimeter (for reference calibration)',
    ],
    wiringTable: [
      {
        componentPin: 'Battery (+) → R1 (10kΩ) → Midpoint',
        boardPin: 'A1',
        railOrSignal: 'Scaled 0–4.8V Input',
        note: {
          en: 'Scaling factor = (10k + 4.7k) / 4.7k = 3.128×; keeps 12V at 3.84V.',
          ar: 'معامل القسمة 3.128× يبقي بطارية 12V عند 3.84V بأمان تام.',
        },
      },
      {
        componentPin: 'R2 (4.7kΩ) Bottom + Battery (-)',
        boardPin: 'GND',
        railOrSignal: 'Common 0V Ground',
        note: {
          en: 'Battery negative must share GND with Arduino Uno.',
          ar: 'يجب ربط القطب السالب للبطارية بالأرضي المشترك GND.',
        },
      },
      {
        componentPin: 'Status LEDs (Green / Amber / Red)',
        boardPin: 'D5 / D6 / D7 via 220Ω',
        railOrSignal: '5V Digital Output',
        note: {
          en: 'Always pair LED color with exact voltage printout on Serial Monitor.',
          ar: 'اعرض الجهد الدقيق في Serial Monitor بجانب ألوان المؤشرات.',
        },
      },
    ],
    starterCode: `// Level 1: Battery Health Checker (10k / 4.7k Voltage Divider)
const int VOLT_PIN = A1;
const int LED_OK = 5, LED_WARN = 6, LED_CRIT = 7;
const float R1 = 10000.0;
const float R2 = 4700.0;
const float V_REF = 5.0; // Measure actual 5V pin with multimeter for higher accuracy

void setup() {
  pinMode(LED_OK, OUTPUT); pinMode(LED_WARN, OUTPUT); pinMode(LED_CRIT, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int raw = analogRead(VOLT_PIN);
  float vPin = (raw / 1023.0) * V_REF;
  float vBatt = vPin * ((R1 + R2) / R2);

  digitalWrite(LED_OK,   vBatt >= 7.6);
  digitalWrite(LED_WARN, vBatt >= 6.8 && vBatt < 7.6);
  digitalWrite(LED_CRIT, vBatt < 6.8);

  Serial.print("V_pin="); Serial.print(vPin, 2);
  Serial.print("V | V_batt="); Serial.print(vBatt, 2);
  Serial.println("V");
  delay(500);
}`,
    realityChecks: [
      {
        en: 'NEVER connect a 9V or 12V battery directly to A1 without R1/R2 — anything above 5.5V destroys the ATmega328P ADC input.',
        ar: 'لا تصل بطارية 9V أو 12V مباشرة بالمنفذ A1؛ أي جهد فوق 5.5V يتلف المعالج فوراً.',
      },
      {
        en: 'Double-check R1 (10kΩ) is on top and R2 (4.7kΩ) goes to GND; swapping them doubles the voltage on A1!',
        ar: 'تأكد أن 10kΩ في الأعلى و 4.7kΩ نحو GND؛ عكس المقاومتين يضاعف الجهد على A1.',
      },
      {
        en: 'USB 5V rails often measure 4.85V–5.05V; calibrate V_REF with a multimeter for ±0.05V accuracy.',
        ar: 'جهد USB يتراوح بين 4.85V و 5.05V؛ قس V_REF بالملتيميتر لمعايرة دقيقة.',
      },
    ],
    rubric: [
      {
        level: 1,
        label: { en: '1 · Emerging', ar: '1 · مبتدئ' },
        criteria: {
          en: 'Reads raw ADC without converting to true battery voltage.',
          ar: 'يقرأ قيمة ADC الخام فقط دون تحويلها إلى جهد البطارية الحقيقي.',
        },
      },
      {
        level: 2,
        label: { en: '2 · Developing', ar: '2 · متطور' },
        criteria: {
          en: 'Divider math implemented, but thresholds do not match battery chemistry.',
          ar: 'تطبيق معادلة المقسم لكن عتبات الحالة غير مطابقة لنوع البطارية.',
        },
      },
      {
        level: 3,
        label: { en: '3 · Proficient', ar: '3 · متقن' },
        criteria: {
          en: 'Safe 10kΩ/4.7kΩ divider verified, accurate V_batt calculation, and 3-tier LED alerts.',
          ar: 'مقسم 10kΩ/4.7kΩ آمن وحساب دقيق للجهد مع تنبيه ثلاثي المستويات.',
        },
      },
      {
        level: 4,
        label: { en: '4 · Exemplary', ar: '4 · متميز' },
        criteria: {
          en: 'Multimeter-calibrated V_REF, 10-sample moving average filter, and error table <2%.',
          ar: 'معايرة V_REF بالملتيميتر مع متوسط متحرك لـ 10 عينات ونسبة خطأ أقل من 2%.',
        },
      },
    ],
  },

  // ==================== LEVEL 2 ====================
  {
    id: 'proj-l2-parking',
    category: 'robotics',
    level: 2,
    title: {
      en: 'Ultrasonic Parking Assistant (HC-SR04 + I2C LCD)',
      ar: 'مساعد الاصطفاف بالموجات فوق الصوتية (HC-SR04 + I2C LCD)',
    },
    gulfContext: {
      en: 'Shaded Garage & Mall Parking Guidance',
      ar: 'توجيه اصطفاف المركبات في المواقف المظللة والمجمعات',
    },
    gulfProblem: {
      en: 'Tight residential garages and shaded carports in Gulf villas benefit from clear visual and audible distance cues so drivers park accurately without bumper contact.',
      ar: 'تحتاج المواقف المنزلية الضيقة والمظللة في الفلل الخليجية إلى مؤشر مسافة بصري وصوتي دقيق لتفادي الاصطدام بالجدران.',
    },
    summary: {
      en: 'Measures vehicle clearance (2–250 cm) via HC-SR04 time-of-flight echo math, displays live centimeters on a 16×2 I2C LCD, and pulses a warning buzzer faster as distance shrinks.',
      ar: 'يقيس المسافة (2–250 سم) بحساب زمن صدى HC-SR04 ويعرضها على شاشة 16×2 I2C LCD مع جرس إنذار يتسارع نبضه عند الاقتراب.',
    },
    platform: 'Arduino Uno · I2C + 5V',
    voltage: '5V Logic',
    durationHours: 2.5,
    schematicBadge: 'HC-SR04 (D9/D10) · I2C LCD (A4/A5)',
    bom: [
      'Arduino Uno R3',
      'HC-SR04 Ultrasonic Distance Sensor',
      '16×2 LCD with PCF8574 I2C Backpack (0x27 or 0x3F)',
      '5V Active/Passive Piezo Buzzer',
      'Green / Amber / Red LEDs + 3× 220Ω Resistors',
    ],
    wiringTable: [
      {
        componentPin: 'HC-SR04 VCC / GND',
        boardPin: '5V / GND',
        railOrSignal: '5V Power Rail',
        note: {
          en: 'HC-SR04 requires stable 5V for accurate 40 kHz bursts.',
          ar: 'يحتاج HC-SR04 إلى جهد 5V مستقر لإرسال نبضات 40 kHz بدقة.',
        },
      },
      {
        componentPin: 'HC-SR04 TRIG / ECHO',
        boardPin: 'D9 / D10',
        railOrSignal: '5V Trigger / Echo Pulse',
        note: {
          en: 'Add 30,000 µs timeout to pulseIn() so code never freezes on out-of-range targets.',
          ar: 'أضف مهلة 30,000 µs في pulseIn() لمنع تجمّد البرنامج.',
        },
      },
      {
        componentPin: 'I2C LCD SDA / SCL',
        boardPin: 'A4 (SDA) / A5 (SCL)',
        railOrSignal: 'I2C Bus (400 kHz max)',
        note: {
          en: 'Run an I2C scanner if screen stays blank (common addresses: 0x27 or 0x3F).',
          ar: 'استخدم فاحص I2C إذا لم يظهر النص (العناوين الشائعة 0x27 أو 0x3F).',
        },
      },
      {
        componentPin: 'Buzzer (+)',
        boardPin: 'D11',
        railOrSignal: 'tone() Audio Output',
        note: {
          en: 'Use tone(11, 2000, 80) for crisp audible alerts.',
          ar: 'استخدم tone(11, 2000, 80) لإصدار تنبيه صوتي واضح.',
        },
      },
    ],
    starterCode: `// Level 2: Ultrasonic Parking Assistant (HC-SR04 + I2C LCD)
#include <Wire.h>
#include <LiquidCrystal_I2C.h>

const int TRIG_PIN = 9, ECHO_PIN = 10, BUZZER_PIN = 11;
LiquidCrystal_I2C lcd(0x27, 16, 2);

float readDistanceCm() {
  digitalWrite(TRIG_PIN, LOW); delayMicroseconds(2);
  digitalWrite(TRIG_PIN, HIGH); delayMicroseconds(10);
  digitalWrite(TRIG_PIN, LOW);
  unsigned long us = pulseIn(ECHO_PIN, HIGH, 30000UL);
  if (us == 0) return 400.0;
  return (us * 0.0343f) / 2.0f;
}

void setup() {
  pinMode(TRIG_PIN, OUTPUT); pinMode(ECHO_PIN, INPUT);
  pinMode(BUZZER_PIN, OUTPUT);
  lcd.init(); lcd.backlight();
  Serial.begin(9600);
}

void loop() {
  float cm = readDistanceCm();
  lcd.setCursor(0, 0);
  lcd.print("Dist: "); lcd.print(cm, 1); lcd.print(" cm   ");
  lcd.setCursor(0, 1);
  if (cm < 20.0) {
    lcd.print("STATUS: STOP!   ");
    tone(BUZZER_PIN, 2400, 120);
  } else if (cm < 60.0) {
    lcd.print("STATUS: SLOW    ");
    tone(BUZZER_PIN, 1400, 60);
  } else {
    lcd.print("STATUS: CLEAR   ");
    noTone(BUZZER_PIN);
  }
  delay(150);
}`,
    realityChecks: [
      {
        en: 'Always wait ≥60 ms between ultrasonic pings so lingering room echoes do not cause phantom short readings.',
        ar: 'اترك فاصلاً ≥60 ms بين كل قياسين لتفادي تداخل الصدى المتبقي في الغرفة.',
      },
      {
        en: 'Adjust the blue contrast potentiometer on the back of the I2C LCD backpack if characters appear invisible.',
        ar: 'اضبط مقاومة التباين الزرقاء خلف شاشة I2C إذا كانت الشاشة مضيئة بدون حروف.',
      },
      {
        en: 'Angled or soft cloth surfaces deflect ultrasound away; test perpendicular flat targets first.',
        ar: 'الأسطح المائلة أو القماشية تشتت الموجات؛ اختبر أولاً أمام سطح مستوٍ عمودي.',
      },
    ],
    rubric: [
      {
        level: 1,
        label: { en: '1 · Emerging', ar: '1 · مبتدئ' },
        criteria: {
          en: 'HC-SR04 prints raw microsecond durations to Serial without cm conversion.',
          ar: 'طباعة زمن الصدى بالميكروثانية دون التحويل إلى سنتيمتر.',
        },
      },
      {
        level: 2,
        label: { en: '2 · Developing', ar: '2 · متطور' },
        criteria: {
          en: 'LCD displays cm, but lacks timeout protection or causes flicker with lcd.clear().',
          ar: 'عرض المسافة على LCD ولكن بدون حماية المهلة أو مع وميض مستمر للشاشة.',
        },
      },
      {
        level: 3,
        label: { en: '3 · Proficient', ar: '3 · متقن' },
        criteria: {
          en: 'Smooth overwrite display, 30 ms pulseIn timeout, and 3-zone visual/audible alerts.',
          ar: 'عرض مستقر بدون وميض ومهلة 30 ms وتنبيه ثلاثي المناطق.',
        },
      },
      {
        level: 4,
        label: { en: '4 · Exemplary', ar: '4 · متميز' },
        criteria: {
          en: 'Applies 5-reading median filter to reject acoustic spikes and temperature-corrected speed of sound.',
          ar: 'يستخدم مرشح وسيط لـ 5 قراءات لرفض القيم الشاذة مع تصحيح سرعة الصوت بالحرارة.',
        },
      },
    ],
  },
  {
    id: 'proj-l2-heat-index',
    category: 'cooling',
    level: 2,
    title: {
      en: 'Classroom Heat-Index Monitor (DHT22 + OLED)',
      ar: 'مراقب مؤشر الحرارة في الفصل (DHT22 + OLED)',
    },
    gulfContext: {
      en: 'Outdoor Sports & Classroom Thermal Safety in GCC Summers',
      ar: 'سلامة الطلاب الحرارية في الفصول والساحات خلال صيف الخليج',
    },
    gulfProblem: {
      en: 'Coastal Gulf cities experience high humidity alongside 40°C+ summer temperatures. Dry-bulb temperature alone underestimates heat stress; calculating Heat Index warns schools when outdoor activity is unsafe.',
      ar: 'تشهد مدن الخليج الساحلية رطوبة مرتفعة مع حرارة تتجاوز 40°C؛ الحرارة الجافة وحدها لا تكفي، لذا يحسب مؤشر الحرارة خطورة الإجهاد الحراري.',
    },
    summary: {
      en: 'Samples DHT22 temperature and humidity every 2.5 seconds, computes the NOAA Heat Index, and renders a crisp telemetry dashboard on an SSD1306 128×64 I2C OLED.',
      ar: 'يقرأ الحرارة والرطوبة من DHT22 كل 2.5 ثانية ويحسب مؤشر الحرارة NOAA ويعرض التحذيرات بوضوح على شاشة SSD1306 OLED.',
    },
    platform: 'Arduino Uno · I2C OLED',
    voltage: '5V Logic',
    durationHours: 2.5,
    schematicBadge: 'DHT22 (D4) · SSD1306 (0x3C)',
    bom: [
      'Arduino Uno R3',
      'DHT22 (AM2302) Digital Temp & Humidity Sensor',
      '10kΩ Pull-Up Resistor (if using bare 4-pin DHT22)',
      '0.96" SSD1306 128×64 I2C OLED Display (0x3C)',
      'Warning LED + 220Ω Resistor',
    ],
    wiringTable: [
      {
        componentPin: 'DHT22 VCC / GND',
        boardPin: '5V / GND',
        railOrSignal: '5V Sensor Supply',
        note: {
          en: 'Wait 2000 ms after boot before first sensor read.',
          ar: 'انتظر 2000 ms بعد التشغيل قبل أول قراءة.',
        },
      },
      {
        componentPin: 'DHT22 DATA',
        boardPin: 'D4 (+ 10kΩ to 5V)',
        railOrSignal: 'Single-Wire Digital',
        note: {
          en: '3-pin breakout modules already include the 10kΩ pull-up resistor.',
          ar: 'الوحدات ذات 3 أرجل تحتوي مسبقاً على مقاومة سحب 10kΩ.',
        },
      },
      {
        componentPin: 'SSD1306 OLED SDA / SCL',
        boardPin: 'A4 / A5',
        railOrSignal: 'I2C Bus (Address 0x3C)',
        note: {
          en: 'Keep SDA/SCL leads short (<20 cm) for reliable I2C framing.',
          ar: 'اجعل أسلاك SDA/SCL قصيرة (<20 سم) لاستقرار الاتصال.',
        },
      },
    ],
    starterCode: `// Level 2: Classroom Heat-Index Monitor (DHT22 + SSD1306 OLED)
#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
#include <DHT.h>

#define DHTPIN 4
#define DHTTYPE DHT22
DHT dht(DHTPIN, DHTTYPE);
Adafruit_SSD1306 display(128, 64, &Wire, -1);

void setup() {
  Serial.begin(9600);
  dht.begin();
  display.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  display.setTextColor(SSD1306_WHITE);
}

void loop() {
  float h = dht.readHumidity();
  float t = dht.readTemperature();
  if (isnan(h) || isnan(t)) {
    Serial.println("ERR: DHT22 returned NaN — check pull-up & 2s interval!");
    delay(2500);
    return;
  }
  float hi = dht.computeHeatIndex(t, h, false);

  display.clearDisplay();
  display.setTextSize(1); display.setCursor(0, 0);
  display.print("GULF HEAT MONITOR");
  display.setTextSize(2); display.setCursor(0, 18);
  display.print(t, 1); display.print("C ");
  display.print((int)h); display.print("%");
  display.setTextSize(1); display.setCursor(0, 46);
  display.print("Heat Index: "); display.print(hi, 1); display.print(" C");
  display.display();
  delay(2500); // DHT22 strictly requires >= 2000ms between reads
}`,
    realityChecks: [
      {
        en: 'Sampling DHT22 faster than once every 2 seconds causes NaN (Not-a-Number) failures.',
        ar: 'قراءة DHT22 بوتيرة أسرع من ثانيتين تؤدي مباشرة إلى أخطاء NaN.',
      },
      {
        en: 'Always guard readings with isnan(t) || isnan(h) before updating actuators or displays.',
        ar: 'تحقق دائماً بـ isnan() قبل تحديث الشاشة أو المشغلات.',
      },
      {
        en: 'Keep the DHT22 away from the Arduino voltage regulator so PCB heat does not skew readings by +2°C.',
        ar: 'أبعد مستشعر DHT22 عن منظم جهد اللوحة حتى لا ترفع حرارته القراءة بمقدار +2°C.',
      },
    ],
    rubric: [
      {
        level: 1,
        label: { en: '1 · Emerging', ar: '1 · مبتدئ' },
        criteria: {
          en: 'DHT22 outputs NaN or reads only temperature without OLED integration.',
          ar: 'ظهور NaN أو قراءة الحرارة فقط بدون عرض OLED.',
        },
      },
      {
        level: 2,
        label: { en: '2 · Developing', ar: '2 · متطور' },
        criteria: {
          en: 'Displays temperature and humidity on OLED, but omits Heat Index calculation.',
          ar: 'يعرض الحرارة والرطوبة على OLED دون حساب مؤشر الحرارة.',
        },
      },
      {
        level: 3,
        label: { en: '3 · Proficient', ar: '3 · متقن' },
        criteria: {
          en: 'Proper ≥2.5s cadence, isnan() error handling, and clean Heat Index OLED layout.',
          ar: 'فاصل زمني ≥2.5 ثانية ومعالجة isnan() وعرض منظم لمؤشر الحرارة.',
        },
      },
      {
        level: 4,
        label: { en: '4 · Exemplary', ar: '4 · متميز' },
        criteria: {
          en: 'Adds tiered Gulf thermal safety advisories (Safe / Caution / Extreme) and min/max session tracking.',
          ar: 'يضيف مستويات تحذير حراري للخليج (آمن / حذر / خطير) مع تسجيل القيم العظمى والصغرى.',
        },
      },
    ],
  },
  {
    id: 'proj-l2-desert-rover',
    category: 'robotics',
    level: 2,
    title: {
      en: 'Obstacle-Avoiding Desert Rover (L298N + HC-SR04)',
      ar: 'روبوت الصحراء المتفادي للعوائق (L298N + HC-SR04)',
    },
    gulfContext: {
      en: 'Autonomous Solar Farm Inspection & Campus Robotics',
      ar: 'فحص محطات الطاقة الشمسية ومسابقات الروبوتات المدرسية',
    },
    gulfProblem: {
      en: 'Inspecting remote utility rows and desert sites requires autonomous rovers that isolate high-current DC gearmotors from microcontroller logic while reacting swiftly to rocks and barriers.',
      ar: 'يتطلب فحص المنشآت الصحراوية روبوتات ذاتية القيادة تعزل تيار المحركات العالي عن منطق المتحكم وتتفادى العوائق بسرعة.',
    },
    summary: {
      en: 'Differential-drive 4WD rover pairing an L298N dual H-bridge motor driver (powered from an external 7.4V pack with shared GND) with HC-SR04 forward obstacle avoidance.',
      ar: 'روبوت رباعي الدفع يجمع بين مشغّل المحركات L298N (بمصدر طاقة خارجي 7.4V وأرضي مشترك) ومستشعر HC-SR04 لتفادي العوائق تلقائياً.',
    },
    platform: 'Arduino Uno · L298N',
    voltage: '5V Logic / 7.4V–9V Motor Rail',
    durationHours: 4.5,
    imageUrl: '/src/assets/images/gulf_robotics_rover_1796537287273.jpg',
    bom: [
      'Arduino Uno R3',
      '4WD Aluminum/Carbon Rover Chassis + DC Gearmotors',
      'L298N Dual H-Bridge Motor Driver',
      'HC-SR04 Ultrasonic Distance Sensor',
      '2S 7.4V Li-Ion Battery Pack + Power Switch',
    ],
    wiringTable: [
      {
        componentPin: 'L298N +12V (VMS) / GND',
        boardPin: 'External 7.4V Pack (+) / Common GND',
        railOrSignal: 'Isolated Motor Rail + Shared GND',
        note: {
          en: 'NEVER power DC motors from the Arduino 5V pin; share GND between battery, L298N, and Uno.',
          ar: 'لا تغذِّ المحركات من منفذ 5V في Arduino؛ اربط GND مشتركاً بين البطارية و L298N واللوحة.',
        },
      },
      {
        componentPin: 'L298N ENA / ENB',
        boardPin: '~D5 / ~D6 (PWM)',
        railOrSignal: 'Speed Control (0–255)',
        note: {
          en: 'Remove plastic jumpers on ENA/ENB to unlock PWM speed modulation.',
          ar: 'أزل وصلات التثبيت على ENA/ENB لتفعيل التحكم بالسرعة عبر PWM.',
        },
      },
      {
        componentPin: 'L298N IN1–IN4',
        boardPin: 'D7, D8, D12, D13',
        railOrSignal: 'Direction Logic',
        note: {
          en: 'IN1=HIGH, IN2=LOW drives forward; reverse polarity brakes/reverses.',
          ar: 'تحديد اتجاه الدوران الأمامي أو العكسي لكل جانب.',
        },
      },
      {
        componentPin: 'HC-SR04 TRIG / ECHO',
        boardPin: 'D9 / D10',
        railOrSignal: '5V Ultrasonic Ranging',
        note: {
          en: 'Triggers pivot maneuver whenever obstacle < 28 cm.',
          ar: 'يبدأ مناورة الالتفاف تلقائياً عند اقتراب عائق أقل من 28 سم.',
        },
      },
    ],
    starterCode: `// Level 2: Obstacle-Avoiding Desert Rover (L298N + HC-SR04)
const int ENA = 5, ENB = 6;
const int IN1 = 7, IN2 = 8, IN3 = 12, IN4 = 13;
const int TRIG_PIN = 9, ECHO_PIN = 10;

void driveMotors(int leftSpeed, int rightSpeed) {
  digitalWrite(IN1, leftSpeed >= 0); digitalWrite(IN2, leftSpeed < 0);
  digitalWrite(IN3, rightSpeed >= 0); digitalWrite(IN4, rightSpeed < 0);
  analogWrite(ENA, constrain(abs(leftSpeed), 0, 255));
  analogWrite(ENB, constrain(abs(rightSpeed), 0, 255));
}

float getDistanceCm() {
  digitalWrite(TRIG_PIN, LOW); delayMicroseconds(2);
  digitalWrite(TRIG_PIN, HIGH); delayMicroseconds(10);
  digitalWrite(TRIG_PIN, LOW);
  unsigned long us = pulseIn(ECHO_PIN, HIGH, 25000UL);
  return us == 0 ? 300.0 : (us * 0.0343f) / 2.0f;
}

void setup() {
  int outs[] = {ENA, ENB, IN1, IN2, IN3, IN4, TRIG_PIN};
  for (int p : outs) pinMode(p, OUTPUT);
  pinMode(ECHO_PIN, INPUT);
  Serial.begin(9600);
}

void loop() {
  float d = getDistanceCm();
  if (d < 28.0) {
    driveMotors(0, 0); delay(120);
    driveMotors(-150, -150); delay(280);
    driveMotors(165, -165); delay(340); // Pivot right
  } else {
    driveMotors(185, 185);
  }
  delay(60);
}`,
    realityChecks: [
      {
        en: 'L298N drops ~1.8V–2.0V internally across its Darlington transistors; use at least 7.4V–9V on VMS so 6V motors spin strongly.',
        ar: 'يفقد مشغل L298N نحو 2V داخلياً؛ استخدم بطارية 7.4V–9V على الأقل لتشغيل المحركات بكفاءة.',
      },
      {
        en: 'Forgetting the common GND wire between the L298N battery ground and Arduino GND causes erratic or zero motor response.',
        ar: 'نسيان السلك الأرضي المشترك GND بين L298N و Arduino يمنع استجابة المحركات.',
      },
      {
        en: 'Lift the wheels off the bench when testing motor direction code for the first time.',
        ar: 'ارفع عجلات الروبوت عن الطاولة عند أول اختبار لاتجاه الدوران.',
      },
    ],
    rubric: [
      {
        level: 1,
        label: { en: '1 · Emerging', ar: '1 · مبتدئ' },
        criteria: {
          en: 'Motors wired to Arduino 5V rail or chassis spins in circles without sensor feedback.',
          ar: 'توصيل المحركات بمنفذ 5V أو دوران عشوائي دون قراءة المستشعر.',
        },
      },
      {
        level: 2,
        label: { en: '2 · Developing', ar: '2 · متطور' },
        criteria: {
          en: 'External power with shared GND wired properly; stops at obstacles but lacks recovery turn.',
          ar: 'تغذية خارجية وأرضي مشترك صحيحان ويتوقف أمام العائق دون التفاف.',
        },
      },
      {
        level: 3,
        label: { en: '3 · Proficient', ar: '3 · متقن' },
        criteria: {
          en: 'Reliable forward cruise, reverse + pivot obstacle avoidance, and PWM speed control.',
          ar: 'سير مستقر ومناورة تراجع والتفاف دقيقة مع تحكم PWM بالسرعة.',
        },
      },
      {
        level: 4,
        label: { en: '4 · Exemplary', ar: '4 · متميز' },
        criteria: {
          en: 'Mounts HC-SR04 on SG90 scanning servo to compare left vs. right clearance before turning.',
          ar: 'يثبت HC-SR04 على سيرفو لمسح اليمين واليسار واختيار المسار الأوسع تلقائياً.',
        },
      },
    ],
  },
];
