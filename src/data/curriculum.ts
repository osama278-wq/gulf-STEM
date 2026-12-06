import type {
  CodeHotspot,
  PredictQuestion,
  RoadmapLevel,
  RubricCriterion,
} from '../types';

export { GULF_PROJECTS, SIGNATURE_PROJECTS, FLAGSHIP_PROJECT } from './gulfProjectsData';
export { LAB_ENCYCLOPEDIA, ENCYCLOPEDIA_RULES } from './labEncyclopediaData';
export {
  GLOSSARY_ENTRIES,
  OWASP_IOT_CHECKLIST,
  REFERENCE_COMPONENTS,
  TROUBLESHOOTING_MATRIX,
} from './referenceData';

export const ROADMAP_LEVELS: RoadmapLevel[] = [
  {
    level: 1,
    title: {
      en: 'Level 1 · Electronics & Arduino C++',
      ar: 'المستوى 1 · الإلكترونيات ولغة Arduino C++',
    },
    subtitle: {
      en: '5V Logic, Voltage Dividers, ADC & Hardware PWM',
      ar: 'منطق 5V، مقسمات الجهد، التحويل التناظري الرقمي و PWM',
    },
    voltageSpec: '5V TTL Logic',
    platform: 'Arduino Uno R3 (ATmega328P)',
    shortPlatform: 'Arduino Uno',
    description: {
      en: 'Master breadboard safety, Ohm’s law, analog sensor acquisition on A0–A5, and smooth PWM actuation using C++ control structures.',
      ar: 'إتقان سلامة لوحة التجارب وقانون أوم وقراءة المستشعرات التناظرية على A0–A5 والتحكم السلس بإشارة PWM عبر لغة C++.',
    },
    lessons: [
      {
        id: 'L1-01',
        code: 'L1.1',
        title: {
          en: 'Ohm’s Law, Breadboards & Safe LED Driving',
          ar: 'قانون أوم ولوحة التجارب وتشغيل مصابيح LED بأمان',
        },
        hardware: 'Arduino Uno · 220Ω · LED',
        durationMin: 30,
        status: 'completed',
        skills: ['Circuit Safety', 'Digital Output'],
      },
      {
        id: 'L1-02',
        code: 'L1.2',
        title: {
          en: 'Smart Light-Adaptive Lamp (LDR + PWM)',
          ar: 'مصباح ذكي متكيف مع الإضاءة (LDR + PWM)',
        },
        hardware: 'Arduino Uno · LDR · 10kΩ · ~D9 PWM',
        durationMin: 45,
        status: 'interactive',
        skills: ['ADC 10-bit', 'PWM Scaling', 'Serial Monitor'],
      },
      {
        id: 'L1-03',
        code: 'L1.3',
        title: {
          en: 'Debounced Pushbuttons & State Machines',
          ar: 'معالجة ارتداد الأزرار وآلات الحالات (State Machines)',
        },
        hardware: 'Arduino Uno · INPUT_PULLUP · millis()',
        durationMin: 40,
        status: 'upcoming',
        skills: ['Non-blocking Timing', 'Control Logic'],
      },
    ],
  },
  {
    level: 2,
    title: {
      en: 'Level 2 · Robotics, Sensors & Actuators',
      ar: 'المستوى 2 · الروبوتات والمستشعرات والمشغلات',
    },
    subtitle: {
      en: 'Ultrasonic Ranging, H-Bridge Motors & Servo Kinematics',
      ar: 'قياس المسافة بالموجات فوق الصوتية ومحركات H-Bridge والسيرفو',
    },
    voltageSpec: '5V Logic + 9V–12V Motor Rail',
    platform: 'Arduino Uno + L298N / SG90',
    shortPlatform: 'Uno + Actuators',
    description: {
      en: 'Design closed-loop mechatronic systems with isolated motor power rails, HC-SR04 echo timing, PID-inspired steering, and servo shading linkages.',
      ar: 'تصميم أنظمة ميكاترونيكس مغلقة الحلقة مع عزل مصدر طاقة المحركات، وحساب زمن صدى HC-SR04، وتوجيه المحركات والسيرفو.',
    },
    lessons: [
      {
        id: 'L2-01',
        code: 'L2.1',
        title: {
          en: 'Ultrasonic Obstacle Detection & Acoustic Math',
          ar: 'استشعار العوائق بالموجات فوق الصوتية وحساب المسافة',
        },
        hardware: 'HC-SR04 · pulseIn() · Common GND',
        durationMin: 45,
        status: 'upcoming',
        skills: ['Time-of-Flight Math', 'Interrupts'],
      },
      {
        id: 'L2-02',
        code: 'L2.2',
        title: {
          en: 'Servo Louver Positioning for Thermal Shading',
          ar: 'تحريك شرائح التظليل الحراري بمحرك السيرفو',
        },
        hardware: 'SG90 Servo · DHT22 · External 5V',
        durationMin: 50,
        status: 'upcoming',
        skills: ['Feedback Loops', 'PWM 50Hz'],
      },
      {
        id: 'L2-03',
        code: 'L2.3',
        title: {
          en: 'Differential-Drive Rover with H-Bridge Control',
          ar: 'روبوت دفع تفاضلي باستخدام جسر H-Bridge',
        },
        hardware: 'L298N · 2× DC Gearmotors · IR Array',
        durationMin: 60,
        status: 'upcoming',
        skills: ['Motor Isolation', 'Algorithmic Steering'],
      },
    ],
  },
  {
    level: 3,
    title: {
      en: 'Level 3 · 3.3V ESP32 & IoT Protocols',
      ar: 'المستوى 3 · معالج ESP32 بجهد 3.3V وبروتوكولات إنترنت الأشياء',
    },
    subtitle: {
      en: '3.3V Safety, 12-bit ADC, Wi-Fi HTTP/MQTT & Deep Sleep',
      ar: 'حماية جهد 3.3V، محول ADC بدقة 12-bit، وبروتوكولات Wi-Fi و MQTT',
    },
    voltageSpec: '3.3V Logic (Non-5V Tolerant)',
    platform: 'ESP32 DevKit V1 (Dual-Core)',
    shortPlatform: 'ESP32 DevKit',
    description: {
      en: 'Transition from 5V Arduino to 3.3V ESP32 architecture: logic level shifting, GPIO34–GPIO39 input-only pins, JSON telemetry over MQTT, and solar power budgeting.',
      ar: 'الانتقال من 5V إلى معمارية 3.3V في ESP32: محولات مستوى الجهد، منافذ الإدخال GPIO34–GPIO39، إرسال بيانات JSON عبر MQTT، وإدارة الطاقة الشمسية.',
    },
    lessons: [
      {
        id: 'L3-01',
        code: 'L3.1',
        title: {
          en: '3.3V Voltage Safety & 12-bit ADC on GPIO34',
          ar: 'سلامة جهد 3.3V وقراءة ADC بدقة 12-bit على GPIO34',
        },
        hardware: 'ESP32 · GPIO34 · Level Shifter',
        durationMin: 45,
        status: 'upcoming',
        skills: ['3.3V Tolerance', '12-bit Scaling'],
      },
      {
        id: 'L3-02',
        code: 'L3.2',
        title: {
          en: 'Publishing Live Sensor Telemetry via MQTT & JSON',
          ar: 'نشر قراءات المستشعرات الحية عبر MQTT و JSON',
        },
        hardware: 'ESP32 · Wi-Fi · DHT22 · MQTT',
        durationMin: 55,
        status: 'upcoming',
        skills: ['IoT Networking', 'JSON Serialization'],
      },
    ],
  },
  {
    level: 4,
    title: {
      en: 'Level 4 · Gulf Applied Engineering Capstones',
      ar: 'المستوى 4 · مشاريع التخرج الهندسية الخليجية التطبيقية',
    },
    subtitle: {
      en: 'Water Resilience, Solar Optimization & Desert Sustainability',
      ar: 'استدامة المياه، تحسين الطاقة الشمسية، وتقنيات البيئة الصحراوية',
    },
    voltageSpec: 'Multi-Rail 3.3V / 5V / 12V Solar',
    platform: 'ESP32 + Industrial Sensors + Solar LiFePO4',
    shortPlatform: 'ESP32 + Solar',
    description: {
      en: 'Architect, calibrate, and document a complete field-ready prototype addressing real GCC infrastructure and environmental challenges.',
      ar: 'تصميم ومعايرة وتوثيق نموذج أولي هندسي متكامل يعالج تحديات واقعية في البنية التحتية والبيئة بدول الخليج العربي.',
    },
    lessons: [
      {
        id: 'L4-01',
        code: 'L4.1',
        title: {
          en: 'Smart Falaj & Precision Drip Controller (ESP32 + Hysteresis + MQTT)',
          ar: 'نظام الري بالتنقيط وبوابة الفلج الذكية (ESP32 + الهسترة + MQTT)',
        },
        hardware: 'ESP32 3.3V · GPIO34 ADC1 · GPIO18 Servo · 15s Timeout',
        durationMin: 60,
        status: 'interactive',
        skills: ['Hysteresis Control', '3.3V/5V Isolation', 'MQTT/JSON'],
      },
      {
        id: 'L4-02',
        code: 'L4.2',
        title: {
          en: 'Autonomous Solar PV Dust-Wiper Robot (ESP32 + L298N + Dual-LDR)',
          ar: 'روبوت تنظيف ومراقبة غبار الألواح الشمسية (ESP32 + L298N + LDR)',
        },
        hardware: 'ESP32 3.3V · GPIO34/35 Dual-LDR · L298N 7.4V · Recovery Dashboard',
        durationMin: 75,
        status: 'interactive',
        skills: ['Dual-LDR Soiling Ratio', 'Inductive Spike Protection', 'Non-Blocking FSM'],
      },
      {
        id: 'L4-03',
        code: 'L4.3',
        title: {
          en: 'Zero-Waste Smart Classroom HVAC Controller (DHT22 + PIR + Reed + OLED)',
          ar: 'نظام التحكم الذكي بالتكييف وإشغال الفصول (DHT22 + PIR + OLED)',
        },
        hardware: 'ESP32 3.3V · DHT22 (IO4) · PIR (IO27) · Reed (IO32) · OLED 0x3C',
        durationMin: 65,
        status: 'interactive',
        skills: ['Sensor Fusion', 'Non-Blocking millis()', 'OWASP secrets.h'],
      },
      {
        id: 'L4-04',
        code: 'L4.4',
        title: {
          en: 'Solar Wadi Flash-Flood & Tank Telemetry Node (1kΩ/2kΩ + Deep Sleep)',
          ar: 'نظام الإنذار المبكر للأودية وخزانات المياه (مقسم 1kΩ/2kΩ + نوم عميق)',
        },
        hardware: 'ESP32 Deep Sleep (10 µA) · GPIO18 1kΩ/2kΩ · Strobe/Siren · Solar LiFePO4',
        durationMin: 75,
        status: 'interactive',
        skills: ['Rate-of-Rise cm/min', 'Speed-of-Sound v(T)', 'Deep Sleep 10 µA'],
      },
    ],
  },
];

