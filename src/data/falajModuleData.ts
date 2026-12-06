import type {
  BilingualText,
  PredictQuestion,
  RubricCriterion,
  WiringRow,
} from '../types';

export interface FalajPinoutRow extends WiringRow {
  voltageDomain: '3.3V' | '5V_EXT' | '12V_ISO' | 'COMMON_GND';
}

export interface FalajCodeHotspot {
  id: string;
  lineRange: string;
  codeExcerpt: string;
  title: BilingualText;
  explanation: BilingualText;
}

export const FALAJ_MODULE_META = {
  id: 'L4-01',
  code: { en: 'Level 4 · Capstone PBL L4.1', ar: 'المستوى 4 · وحدة التخرج L4.1' },
  title: {
    en: 'Smart Falaj & Precision Drip Controller',
    ar: 'نظام الري بالتنقيط وبوابة الفلج الذكية',
  },
  hardwareLine: {
    en: 'ESP32 (3.3V) · Capacitive Soil v1.2 (GPIO34 ADC1) · Gate Servo (GPIO18) · 15s Timeout · MQTT/JSON',
    ar: 'ESP32 (3.3V) · مجس رطوبة سعوي (GPIO34 ADC1) · سيرفو البوابة (GPIO18) · مهلة أمان 15s · MQTT/JSON',
  },
  drivingQuestion: {
    en: 'How can we automate traditional Falaj channels and date-palm drip irrigation to cut water waste by 40% without over-irrigating or burning out pumps?',
    ar: 'كيف يمكننا أتمتة قنوات الأفلاج التقليدية والري بالتنقيط لأشجار النخيل لخفض هدر المياه بنسبة 40% دون إفراط في الري أو احتراق المضخات؟',
  },
  technicalSummary: {
    en: 'ESP32 3.3V controller reading a Capacitive Soil Moisture Sensor on Wi-Fi-safe ADC1 (GPIO34) with 30%–55% hysteresis, a servo-actuated Falaj distribution gate on GPIO18 (external 5V rail), a hard 15-second dry-run pump lockout, and real-time MQTT/JSON telemetry.',
    ar: 'متحكم ESP32 بجهد 3.3V يقرأ مستشعر الرطوبة السعوي عبر منفذ ADC1 (GPIO34) الآمن مع Wi-Fi، بهسترة (تشغيل <30% وإيقاف >55%)، وبوابة فلج بسيرفو على GPIO18 (تغذية 5V خارجية)، ومهلة أمان 15 ثانية ضد التشغيل الجاف، وبث MQTT/JSON لحظي.',
  },
};

