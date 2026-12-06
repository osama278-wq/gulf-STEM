import type { BilingualText } from '../types';

export interface HvacPinoutRow {
  component: string;
  esp32Pin: string;
  pullupOrBus: string;
  safetyNote: BilingualText;
}

export interface DhtComparisonRow {
  spec: BilingualText;
  dht11: string;
  dht22: string;
  gulfImpact: BilingualText;
}

export interface FaultInjectionCase {
  id: string;
  code: string;
  title: BilingualText;
  injectedSymptom: BilingualText;
  serialSnippet: string;
  buggyCode: string;
  options: Array<{
    id: string;
    label: BilingualText;
  }>;
  correctOptionId: string;
  verifiedExplanation: BilingualText;
}

export const HVAC_MODULE_META = {
  lessonCode: {
    en: 'Level 4 · IoT Climate Capstone L4.3',
    ar: 'المستوى 4 · مشروع إنترنت الأشياء والتبريد الذكي L4.3',
  } as BilingualText,
  title: {
    en: 'Zero-Waste Smart Classroom HVAC Controller',
    ar: 'نظام التحكم الذكي بالتكييف وإشغال الفصول',
  } as BilingualText,
  gradeBand: {
    en: 'Grades 10–12 · Sensor Fusion, OLED & OWASP IoT',
    ar: 'الصفوف 10–12 · دمج المستشعرات، شاشة OLED وأمن إنترنت الأشياء',
  } as BilingualText,
  drivingQuestion: {
    en: 'How can we engineer a sensor-driven climate controller that keeps Gulf classrooms comfortable while eliminating AC energy waste when rooms are empty or doors are left open?',
    ar: 'كيف نصمم متحكماً مناخياً يعتمد على المستشعرات ليحافظ على راحة الفصول الدراسية في الخليج ويلغي هدر طاقة التكييف عندما تخلو القاعات أو تُترك الأبواب مفتوحة؟',
  } as BilingualText,
  hardwareSummary: {
    en: 'ESP32 (3.3V) · DHT22 (GPIO4 + 10kΩ) · HC-SR501 PIR (GPIO27) · Door Reed (GPIO32 INPUT_PULLUP) · SSD1306 OLED (0x3C)',
    ar: 'ESP32 (3.3V) · مجس DHT22 (GPIO4 + 10kΩ) · حساس PIR (GPIO27) · مفتاح باب Reed (GPIO32) · شاشة OLED (0x3C)',
  } as BilingualText,
};

export const HVAC_HIGHLIGHTS: Array<{
  metric: string;
  label: BilingualText;
}> = [
  {
    metric: '2 min (millis)',
    label: { en: 'Non-Blocking Setback Timer', ar: 'مؤقت توفير غير معطِّل' },
  },
  {
    metric: '−40 to +80°C',
    label: { en: 'DHT22 Range (DHT11 Fails >50°C)', ar: 'مدى DHT22 (يفشل DHT11 فوق 50°C)' },
  },
  {
    metric: '0x3C OLED',
    label: { en: 'Live Temp, HI, Occ & kWh Saved', ar: 'عرض الحرارة ومؤشر الحرارة و kWh' },
  },
  {
    metric: 'secrets.h',
    label: { en: 'OWASP IoT Credential Hygiene', ar: 'حماية بيانات Wi-Fi وفق OWASP' },
  },
];