export const PREDICT_QUESTIONS: PredictQuestion[] = [
  {
    id: 'q1',
    prompt: {
      en: 'In our voltage divider (5V → LDR → A0 → 10kΩ → GND), what happens to the analogRead(A0) value when ambient light decreases at sunset?',
      ar: 'في مقسم الجهد (5V → LDR → A0 → 10kΩ → GND)، ماذا يحدث لقيمة analogRead(A0) عندما تنخفض الإضاءة المحيطة عند الغروب؟',
    },
    codeHint: 'V_out = 5V × (10kΩ / (R_LDR + 10kΩ))',
    options: [
      {
        id: 'a',
        label: {
          en: 'R_LDR increases, so voltage at A0 drops and analogRead(A0) decreases toward 0.',
          ar: 'تزداد مقاومة R_LDR، فينخفض الجهد عند A0 وتقترب قيمة analogRead(A0) من 0.',
        },
      },
      {
        id: 'b',
        label: {
          en: 'R_LDR decreases, so voltage at A0 rises toward 5V and analogRead(A0) approaches 1023.',
          ar: 'تقل مقاومة R_LDR، فيرتفع الجهد عند A0 نحو 5V وتقترب القيمة من 1023.',
        },
      },
      {
        id: 'c',
        label: {
          en: 'analogRead(A0) stays constant at 512 because the 10kΩ resistor locks the voltage.',
          ar: 'تبقى قيمة analogRead(A0) ثابتة عند 512 لأن المقاومة 10kΩ تثبت الجهد.',
        },
      },
    ],
    correctOptionId: 'a',
    explanation: {
      en: 'An LDR has high resistance in darkness (up to ~100kΩ). With a larger denominator (R_LDR + 10kΩ), V_out drops, pulling A0 toward 0V (low ADC count).',
      ar: 'تزداد مقاومة LDR في الظلام لتصل إلى ~100kΩ، ومع كبر المقام (R_LDR + 10kΩ) ينخفض الجهد V_out، فتنخفض قراءة المنفذ A0 نحو 0.',
    },
  },
  {
    id: 'q2',
    prompt: {
      en: 'Look at map(lightRaw, 0, DARK_THRESHOLD, 255, 0). Why are the output bounds reversed (255 to 0 instead of 0 to 255)?',
      ar: 'تأمل الدالة map(lightRaw, 0, DARK_THRESHOLD, 255, 0). لماذا تم عكس حدود الإخراج (من 255 إلى 0 بدلاً من 0 إلى 255)؟',
    },
    codeHint: 'pwmOut = map(lightRaw, 0, 450, 255, 0);',
    options: [
      {
        id: 'a',
        label: {
          en: 'Because Arduino PWM pins only accept negative slopes.',
          ar: 'لأن منافذ PWM في Arduino لا تقبل إلا قيماً تنازلية فقط.',
        },
      },
      {
        id: 'b',
        label: {
          en: 'To create an inverse relationship: darker environment (low lightRaw) drives higher LED brightness (high PWM).',
          ar: 'لإنشاء علاقة عكسية: كلما زاد الظلام (انخفضت lightRaw) زادت شدة إضاءة LED (ارتفعت PWM).',
        },
      },
      {
        id: 'c',
        label: {
          en: 'To convert 10-bit digital pins into 5V analog voltage without PWM.',
          ar: 'لتحويل المنافذ الرقمية إلى جهد تناظري ثابت بدون PWM.',
        },
      },
    ],
    correctOptionId: 'b',
    explanation: {
      en: 'Reversing the target range maps complete darkness (lightRaw = 0) to full 100% duty cycle (PWM = 255) and dusk threshold (450) to 0.',
      ar: 'عكس مدى الإخراج يجعل الظلام التام (lightRaw = 0) يعطي أقصى سطوع (PWM = 255)، بينما يعطي حد الغسق (450) قيمة 0.',
    },
  },
  {
    id: 'q3',
    prompt: {
      en: 'Why must the LED be wired to pin ~D9 through a 220Ω resistor instead of pin D8 with no resistor?',
      ar: 'لماذا يجب توصيل المصباح LED بالمنفذ ~D9 عبر مقاومة 220Ω بدلاً من المنفذ D8 بدون مقاومة؟',
    },
    codeHint: 'const int LED_PIN = 9; // Hardware PWM (~)',
    options: [
      {
        id: 'a',
        label: {
          en: 'Pin ~D9 supports hardware PWM for smooth dimming, and 220Ω limits current safely (~13.6 mA) to protect both LED and ATmega328P.',
          ar: 'المنفذ ~D9 يدعم إشارة PWM للتحكم المتدرج بالسطوع، والمقاومة 220Ω تحد التيار بأمان (~13.6 mA) لحماية المصباح والمعالج.',
        },
      },
      {
        id: 'b',
        label: {
          en: 'Pin D8 outputs 12V while pin ~D9 outputs 3.3V.',
          ar: 'المنفذ D8 يخرج 12V بينما المنفذ ~D9 يخرج 3.3V.',
        },
      },
      {
        id: 'c',
        label: {
          en: 'The 220Ω resistor increases brightness by boosting current above 40 mA.',
          ar: 'المقاومة 220Ω تزيد السطوع عبر رفع التيار فوق 40 mA.',
        },
      },
    ],
    correctOptionId: 'a',
    explanation: {
      en: 'On Arduino Uno, only pins marked with ~ (3, 5, 6, 9, 10, 11) generate hardware PWM. Without a 220Ω resistor, excessive current can permanently damage the LED or MCU pin.',
      ar: 'في Arduino Uno، المنافذ الموسومة بالرمز ~ فقط (3, 5, 6, 9, 10, 11) تدعم PWM. وبدون مقاومة 220Ω قد يتلف التيار المرتفع المصباح أو منفذ المعالج.',
    },
  },
];