export const FALAJ_PINOUT_TABLE: FalajPinoutRow[] = [
  {
    componentPin: 'Capacitive Soil Sensor v1.2 — VCC',
    boardPin: 'ESP32 3V3',
    railOrSignal: '3.3V Regulated Sensor Supply',
    voltageDomain: '3.3V',
    note: {
      en: 'Powering from 3V3 keeps the analog output strictly within 0–3.3V, protecting ESP32 silicon.',
      ar: 'التغذية من 3V3 تضمن بقاء الجهد التناظري ضمن 0–3.3V لحماية شريحة ESP32 من التلف.',
    },
  },
  {
    componentPin: 'Capacitive Soil Sensor v1.2 — AOUT',
    boardPin: 'GPIO34 (ADC1_CH6)',
    railOrSignal: '0–3.3V 12-bit Analog Input',
    voltageDomain: '3.3V',
    note: {
      en: 'MANDATORY ADC1 pin: ESP32 ADC2 pins fail whenever Wi-Fi/MQTT is active. GPIO34 is input-only & Wi-Fi safe.',
      ar: 'منفذ ADC1 إلزامي: منافذ ADC2 تتعطل أثناء تشغيل Wi-Fi و MQTT، بينما GPIO34 آمن ومخصص للإدخال التناظري.',
    },
  },
  {
    componentPin: 'Falaj Gate Servo (SG90 / MG996R) — Signal',
    boardPin: 'GPIO18 (LEDC 50Hz PWM)',
    railOrSignal: '3.3V Control Signal (0° / 90°)',
    voltageDomain: '3.3V',
    note: {
      en: '3.3V PWM reliably drives the servo control input while staying off ESP32 boot strapping pins.',
      ar: 'إشارة 3.3V PWM تقود خط تحكم السيرفو بكفاءة وتبتعد تماماً عن منافذ الإقلاع الحرجة.',
    },
  },
  {
    componentPin: 'Falaj Gate Servo — VCC (+5V Power)',
    boardPin: 'External 5V / 2A Buck Rail (NOT ESP32 3V3)',
    railOrSignal: '5V High-Current Actuator Rail',
    voltageDomain: '5V_EXT',
    note: {
      en: 'NEVER power servos from ESP32 3V3/5V USB pins; stall spikes (500–900 mA) trigger Brownout resets.',
      ar: 'يُمنع تغذية السيرفو من منفذ ESP32 3V3؛ لأن تيار البدء (500–900mA) يسبب إعادة تشغيل Brownout فورية.',
    },
  },
  {
    componentPin: 'Pump Opto-Relay IN + 12V Drip Pump + 1N4007',
    boardPin: 'GPIO26 → Relay IN | 12V External Pump Loop',
    railOrSignal: '3.3V Trigger / Isolated 12V Load',
    voltageDomain: '12V_ISO',
    note: {
      en: 'Add 10kΩ pull-down on GPIO26 so pump stays OFF during boot, plus 1N4007 flyback diode across pump terminals.',
      ar: 'أضف مقاومة 10kΩ لأسفل على GPIO26 ليبقى الضخ متوقفاً عند الإقلاع، ودايود 1N4007 عكسياً على طرفي المضخة.',
    },
  },
  {
    componentPin: 'All Module & Power Supply Grounds',
    boardPin: 'Common GND Star Bus (ESP32 + 5V PSU + Sensor + Relay)',
    railOrSignal: '0V Shared Reference Rail',
    voltageDomain: 'COMMON_GND',
    note: {
      en: 'Without a shared GND between the 3.3V ESP32 and 5V servo PSU, the GPIO18 PWM signal floats and the gate jitters wildly.',
      ar: 'بدون ربط خط GND مشترك بين ESP32 بجهد 3.3V ومصدر السيرفو 5V، تتشوه إشارة GPIO18 وترتجف البوابة عشوائياً.',
    },
  },
];