export const HVAC_PINOUT_TABLE: HvacPinoutRow[] = [
  {
    component: 'DHT22 (AM2302) Data Pin',
    esp32Pin: 'GPIO4 + 10kΩ Pull-Up → 3V3',
    pullupOrBus: '3.3V 1-Wire (External 10kΩ)',
    safetyNote: {
      en: 'External 10kΩ pull-up keeps the open-drain data bus crisp; poll no faster than once every 2.0–2.5 seconds or DHT22 returns NaN.',
      ar: 'مقاومة الرفع 10kΩ الخارجية إلى 3V3 تثبّت خط البيانات؛ ولا تقرأ المستشعر أسرع من كل ثانيتين وإلا سيعيد NaN.',
    },
  },
  {
    component: 'HC-SR501 PIR Motion OUT',
    esp32Pin: 'GPIO27 (Digital Input)',
    pullupOrBus: '3.3V Logic OUT (5V VIN Supply)',
    safetyNote: {
      en: 'HC-SR501 runs on 5V VIN internally regulated to 3.3V, so its OUT pin natively outputs 3.3V HIGH—safe directly on ESP32 GPIO27.',
      ar: 'يتغذى حساس HC-SR501 بجهد 5V لكنه يحتوي منظماً داخلياً يخرج إشارة 3.3V آمنة مباشرة على منفذ GPIO27.',
    },
  },
  {
    component: 'Magnetic Door Reed Switch',
    esp32Pin: 'GPIO32 ↔ GND (INPUT_PULLUP)',
    pullupOrBus: 'Internal 3.3V Pull-Up (Active-LOW)',
    safetyNote: {
      en: 'Door Closed (magnet near) pulls GPIO32 to LOW; Door Open releases GPIO32 to HIGH. Never use plain INPUT or EMI will cause random false door events.',
      ar: 'إغلاق الباب يسحب GPIO32 نحو LOW وفتحه يرفعه نحو HIGH؛ يحظر استخدام INPUT دون INPUT_PULLUP لتفادي القراءات العشوائية.',
    },
  },
  {
    component: 'SSD1306 128×64 I2C OLED',
    esp32Pin: 'GPIO21 (SDA) / GPIO22 (SCL) · 3V3',
    pullupOrBus: 'I2C Bus · Address 0x3C',
    safetyNote: {
      en: 'Draws ~20 mA from ESP32 3V3 rail; confirm address 0x3C (default on most 0.96" SSD1306 boards) via Wire I2C scanner if screen stays dark.',
      ar: 'تعمل على خط 3V3 وناقل I2C بالعنوان 0x3C؛ تأكد من عدم عكس SDA و SCL عند بقاء الشاشة سوداء.',
    },
  },
  {
    component: 'Opto-Isolated HVAC / Damper Relay',
    esp32Pin: 'GPIO19 (3.3V Control Signal)',
    pullupOrBus: 'Galvanically Isolated 5V Relay Coil',
    safetyNote: {
      en: 'Classroom prototypes simulate AC control via an opto-isolated low-voltage relay or LED/fan load—never touch 230V mains without licensed supervision.',
      ar: 'تُنفَّذ النماذج المدرسية عبر مرحّل معزول ضوئياً وحمل منخفض الجهد، ويُمنع تماماً التعامل المباشر مع كهرباء 230V.',
    },
  },
];

export const DHT_COMPARISON_TABLE: DhtComparisonRow[] = [
  {
    spec: { en: 'Operating Temperature Range', ar: 'نطاق درجة الحرارة التشغيلية' },
    dht11: '0°C to +50°C (Fails >50°C!)',
    dht22: '−40°C to +80°C',
    gulfImpact: {
      en: 'Gulf school window sills, attic plenums, and outdoor condensers regularly exceed 50°C in summer—causing DHT11 to saturate, drift, or output corrupted bytes.',
      ar: 'تتجاوز حواف النوافذ وأسقف التكييف في صيف الخليج 50°C بسهولة؛ فيتشبع DHT11 أو يتعطل بينما يظل DHT22 مستقراً حتى 80°C.',
    },
  },
  {
    spec: { en: 'Temperature Accuracy & Resolution', ar: 'دقة الحرارة والتدرج' },
    dht11: '±2.0°C (Integer 1°C steps)',
    dht22: '±0.5°C (0.1°C steps)',
    gulfImpact: {
      en: 'A ±2°C error can keep AC running 4°C colder than needed—wasting up to 20% electricity.',
      ar: 'خطأ ±2°C قد يُبقي المكيف يبرد أشد من اللازم بدرجات كاملة مما يهدر حتى 20% من الكهرباء.',
    },
  },
  {
    spec: { en: 'Relative Humidity Range', ar: 'نطاق الرطوبة النسبية' },
    dht11: '20%–80% RH (±5%)',
    dht22: '0%–100% RH (±2%)',
    gulfImpact: {
      en: 'Coastal Gulf cities (Doha, Dubai, Jeddah, Dammam) exceed 85–95% RH in summer, outside DHT11’s calibrated ceiling—skewing Heat Index calculations.',
      ar: 'تتجاوز رطوبة المدن الساحلية الخليجية 85% صيفاً خارج مدى DHT11، ما يفسد حساب مؤشر الحرارة Heat Index.',
    },
  },
];