export const INVESTIGATE_HOTSPOTS: CodeHotspot[] = [
  {
    id: 'hs-pins',
    lineStart: 2,
    lineEnd: 4,
    title: {
      en: 'Named Pin Constants & Calibration Threshold',
      ar: 'ثوابت المنافذ وحدّ المعايرة',
    },
    concept: {
      en: 'Abstraction & Hardware Mapping',
      ar: 'التجريد وربط المنافذ',
    },
    explanation: {
      en: 'Declaring const int constants maps physical breadboard wires (A0 analog input, ~D9 PWM output) to readable names and puts DARK_THRESHOLD in one place for fast calibration.',
      ar: 'تعريف الثوابت باستخدام const int يربط الأسلاك الفيزيائية (المدخل التناظري A0 والمخرج ~D9) بأسماء واضحة ويسهل معايرة DARK_THRESHOLD من سطر واحد.',
    },
    pinRefs: ['A0', '~D9', '5V', 'GND'],
  },
  {
    id: 'hs-setup',
    lineStart: 6,
    lineEnd: 9,
    title: {
      en: 'Hardware Initialization & Serial Baud Rate',
      ar: 'تهيئة المنافذ ومعدل الاتصال التسلسلي',
    },
    concept: {
      en: 'Pin Direction & UART Telemetry',
      ar: 'اتجاه المنافذ والاتصال التسلسلي UART',
    },
    explanation: {
      en: 'setup() runs once at power-on. pinMode(LED_PIN, OUTPUT) configures D9 as an active driver, while Serial.begin(9600) opens a 9600 bps diagnostic channel to inspect live ADC values.',
      ar: 'تعمل دالة setup() مرة واحدة عند التشغيل؛ تهيئ المنفذ D9 كمخرج وتفتح قناة Serial بسرعة 9600 بت/ثانية لمراقبة قراءات المستشعر الحية.',
    },
    pinRefs: ['~D9', 'TX/RX'],
  },
  {
    id: 'hs-adc',
    lineStart: 12,
    lineEnd: 13,
    title: {
      en: '10-bit Analog-to-Digital Conversion (ADC)',
      ar: 'التحويل التناظري إلى الرقمي بدقة 10-bit',
    },
    concept: {
      en: 'Signal Quantization',
      ar: 'تكميم الإشارات الكهربائية',
    },
    explanation: {
      en: 'analogRead(LDR_PIN) samples the voltage divider midpoint at A0 and quantizes 0.00V–5.00V into an integer from 0 to 1023 (~4.88 mV per step).',
      ar: 'تقرأ الدالة analogRead(LDR_PIN) الجهد الكهربائي عند A0 وتحوّل النطاق 0.00V–5.00V إلى رقم صحيح بين 0 و 1023 (بدقة ~4.88 mV لكل خطوة).',
    },
    formula: 'ADC = round((V_out / 5.0V) × 1023)',
    pinRefs: ['A0'],
  },
  {
    id: 'hs-map',
    lineStart: 15,
    lineEnd: 18,
    title: {
      en: 'Conditional Branch & Inverse PWM Scaling',
      ar: 'الشرط المنطقي والتحويل العكسي لإشارة PWM',
    },
    concept: {
      en: 'Feedback Control & Bounds Clamping',
      ar: 'التحكم التغذوي وتقييد النطاق',
    },
    explanation: {
      en: 'Only when lightRaw falls below DARK_THRESHOLD do we compute an inverse linear brightness via map(). constrain(pwmOut, 0, 255) guards against byte overflow on 8-bit PWM timers.',
      ar: 'عندما تنخفض lightRaw عن DARK_THRESHOLD فقط، نحسب سطوعاً خطياً عكسياً عبر map()، وتمنع الدالة constrain(pwmOut, 0, 255) تجاوز حدود مؤقت 8-bit.',
    },
    formula: 'PWM = constrain(map(lightRaw, 0, 450, 255, 0), 0, 255)',
  },
  {
    id: 'hs-pwm',
    lineStart: 20,
    lineEnd: 20,
    title: {
      en: 'Hardware Pulse-Width Modulation Output',
      ar: 'إخراج تعديل عرض النبضة PWM العتادي',
    },
    concept: {
      en: 'Duty Cycle Actuation (~490 Hz)',
      ar: 'دورة التشغيل (~490 Hz)',
    },
    explanation: {
      en: 'analogWrite(LED_PIN, pwmOut) rapidly switches ~D9 between 0V and 5V at 490 Hz. Your eye perceives the duty cycle ratio (pwmOut / 255) as smooth continuous dimming.',
      ar: 'تقوم analogWrite(LED_PIN, pwmOut) بتبديل المنفذ ~D9 بسرعة 490 Hz بين 0V و 5V، فترى العين نسبة دورة التشغيل كتحكم سلس ومستمر بالسطوع.',
    },
    formula: 'Duty Cycle (%) = (PWM / 255) × 100%',
    pinRefs: ['~D9'],
  },
  {
    id: 'hs-serial',
    lineStart: 21,
    lineEnd: 25,
    title: {
      en: 'Structured Serial Telemetry & Sampling Delay',
      ar: 'البيانات التسلسلية المنظمة وفاصل أخذ العينات',
    },
    concept: {
      en: 'Observability & Calibration Loop',
      ar: 'قابلية المراقبة وحلقة المعايرة',
    },
    explanation: {
      en: 'Printing labeled key=value telemetry (ADC and PWM) lets engineers calibrate thresholds empirically in real Gulf classrooms or corridors. delay(200) sets a readable 5 Hz update cadence.',
      ar: 'طباعة القيم الموسومة (ADC و PWM) تمكّن المهندس من معايرة الحدود بدقة في بيئة واقعية، ويجعل delay(200) التحديث مريحاً للقراءة بمعدل 5 مرات في الثانية.',
    },
  },
];