export const FALAJ_PREDICT_QUESTIONS: PredictQuestion[] = [
  {
    id: 'fq1',
    prompt: {
      en: 'Why must the Capacitive Soil Moisture Sensor connect to ESP32 GPIO34 (ADC1) instead of GPIO4 or GPIO25 (ADC2) in this MQTT project?',
      ar: 'لماذا يجب توصيل مستشعر الرطوبة السعوي بمنفذ GPIO34 (ADC1) بدلاً من GPIO4 أو GPIO25 (ADC2) في هذا المشروع المتصل عبر MQTT؟',
    },
    codeHint: 'WiFi.begin(...) + analogRead(34) // ADC1_CH6',
    options: [
      {
        id: 'a',
        label: {
          en: 'ESP32 ADC2 hardware is shared with the Wi-Fi radio and stops reading once Wi-Fi/MQTT connects; ADC1 (GPIO32–39) works concurrently with Wi-Fi.',
          ar: 'عتاد ADC2 في ESP32 مشترك مع وحدة Wi-Fi ويتوقف عن القراءة فور الاتصال بالشبكة، بينما يعمل ADC1 (GPIO32–39) بالتزامن مع Wi-Fi.',
        },
      },
      {
        id: 'b',
        label: {
          en: 'GPIO34 is a 5V-tolerant pin whereas ADC2 pins are 1.8V.',
          ar: 'منفذ GPIO34 يتحمل جهد 5V بينما منافذ ADC2 تعمل بجهد 1.8V.',
        },
      },
      {
        id: 'c',
        label: {
          en: 'GPIO34 has an internal servo motor driver built inside the ESP32.',
          ar: 'منفذ GPIO34 يحتوي على مشغل سيرفو داخلي مدمج داخل ESP32.',
        },
      },
    ],
    correctOptionId: 'a',
    explanation: {
      en: 'Correct! On ESP32, the Wi-Fi radio claims the ADC2 subsystem. Wiring analog sensors to ADC1 (GPIO32–GPIO39, such as GPIO34) guarantees stable 12-bit readings while publishing MQTT telemetry.',
      ar: 'أحسنت! في معالج ESP32 تستحوذ وحدة Wi-Fi على محول ADC2، لذا فإن توصيل المجس التناظري بمنفذ ADC1 مثل GPIO34 يضمن استمرار القراءة بدقة 12-bit أثناء بث MQTT.',
    },
  },
  {
    id: 'fq2',
    prompt: {
      en: 'Our hysteresis band turns the pump ON below 30% moisture and OFF above 55%. If soil moisture rises from 25% to 42%, what happens to the pump and Falaj gate?',
      ar: 'نطاق الهسترة لدينا يشغّل المضخة تحت 30% ويوقفها فوق 55%. إذا ارتفعت رطوبة التربة من 25% إلى 42%، ماذا يحدث للمضخة وبوابة الفلج؟',
    },
    codeHint: 'ON < 30% | HOLD [30%..55%] | OFF > 55%',
    options: [
      {
        id: 'a',
        label: {
          en: 'The pump immediately turns OFF and the gate closes to 0° because 42% is above 30%.',
          ar: 'تتوقف المضخة فوراً وتغلق البوابة إلى 0° لأن 42% أعلى من 30%.',
        },
      },
      {
        id: 'b',
        label: {
          en: 'The pump stays ON and the Falaj gate stays OPEN at 90° until soil moisture exceeds 55%, preventing rapid relay chattering.',
          ar: 'تبقى المضخة قيد التشغيل وبوابة الفلج مفتوحة عند 90° حتى تتجاوز الرطوبة 55%، مما يمنع تذبذب الريليه السريع.',
        },
      },
      {
        id: 'c',
        label: {
          en: 'The servo moves halfway to 45° and pulses the relay every second.',
          ar: 'يتحرك السيرفو إلى المنتصف 45° ويفتح ويغلق الريليه كل ثانية.',
        },
      },
    ],
    correctOptionId: 'b',
    explanation: {
      en: 'Exactly! Inside the 30%–55% deadband, hysteresis remembers the previous state. Because irrigation started at 25%, it keeps watering smoothly until root-zone moisture crosses 55%.',
      ar: 'ممتاز! داخل النطاق الميت (30%–55%) تحفظ الهسترة الحالة السابقة؛ وبما أن الري بدأ عند 25% يستمر بسلاسة حتى تتجاوز رطوبة الجذور 55%.',
    },
  },
  {
    id: 'fq3',
    prompt: {
      en: 'Why does the firmware enforce a 15-second dry-run safety timeout (millis() - pumpStartMs >= 15000UL) even when soil moisture still reads 20%?',
      ar: 'لماذا تفرض البرمجية مهلة أمان للتشغيل الجاف مدتها 15 ثانية (millis() - pumpStartMs >= 15000UL) حتى لو بقيت قراءة التربة 20%؟',
    },
    codeHint: 'if (pumpRunning && millis() - pumpStartMs >= 15000UL) lockout = true;',
    options: [
      {
        id: 'a',
        label: {
          en: 'To protect the pump from burning out dry if the water tank is empty, a pipe burst, or the soil probe slipped out of the soil.',
          ar: 'لحماية المضخة من الاحتراق عند التشغيل الجاف في حال فرغ الخزان أو انفصل الأنبوب أو خرج مجس التربة من الأرض.',
        },
      },
      {
        id: 'b',
        label: {
          en: 'Because ESP32 Wi-Fi disconnects automatically after 15 seconds.',
          ar: 'لأن اتصال Wi-Fi في ESP32 ينقطع تلقائياً بعد 15 ثانية.',
        },
      },
      {
        id: 'c',
        label: {
          en: 'Because SG90 servos can only hold 90° for 15 seconds before losing calibration.',
          ar: 'لأن محرك السيرفو SG90 لا يستطيع البقاء عند 90° لأكثر من 15 ثانية.',
        },
      },
    ],
    correctOptionId: 'a',
    explanation: {
      en: 'Spot on! Real Gulf farms face empty cisterns or dislodged probes. A non-blocking millis() hard timeout shuts off the pump, closes the Falaj gate to 0°, and flags DRY_RUN_LOCKOUT over MQTT.',
      ar: 'صحيح تماماً! تواجه المزارع الخليجية احتمال جفاف الخزان أو خروج المجس؛ ومهلة الأمان عبر millis() توقف المضخة وتغلق البوابة إلى 0° وتنشر تنبيهاً عبر MQTT.',
    },
  },
];