export const FAULT_INJECTION_CASES: FaultInjectionCase[] = [
  {
    id: 'fault-dht-nan',
    code: 'FAULT-01 · GPIO4',
    title: {
      en: 'DHT22 Prints "NaN" Every Cycle on ESP32',
      ar: 'مجس DHT22 يطبع "NaN" في كل دورة على ESP32',
    },
    injectedSymptom: {
      en: 'OLED displays "T:nanC HI:nanC" and AC never turns on even though the classroom is 29°C.',
      ar: 'تعرض شاشة OLED عبارة "T:nanC" ولا يعمل التبريد رغم أن حرارة الفصل 29°C.',
    },
    serialSnippet:
      'WARN: DHT22 NaN | temp=nan | rh=nan (read called every 250ms, bare 3-pin sensor)',
    buggyCode: `void loop() {
  float t = dht.readTemperature(); // Polled every 250ms!
  delay(250); // No 10kOhm pull-up on bare DHT22 GPIO4
}`,
    options: [
      {
        id: 'a',
        label: {
          en: 'Add a 10kΩ pull-up resistor from GPIO4 to 3V3 and throttle reads to >= 2000 ms via millis().',
          ar: 'إضافة مقاومة رفع 10kΩ بين GPIO4 و 3V3 وتنظيم القراءة كل ثانيتين فأكثر عبر millis().',
        },
      },
      {
        id: 'b',
        label: {
          en: 'Connect DHT22 VCC to 5V and remove the resistor so the signal is stronger.',
          ar: 'توصيل DHT22 بجهد 5V وإزالة المقاومة لتقوية الإشارة.',
        },
      },
      {
        id: 'c',
        label: {
          en: 'Replace DHT22 with DHT11 so it samples faster in 52°C summer heat.',
          ar: 'استبدال DHT22 بحساس DHT11 لتسريع القراءة في حرارة الصيف 52°C.',
        },
      },
    ],
    correctOptionId: 'a',
    verifiedExplanation: {
      en: 'DHT22 uses an open-drain single-wire bus requiring a 10kΩ pull-up to 3V3 AND needs at least 2 seconds between conversions. Polling every 250 ms returns NaN immediately.',
      ar: 'يعتمد DHT22 على ناقل open-drain يحتاج مقاومة رفع 10kΩ إلى 3V3 وفاصلاً زمنياً لا يقل عن ثانيتين بين كل قراءة وأخرى.',
    },
  },
  {
    id: 'fault-floating-reed',
    code: 'FAULT-02 · GPIO32',
    title: {
      en: 'Door Reed Switch Flickers OPEN/CLOSED While Door Is Shut',
      ar: 'مفتاح الباب المغناطيسي يتذبذب عشوائياً رغم إغلاق الباب',
    },
    injectedSymptom: {
      en: 'OLED randomly flashes "DOOR:OPEN" and pauses the AC when students walk near the wiring.',
      ar: 'تومض الشاشة عشوائياً بعبارة "DOOR:OPEN" وتوقف المكيف عند اقتراب الطلاب من الأسلاك.',
    },
    serialSnippet:
      'GPIO32 raw sequence while door closed: 0, 1, 0, 1, 1, 0 (high-impedance floating input)',
    buggyCode: `void setup() {
  pinMode(PIN_DOOR_REED, INPUT); // Floating! No pull-up resistor enabled
}`,
    options: [
      {
        id: 'a',
        label: {
          en: 'Wire the reed switch between 5V and GPIO32 so it always reads HIGH.',
          ar: 'توصيل المفتاح بين 5V و GPIO32 ليبقى HIGH دائماً.',
        },
      },
      {
        id: 'b',
        label: {
          en: 'Use pinMode(32, INPUT_PULLUP) with switch to GND so closed=LOW and open=HIGH deterministically.',
          ar: 'استخدام pinMode(32, INPUT_PULLUP) مع توصيل المفتاح إلى GND لضمان LOW عند الإغلاق و HIGH عند الفتح.',
        },
      },
      {
        id: 'c',
        label: {
          en: 'Move the reed switch to GPIO34 because GPIO34 has a stronger internal pull-up.',
          ar: 'نقل المفتاح إلى GPIO34 لأنه يملك مقاومة رفع داخلية أقوى.',
        },
      },
    ],
    correctOptionId: 'b',
    verifiedExplanation: {
      en: 'An unpulled INPUT pin floats like an antenna picking up 50/60 Hz mains EMI. GPIO32 supports ESP32 internal INPUT_PULLUP (note: GPIO34–39 lack internal pull-ups!).',
      ar: 'المنفذ المضبوط كـ INPUT دون مقاومة رفع يلتقط تشويش الكهرباء؛ تفعيل INPUT_PULLUP على GPIO32 يحسم الحالة (علماً أن GPIO34–39 لا تملك مقاومات رفع داخلية).',
    },
  },
  {
    id: 'fault-blocking-delay',
    code: 'FAULT-03 · millis()',
    title: {
      en: 'Controller Ignores Students Re-Entering During 2-Minute Countdown',
      ar: 'يتجاهل النظام دخول الطلاب أو فتح الباب طوال دقيقتي المؤقت',
    },
    injectedSymptom: {
      en: 'When the room briefly empties, OLED freezes for 120 seconds and ignores PIR motion or door alerts.',
      ar: 'عند خلو الفصل لحظياً تتجمد شاشة OLED لمدة 120 ثانية ولا يستجيب النظام لحركة الطلاب أو فتح الباب.',
    },
    serialSnippet:
      'Room empty -> entering delay(120000)... [CPU frozen: 0 OLED updates, 0 PIR reads for 120s]',
    buggyCode: `if (digitalRead(PIN_PIR) == LOW) {
  delay(120000); // BLOCKS entire ESP32 loop for 2 full minutes!
  enterEcoSetback();
}`,
    options: [
      {
        id: 'a',
        label: {
          en: 'Replace delay(120000) with a non-blocking millis() timestamp check (now - lastMotionMs >= 120000UL).',
          ar: 'استبدال delay(120000) بفحص زمني غير معطّل عبر millis() للمقارنة (now - lastMotionMs >= 120000UL).',
        },
      },
      {
        id: 'b',
        label: {
          en: 'Increase baud rate from 115200 to 921600 so delay(120000) finishes faster.',
          ar: 'رفع سرعة الاتصال التسلسلي إلى 921600 لتسريع انتهاء delay(120000).',
        },
      },
      {
        id: 'c',
        label: {
          en: 'Use two delay(60000) calls back-to-back instead of one delay(120000).',
          ar: 'استخدام استدعاءين delay(60000) متتاليين بدلاً من delay(120000).',
        },
      },
    ],
    correctOptionId: 'a',
    verifiedExplanation: {
      en: 'Blocking delay() halts sensor polling, OLED refreshes, and Wi-Fi keepalives. Tracking lastMotionMs with millis() lets the ESP32 immediately cancel setback the millisecond a student walks in.',
      ar: 'دالة delay() تجمّد المعالج بالكامل؛ بينما تتبع lastMotionMs عبر millis() يبقي المستشعرات وشاشة OLED و Wi-Fi مستجيبة فوراً.',
    },
  },
  {
    id: 'fault-oled-i2c',
    code: 'FAULT-04 · 0x3C',
    title: {
      en: 'SSD1306 OLED Stays Blank Even Though ESP32 Serial Monitor Works',
      ar: 'تبقى شاشة SSD1306 OLED سوداء رغم عمل شاشة الاتصال التسلسلي',
    },
    injectedSymptom: {
      en: 'Serial Monitor prints "ERR: SSD1306 OLED not found at 0x3C" right after boot.',
      ar: 'تظهر رسالة "ERR: SSD1306 OLED not found at 0x3C" فور إقلاع المعالج.',
    },
    serialSnippet:
      'I2C Scanner: Scanning GPIO21(SDA)/GPIO22(SCL)... Found device at 0x3C only after fixing SDA/SCL',
    buggyCode: `Wire.begin(22, 21); // SDA and SCL pins accidentally swapped!
display.begin(SSD1306_SWITCHCAPVCC, 0x3D); // Wrong I2C address`,
    options: [
      {
        id: 'a',
        label: {
          en: 'Power the SSD1306 OLED from 12V to boost display contrast.',
          ar: 'تغذية شاشة OLED بجهد 12V لرفع سطوع العرض.',
        },
      },
      {
        id: 'b',
        label: {
          en: 'Wire SDA→GPIO21, SCL→GPIO22 with Wire.begin(21, 22) and verify address 0x3C via I2C scanner.',
          ar: 'توصيل SDA إلى GPIO21 و SCL إلى GPIO22 عبر Wire.begin(21, 22) والتحقق من العنوان 0x3C بماسح I2C.',
        },
      },
      {
        id: 'c',
        label: {
          en: 'Disconnect GND from the OLED so it floats at 3.3V.',
          ar: 'فصل سلك GND من الشاشة لتعمل على 3.3V.',
        },
      },
    ],
    correctOptionId: 'b',
    verifiedExplanation: {
      en: 'Standard ESP32 I2C uses SDA=GPIO21 and SCL=GPIO22, and 0.96" SSD1306 displays default to 0x3C (not 0x3D). Running an I2C scanner confirms wiring and address in seconds.',
      ar: 'منافذ I2C القياسية في ESP32 هي SDA=GPIO21 و SCL=GPIO22 والعنوان الافتراضي لشاشة SSD1306 هو 0x3C.',
    },
  },
];