export const MAKE_RUBRIC: RubricCriterion[] = [
  {
    id: 'circuit',
    title: {
      en: 'Circuit Architecture & Electrical Safety',
      ar: 'بنية الدائرة الكهربائية والسلامة',
    },
    levels: [
      {
        level: 1,
        label: { en: '1 · Emerging', ar: '1 · مبتدئ' },
        descriptor: {
          en: 'Circuit wiring incomplete or missing protective resistors.',
          ar: 'توصيل غير مكتمل أو بدون مقاومات حماية.',
        },
      },
      {
        level: 2,
        label: { en: '2 · Developing', ar: '2 · متطور' },
        descriptor: {
          en: 'LDR divider and LED work but resistor values are unverified.',
          ar: 'يعمل مقسم LDR و LED لكن دون التحقق من قيم المقاومات.',
        },
      },
      {
        level: 3,
        label: { en: '3 · Proficient', ar: '3 · متقن' },
        descriptor: {
          en: 'Correct 10kΩ divider on A0 and 220Ω series resistor on ~D9.',
          ar: 'توصيل دقيق لمقسم 10kΩ على A0 ومقاومة 220Ω على ~D9.',
        },
      },
      {
        level: 4,
        label: { en: '4 · Exemplary', ar: '4 · متميز' },
        descriptor: {
          en: 'Verified Ohm’s law current budget (<15 mA) and clean GND/5V rails.',
          ar: 'تحقق حسابي كامل للتيار (<15 mA) وتنظيم احترافي لخطوط 5V و GND.',
        },
      },
    ],
  },
  {
    id: 'code',
    title: {
      en: 'C++ Control Logic & Calibration',
      ar: 'منطق التحكم بلغة C++ والمعايرة',
    },
    levels: [
      {
        level: 1,
        label: { en: '1 · Emerging', ar: '1 · مبتدئ' },
        descriptor: {
          en: 'Starter code unmodified; hard-coded digital HIGH/LOW only.',
          ar: 'لم يتم تعديل الشيفرة أو الاكتفاء بتشغيل/إطفاء رقمي فقط.',
        },
      },
      {
        level: 2,
        label: { en: '2 · Developing', ar: '2 · متطور' },
        descriptor: {
          en: 'Threshold adjusted, but missing constrain() or safety floor.',
          ar: 'تم تعديل الحد لكن بدون constrain() أو إضاءة أمان دنيا.',
        },
      },
      {
        level: 3,
        label: { en: '3 · Proficient', ar: '3 · متقن' },
        descriptor: {
          en: 'All Modify requirements met: calibrated threshold + MIN_PWM floor.',
          ar: 'تحقيق جميع متطلبات التعديل: حد معاير وإضاءة ليلية دنيا.',
        },
      },
      {
        level: 4,
        label: { en: '4 · Exemplary', ar: '4 · متميز' },
        descriptor: {
          en: 'Clean constants, safe clamping, and structured MODE= Serial logs.',
          ar: 'ثوابت منظمة وحماية من التجاوز وسجلات Serial مهيكلة بوسم MODE=.',
        },
      },
    ],
  },
  {
    id: 'testing',
    title: {
      en: 'Empirical Testing & Serial Evidence',
      ar: 'الاختبار التجريبي وأدلة Serial Monitor',
    },
    levels: [
      {
        level: 1,
        label: { en: '1 · Emerging', ar: '1 · مبتدئ' },
        descriptor: {
          en: 'Tested only one light level without recording ADC/PWM values.',
          ar: 'اختبار مستوى إضاءة واحد دون تسجيل قراءات ADC و PWM.',
        },
      },
      {
        level: 2,
        label: { en: '2 · Developing', ar: '2 · متطور' },
        descriptor: {
          en: 'Observed dimming visually without documenting numeric data.',
          ar: 'ملاحظة التعتيم بصرياً دون توثيق الأرقام المقاسة.',
        },
      },
      {
        level: 3,
        label: { en: '3 · Proficient', ar: '3 · متقن' },
        descriptor: {
          en: 'Logged dark, dusk, and bright states with ADC and PWM duty %.',
          ar: 'توثيق حالات الظلام والغسق والسطوع مع قيم ADC ونسبة PWM.',
        },
      },
      {
        level: 4,
        label: { en: '4 · Exemplary', ar: '4 · متميز' },
        descriptor: {
          en: 'Compared predicted vs. measured voltage divider readings quantitatively.',
          ar: 'مقارنة كمية بين القيم المتوقعة والمقاسة لمقسم الجهد.',
        },
      },
    ],
  },
  {
    id: 'reflection',
    title: {
      en: 'Engineering Reflection & Gulf Application',
      ar: 'التأمل الهندسي والتطبيق الخليجي',
    },
    levels: [
      {
        level: 1,
        label: { en: '1 · Emerging', ar: '1 · مبتدئ' },
        descriptor: {
          en: 'Brief note with no mention of trade-offs or next iteration.',
          ar: 'ملاحظة مختصرة دون ذكر التحديات أو التحسين المستقبلي.',
        },
      },
      {
        level: 2,
        label: { en: '2 · Developing', ar: '2 · متطور' },
        descriptor: {
          en: 'Describes what worked, with general improvement ideas.',
          ar: 'يصف ما نجح مع أفكار عامة للتحسين.',
        },
      },
      {
        level: 3,
        label: { en: '3 · Proficient', ar: '3 · متقن' },
        descriptor: {
          en: 'Identifies hysteresis/flicker mitigation or real corridor deployment.',
          ar: 'يقترح معالجة التذبذب (Hysteresis) أو تطبيقه في ممرات المدارس.',
        },
      },
      {
        level: 4,
        label: { en: '4 · Exemplary', ar: '4 · متميز' },
        descriptor: {
          en: 'Proposes energy-saving upgrade (e.g., ESP32 + PIR + solar battery).',
          ar: 'يقترح ترقية موفرة للطاقة بدمج ESP32 ومستشعر حركة PIR وطاقة شمسية.',
        },
      },
    ],
  },
];