export const FALAJ_INVESTIGATE_HOTSPOTS: FalajCodeHotspot[] = [
  {
    id: 'fh1',
    lineRange: 'Lines 6–12',
    codeExcerpt: 'const int SOIL_PIN = 34; const int SERVO_PIN = 18; const unsigned long DRY_RUN_MS = 15000UL;',
    title: {
      en: 'Safe 3.3V Pin Map & Constants',
      ar: 'خريطة المنافذ الآمنة وثوابت التحكم',
    },
    explanation: {
      en: 'Pin 34 belongs to ESP32 ADC1 (Wi-Fi safe), Pin 18 drives the 50 Hz Falaj gate servo safely away from boot strapping pins (GPIO0/2/12/15), and DRY_RUN_MS uses unsigned long (UL) to match millis().',
      ar: 'المنفذ 34 ضمن ADC1 الآمن مع Wi-Fi، والمنفذ 18 يقود سيرفو البوابة بعيداً عن منافذ الإقلاع الحرجة (GPIO0/2/12/15)، وتستخدم DRY_RUN_MS النوع unsigned long (UL) لتوافق millis().',
    },
  },
  {
    id: 'fh2',
    lineRange: 'Lines 22–26',
    codeExcerpt: 'int raw = analogRead(SOIL_PIN); int pct = map(raw, ADC_DRY, ADC_WET, 0, 100);',
    title: {
      en: 'Inverted 12-bit Capacitive Calibration',
      ar: 'المعايرة العكسية لمجس الرطوبة السعوي بدقة 12-bit',
    },
    explanation: {
      en: 'Capacitive soil probes output a HIGHER voltage in dry Gulf sand (ADC ~3100) and a LOWER voltage in moist soil (ADC ~1350). Reversing map(raw, ADC_DRY, ADC_WET, 0, 100) and clamping with constrain() outputs clean 0–100% moisture.',
      ar: 'يُخرج المجس السعوي جهداً أعلى في الرمل الجاف (ADC ~3100) وجهداً أقل في التربة الرطبة (ADC ~1350)، لذا نعكس حدود map() ثم نضبطها بـ constrain() بين 0 و 100%.',
    },
  },
  {
    id: 'fh3',
    lineRange: 'Lines 28–33',
    codeExcerpt: 'digitalWrite(PUMP_PIN, enable ? HIGH : LOW); falajGate.write(enable ? 90 : 0);',
    title: {
      en: 'Synchronized Pump & Falaj Gate Actuation',
      ar: 'تزامن المضخة مع بوابة الفلج الآلية',
    },
    explanation: {
      en: 'A single setIrrigation() helper guarantees the Falaj gate (GPIO18) always opens to 90° whenever the pump starts and closes to 0° whenever it stops—and stamps pumpStartMs = millis() to arm the 15s dry-run timer.',
      ar: 'دالة setIrrigation() الموحدة تضمن فتح بوابة الفلج (90°) مع بدء الضخ وإغلاقها (0°) عند التوقف، كما تسجل pumpStartMs = millis() لتفعيل عداد الأمان 15 ثانية.',
    },
  },
  {
    id: 'fh4',
    lineRange: 'Lines 55–66',
    codeExcerpt: 'if (!pumpRunning && soilPct < 30) ... else if (pumpRunning && soilPct > 55) ...',
    title: {
      en: '30%–55% Hysteresis & 15s Dry-Run Lockout',
      ar: 'نطاق الهسترة (30%–55%) وإقفال التشغيل الجاف 15s',
    },
    explanation: {
      en: 'Two separate thresholds create a 25% deadband so noisy soil readings never rapidly toggle the relay. Underneath, millis() - pumpStartMs >= 15000UL acts as a non-blocking watchdog that latches dryRunLockout = true if moisture fails to rise.',
      ar: 'عتبتان منفصلتان تشكلان نطاقاً ميتاً بعرض 25% يمنع تذبذب الريليه، ويراقب شرط millis() - pumpStartMs >= 15000UL زمن التشغيل دون تجميد البرنامج لإيقاف المضخة عند الجفاف.',
    },
  },
  {
    id: 'fh5',
    lineRange: 'Lines 35–43',
    codeExcerpt: 'snprintf(payload, sizeof(payload), "{\\"soil_moisture_pct\\":%d,...,\\"liters_saved\\":%.1f}", ...);',
    title: {
      en: 'Real-Time MQTT/JSON Telemetry Publisher',
      ar: 'ناشر بيانات القياس اللحظية عبر MQTT و JSON',
    },
    explanation: {
      en: 'Formats soil moisture, pump state, gate angle, lockout flag, and daily liters saved into a lightweight fixed-buffer JSON payload (zero String heap fragmentation on ESP32) ready for MQTT dashboards.',
      ar: 'ينسّق الرطوبة وحالة المضخة وزاوية البوابة واللترات الموفّرة ضمن مصفوفة char ثابتة بصيغة JSON (دون تجزئة ذاكرة ESP32) لإرسالها مباشرة إلى لوحات MQTT.',
    },
  },
];

export const FALAJ_RUBRIC: RubricCriterion[] = [
  {
    id: 'circuit',
    title: {
      en: '1. Safe 3.3V vs. 5V Hardware Architecture & Common GND',
      ar: '1. سلامة توزيع الجهد 3.3V مقابل 5V والخط الأرضي المشترك',
    },
    levels: [
      {
        level: 1,
        label: { en: '1 · Beginning', ar: '1 · مبتدئ' },
        descriptor: {
          en: 'Powers servo from ESP32 3V3 or wires sensor to 5V/ADC2, risking brownouts or pin damage.',
          ar: 'يغذّي السيرفو من 3V3 أو يصل المجس بـ 5V/ADC2 مما يهدد اللوحة بالتلف أو Brownout.',
        },
      },
      {
        level: 2,
        label: { en: '2 · Developing', ar: '2 · متطور' },
        descriptor: {
          en: 'Uses GPIO34 (ADC1) and external 5V servo rail, but omits shared GND or GPIO26 pull-down.',
          ar: 'يستخدم GPIO34 وتغذية 5V خارجية لكنه يغفل خط GND المشترك أو مقاومة GPIO26.',
        },
      },
      {
        level: 3,
        label: { en: '3 · Proficient', ar: '3 · متقن' },
        descriptor: {
          en: 'Clean 3.3V sensor rail (GPIO34), external 5V servo (GPIO18), isolated relay + diode, and shared GND.',
          ar: 'عزل صحيح لـ 3.3V على GPIO34 وتغذية 5V للسيرفو على GPIO18 وريليه مع دايود و GND مشترك.',
        },
      },
      {
        level: 4,
        label: { en: '4 · Exemplary', ar: '4 · متميز' },
        descriptor: {
          en: 'Full multi-rail safety + verified multimeter 3.3V checks, decoupling capacitor, and IP65 field enclosure plan.',
          ar: 'سلامة كاملة للجهود مع فحص بالمقياس الرقمي ومكثف تثبيت وخطة تغليف IP65 مقاومة للغبار.',
        },
      },
    ],
  },
  {
    id: 'code',
    title: {
      en: '2. ADC1 Calibration & 30%–55% Hysteresis Control',
      ar: '2. معايرة ADC1 ومنطق الهسترة (30%–55%)',
    },
    levels: [
      {
        level: 1,
        label: { en: '1 · Beginning', ar: '1 · مبتدئ' },
        descriptor: {
          en: 'Uses a single threshold (e.g., <40%) causing constant relay chattering around the boundary.',
          ar: 'يستخدم عتبة واحدة فقط مما يسبب تشغيلاً وإيقافاً متكرراً ومزعجاً للريليه.',
        },
      },
      {
        level: 2,
        label: { en: '2 · Developing', ar: '2 · متطور' },
        descriptor: {
          en: 'Implements ON <30% and OFF >55%, but forgets constrain(0,100) or inverts wet/dry ADC mapping.',
          ar: 'يطبق عتبتي 30% و 55% لكنه ينسى constrain(0,100) أو يعكس قراءة الرطوبة والجفاف.',
        },
      },
      {
        level: 3,
        label: { en: '3 · Proficient', ar: '3 · متقن' },
        descriptor: {
          en: 'Accurate inverted 12-bit ADC1 calibration + clean 30%–55% hysteresis holding state in deadband.',
          ar: 'معايرة 12-bit دقيقة على ADC1 وهسترة مستقرة تحفظ الحالة داخل النطاق 30%–55%.',
        },
      },
      {
        level: 4,
        label: { en: '4 · Exemplary', ar: '4 · متميز' },
        descriptor: {
          en: 'Adds multi-sample ADC averaging, disconnected-probe sanity check, and seasonal Gulf threshold tuning.',
          ar: 'يضيف متوسط قراءات متعددة وكشف فصل المجس مع ضبط عتبات صيفية وشتوية لمزارع الخليج.',
        },
      },
    ],
  },
  {
    id: 'testing',
    title: {
      en: '3. 15-Second Dry-Run Safety Timeout & Servo Gate Sync',
      ar: '3. مهلة الأمان 15 ثانية ضد التشغيل الجاف ومزامنة البوابة',
    },
    levels: [
      {
        level: 1,
        label: { en: '1 · Beginning', ar: '1 · مبتدئ' },
        descriptor: {
          en: 'Uses blocking delay(15000) or omits dry-run protection, risking burned-out pumps.',
          ar: 'يستخدم delay(15000) المجمدة أو يهمل حماية التشغيل الجاف مما يعرّض المضخة للاحتراق.',
        },
      },
      {
        level: 2,
        label: { en: '2 · Developing', ar: '2 · متطور' },
        descriptor: {
          en: 'Stops pump after 15s via millis(), but leaves the servo gate open at 90° or auto-restarts immediately.',
          ar: 'يوقف المضخة بعد 15 ثانية عبر millis() لكنه يترك البوابة مفتوحة أو يعيد التشغيل فوراً.',
        },
      },
      {
        level: 3,
        label: { en: '3 · Proficient', ar: '3 · متقن' },
        descriptor: {
          en: 'Non-blocking 15,000 ms timeout latches DRY_RUN_LOCKOUT, cuts pump, and closes GPIO18 gate to 0°.',
          ar: 'مهلة غير مجمدة 15,000ms تثبت DRY_RUN_LOCKOUT وتوقف المضخة وتغلق بوابة GPIO18 إلى 0°.',
        },
      },
      {
        level: 4,
        label: { en: '4 · Exemplary', ar: '4 · متميز' },
        descriptor: {
          en: 'Tested lockout with dry probe simulation, logs fault timestamp via MQTT, and requires safe manual reset.',
          ar: 'اختبر الإقفال ميدانياً ووثّق تنبيه العطل عبر MQTT مع آلية إعادة تفعيل يدوية آمنة.',
        },
      },
    ],
  },
  {
    id: 'reflection',
    title: {
      en: '4. MQTT/JSON Telemetry & 40% Date-Palm Water Savings Math',
      ar: '4. بث MQTT/JSON وحسابات توفير 40% من مياه النخيل',
    },
    levels: [
      {
        level: 1,
        label: { en: '1 · Beginning', ar: '1 · مبتدئ' },
        descriptor: {
          en: 'Prints raw ADC integers only; water-savings math is incomplete or missing units.',
          ar: 'يطبع أرقام ADC خام فقط مع حسابات توفير مياه ناقصة أو بدون وحدات قياس.',
        },
      },
      {
        level: 2,
        label: { en: '2 · Developing', ar: '2 · متطور' },
        descriptor: {
          en: 'Publishes valid JSON with soil moisture, and computes daily liters saved per palm correctly.',
          ar: 'ينشر JSON صالحاً بالرطوبة ويحسب اللترات الموفرة يومياً للنخلة الواحدة بشكل صحيح.',
        },
      },
      {
        level: 3,
        label: { en: '3 · Proficient', ar: '3 · متقن' },
        descriptor: {
          en: 'Publishes complete MQTT/JSON (moisture, gate, lockout, liters_saved) + solves all 3 palm-plot math steps.',
          ar: 'ينشر JSON متكاملاً عبر MQTT ويحل جميع خطوات مسألة التوفير اليومي والسنوي بالمتر المكعب.',
        },
      },
      {
        level: 4,
        label: { en: '4 · Exemplary', ar: '4 · متميز' },
        descriptor: {
          en: 'Secures MQTT with TLS/no hardcoded secrets (OWASP) and analyzes annual Gulf aquifer & desalination savings.',
          ar: 'يؤمّن MQTT بتشفير TLS دون كلمات مرور ثابتة (OWASP) ويحلل أثر التوفير السنوي على المياه الجوفية.',
        },
      },
    ],
  },
];

export const FALAJ_DRIVING_HIGHLIGHTS: Array<{
  metric: string;
  label: BilingualText;
}> = [
  {
    metric: '40%',
    label: { en: 'Target Water Waste Cut', ar: 'خفض هدر المياه المستهدف' },
  },
  {
    metric: '30%–55%',
    label: { en: 'Hysteresis Deadband', ar: 'نطاق الهسترة الآمن' },
  },
  {
    metric: '15s',
    label: { en: 'Dry-Run Pump Lockout', ar: 'مهلة أمان التشغيل الجاف' },
  },
  {
    metric: 'GPIO34 / 18',
    label: { en: '3.3V ADC1 + Gate Servo', ar: 'مدخل ADC1 + سيرفو البوابة' },
  },
];
