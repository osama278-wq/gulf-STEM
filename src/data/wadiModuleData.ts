import type { BilingualText, RubricCriterion } from '../types';

export interface WadiPinoutRow {
  component: string;
  esp32Pin: string;
  voltageSpec: string;
  safetyNote: BilingualText;
}

export interface CircuitChecklistItem {
  id: string;
  code: string;
  category: BilingualText;
  title: BilingualText;
  verifyStep: BilingualText;
}

export const WADI_MODULE_META = {
  lessonCode: {
    en: 'Level 4 · Remote Solar Telemetry Capstone L4.4',
    ar: 'المستوى 4 · مشروع التخرج للرصد الشمسي عن بُعد L4.4',
  } as BilingualText,
  title: {
    en: 'Solar Wadi Flash-Flood & Tank Telemetry Node',
    ar: 'نظام الإنذار المبكر للأودية وخزانات المياه',
  } as BilingualText,
  gradeBand: {
    en: 'Grades 11–12 · Acoustics, Deep Sleep & Remote IoT',
    ar: 'الصفوف 11–12 · الموجات فوق الصوتية، النوم العميق وإنترنت الأشياء',
  } as BilingualText,
  drivingQuestion: {
    en: 'How can a solar-powered wireless sensor node distinguish between normal water levels and a dangerous flash-flood surge in a remote wadi or rooftop tank?',
    ar: 'كيف يمكن لعقدة استشعار لاسلكية تعمل بالطاقة الشمسية أن تميّز بين منسوب المياه الطبيعي وموجة السيل الجارف الخطرة في وادٍ ناءٍ أو خزان سطحي؟',
  } as BilingualText,
  hardwareSummary: {
    en: 'ESP32 Deep Sleep (10 µA) · Ultrasonic ECHO (GPIO18 via 1kΩ/2kΩ) · TRIG (GPIO5) · Strobe + Siren · Solar LiFePO4',
    ar: 'ESP32 بالنوم العميق (10 µA) · منفذ ECHO (GPIO18 عبر مقسم 1kΩ/2kΩ) · TRIG (GPIO5) · إنذار ضوئي وصوتي · بطارية شمسية',
  } as BilingualText,
};

export const WADI_HIGHLIGHTS: Array<{
  metric: string;
  label: BilingualText;
}> = [
  {
    metric: '1kΩ / 2kΩ → 3.33V',
    label: { en: 'Safe ECHO Divider on GPIO18', ar: 'مقسم جهد آمن لمنفذ GPIO18' },
  },
  {
    metric: '≥ 10 cm/min',
    label: { en: 'Flash-Flood Surge Trigger', ar: 'عتبة تسارع السيل الجارف' },
  },
  {
    metric: '10 µA Sleep',
    label: { en: 'ESP32 Deep Sleep Power Mode', ar: 'تيار النوم العميق لـ ESP32' },
  },
  {
    metric: 'v(T) = 331.3+0.606T',
    label: { en: 'Gulf Heat Sound Compensation', ar: 'تعويض سرعة الصوت بالحرارة' },
  },
];

export const WADI_PINOUT_TABLE: WadiPinoutRow[] = [
  {
    component: 'Ultrasonic ECHO → 1kΩ → Node → 2kΩ → GND',
    esp32Pin: 'GPIO18 (at 1kΩ/2kΩ Midpoint)',
    voltageSpec: '5.0V → 3.33V Safe Scaled Input',
    safetyNote: {
      en: 'MANDATORY: 1kΩ connects to sensor ECHO and 2kΩ connects to GND so V_out = 5V × (2k / 3k) = 3.33V. Reversing 1kΩ and 2kΩ gives 1.67V (fails HIGH threshold); omitting them feeds 5V and destroys GPIO18.',
      ar: 'إلزامي: توصل 1kΩ بطرف ECHO و 2kΩ بـ GND فيصبح الجهد 3.33V؛ عكس المقاومتين يخفض الإشارة إلى 1.67V، وحذفهما يدمر منفذ GPIO18 بجهد 5V.',
    },
  },
  {
    component: 'Ultrasonic TRIG Input',
    esp32Pin: 'GPIO5 (Digital Output)',
    voltageSpec: '3.3V Trigger Pulse (10 µs)',
    safetyNote: {
      en: 'ESP32 3.3V HIGH reliably triggers 5V HC-SR04 and waterproof JSN-SR04T transducers without a level shifter.',
      ar: 'نبضة 3.3V لمدة 10 µs من ESP32 كافية لتفعيل مدخل TRIG في كل من HC-SR04 و JSN-SR04T المقاوم للماء.',
    },
  },
  {
    component: 'Visual Strobe Warning LED (+ 220Ω)',
    esp32Pin: 'GPIO25 (Digital Output)',
    voltageSpec: '3.3V Output (or NPN Driver)',
    safetyNote: {
      en: 'Flashes high-visibility amber alert beacon at wadi road crossings whenever rate-of-rise >= 10 cm/min.',
      ar: 'يشغّل مصباح التحذير الكهرماني عالي الوضوح عند معابر الأودية فور تجاوز التسارع 10 cm/min.',
    },
  },
  {
    component: 'Piezo Alarm Siren (via 2N2222 NPN)',
    esp32Pin: 'GPIO26 → 1kΩ Base → NPN',
    voltageSpec: '3.3V Base Drive / 5V Siren',
    safetyNote: {
      en: 'Drive loud outdoor piezo sirens through an NPN transistor so current does not exceed ESP32’s 12 mA safe GPIO limit.',
      ar: 'قُد صافرة الإنذار عبر ترانزستور NPN حتى لا يتجاوز التيار الحد الآمن لمنفذ ESP32 (12 mA).',
    },
  },
  {
    component: 'Ambient Temp Sensor (DS18B20 / DHT22)',
    esp32Pin: 'GPIO4 (+ Pull-Up → 3V3)',
    voltageSpec: '3.3V Digital Input',
    safetyNote: {
      en: 'Supplies real-time desert air temperature T (°C) for speed-of-sound compensation v(T) = 331.3 + 0.606·T.',
      ar: 'يزوّد المعالج بحرارة الهواء الصحراوي لحظياً لتعويض تغير سرعة الصوت في المسافات الفوق صوتية.',
    },
  },
  {
    component: '6V 2W Solar Panel + 3.2V LiFePO4 Pack',
    esp32Pin: 'Solar Charger → 3.3V LDO / 5V Boost',
    voltageSpec: '2000 mAh LiFePO4 (Heat-Safe)',
    safetyNote: {
      en: 'LiFePO4 cells tolerate 60°C Gulf ambient enclosures far safer than standard LiPo pouches; use a low-quiescent (<5 µA) LDO.',
      ar: 'تتحمل خلايا LiFePO4 حرارة الصناديق الصحراوية حتى 60°C بأمان أعلى بكثير من بطاريات LiPo العادية.',
    },
  },
];

export const CIRCUIT_DIAGRAM_CHECKLIST: CircuitChecklistItem[] = [
  {
    id: 'chk-divider-orient',
    code: 'CHK-01 · 1kΩ/2kΩ',
    category: { en: '3.3V Protection', ar: 'حماية جهد 3.3V' },
    title: {
      en: 'Verified 1kΩ (top, ECHO) and 2kΩ (bottom, GND) orientation on GPIO18',
      ar: 'التحقق من ترتيب المقاومتين: 1kΩ جهة ECHO و 2kΩ جهة GND على GPIO18',
    },
    verifyStep: {
      en: 'Measure midpoint with a multimeter before connecting ESP32: 5.0V input must read 3.30–3.35V.',
      ar: 'قس نقطة المنتصف بالملتيميتر قبل توصيل ESP32: يجب أن يعطي دخل 5.0V قراءة بين 3.30V و 3.35V.',
    },
  },
  {
    id: 'chk-common-gnd',
    code: 'CHK-02 · Star-GND',
    category: { en: 'Ground Integrity', ar: 'سلامة التأريض' },
    title: {
      en: 'Shared Common GND between ultrasonic 5V boost rail, divider 2kΩ, siren NPN, and ESP32',
      ar: 'توحيد خط GND المشترك بين رافع 5V ومقاومة 2kΩ وترانزستور الصافرة و ESP32',
    },
    verifyStep: {
      en: 'Run multimeter continuity beep test across every ground node with battery disconnected.',
      ar: 'اختبر استمرارية التوصيل بالملتيميتر بين جميع نقاط الأرضي قبل توصيل البطارية.',
    },
  },
  {
    id: 'chk-blind-zone',
    code: 'CHK-03 · 20cm Clear',
    category: { en: 'Acoustic Mounting', ar: 'التثبيت الصوتي' },
    title: {
      en: 'Mounted waterproof JSN-SR04T transducer >= 20 cm above max possible flood/tank crest',
      ar: 'تثبيت الحساس المقاوم للماء بارتفاع لا يقل عن 20 cm فوق أعلى منسوب ممكن للماء',
    },
    verifyStep: {
      en: 'Prevents ultrasonic blind-zone wrap-around where submerged sensors misread as empty.',
      ar: 'يمنع دخول سطح الماء في المنطقة العمياء للحساس حتى لا تعطي قراءات خاطئة عند الامتلاء.',
    },
  },
  {
    id: 'chk-deep-sleep-ldo',
    code: 'CHK-04 · 10 µA',
    category: { en: 'Power Budget', ar: 'ميزانية الطاقة' },
    title: {
      en: 'Verified power-switch MOSFET cuts 5V ultrasonic rail during ESP32 Deep Sleep',
      ar: 'التحقق من فصل تغذية الحساس 5V أثناء النوم العميق لبلوغ تيار 10 µA',
    },
    verifyStep: {
      en: 'An always-on HC-SR04 draws ~15 mA continuously, wiping out 10 µA Deep Sleep savings.',
      ar: 'بقاء الحساس متصلاً بالكهرباء يسحب 15 mA باستمرار ويلغي فائدة النوم العميق كلياً.',
    },
  },
  {
    id: 'chk-temp-probe',
    code: 'CHK-05 · v(T)',
    category: { en: 'Calibration', ar: 'المعايرة الحرارية' },
    title: {
      en: 'Shaded ambient temperature probe wired on GPIO4 with pull-up for sound compensation',
      ar: 'توصيل مجس حرارة الهواء المظلل على GPIO4 مع مقاومة رفع لتعويض سرعة الصوت',
    },
    verifyStep: {
      en: 'Shield probe from direct sunlight so air temperature reflects the acoustic path accurately.',
      ar: 'احجب المجس عن أشعة الشمس المباشرة ليقيس حرارة الهواء الفعلية في مسار الموجة.',
    },
  },
  {
    id: 'chk-siren-driver',
    code: 'CHK-06 · Alarm',
    category: { en: 'Actuator Safety', ar: 'حماية المخارج' },
    title: {
      en: 'Strobe LED has 220Ω series resistor and piezo siren uses NPN transistor + 1kΩ base resistor',
      ar: 'وجود مقاومة 220Ω مع مصباح التحذير وترانزستور NPN مع مقاومة قاعدة 1kΩ للصافرة',
    },
    verifyStep: {
      en: 'Prevents GPIO25/GPIO26 over-current brownouts right when an emergency alert triggers.',
      ar: 'يمنع سحب تيار زائد على GPIO25/26 وإعادة تشغيل الشريحة لحظة إطلاق الإنذار.',
    },
  },
  {
    id: 'chk-solar-bms',
    code: 'CHK-07 · LiFePO4',
    category: { en: 'Solar & Thermal', ar: 'الطاقة الشمسية' },
    title: {
      en: 'LiFePO4 battery protected by BMS + reverse-blocking Schottky diode from 6V solar panel',
      ar: 'حماية بطارية LiFePO4 بلوحة BMS ودايود شوتكي لمنع تفريغ البطارية ليلاً نحو اللوح',
    },
    verifyStep: {
      en: 'Confirm solar panel open-circuit voltage stays within charger IC maximum input spec.',
      ar: 'تأكد من أن جهد اللوح الشمسي المفتوح ضمن الحد الأقصى لدارة الشحن الشمسية.',
    },
  },
  {
    id: 'chk-ip65-wdt',
    code: 'CHK-08 · IP65/WDT',
    category: { en: 'Field Reliability', ar: 'الموثوقية الميدانية' },
    title: {
      en: 'IP65 waterproof enclosure with downward cable glands & RTC_DATA_ATTR verified across sleep',
      ar: 'صندوق محكم بمعيار IP65 مع منافذ كابلات سفلية واختبار بقاء RTC_DATA_ATTR بعد النوم',
    },
    verifyStep: {
      en: 'Verify bootCount increments across Deep Sleep wakes and Watchdog recovers hung Wi-Fi.',
      ar: 'تأكد من تزايد عداد bootCount بعد كل استيقاظ ومن استرداد الشبكة عند انقطاع الإشارة.',
    },
  },
];

export const CAPSTONE_PRESENTATION_RUBRIC: RubricCriterion[] = [
  {
    id: 'cap-problem',
    title: {
      en: '1. Gulf Flood/Water Problem Definition & Field Constraints',
      ar: '1. صياغة تحدي السيول/المياه الخليجي والقيود الميدانية',
    },
    levels: [
      {
        level: 1,
        label: { en: 'Emerging', ar: 'مبتدئ' },
        descriptor: {
          en: 'Mentions flooding generally without distinguishing static height from surge rate.',
          ar: 'يذكر السيول بشكل عام دون التفريق بين المنسوب الثابت ومعدل الارتفاع المفاجئ.',
        },
      },
      {
        level: 2,
        label: { en: 'Developing', ar: 'نامٍ' },
        descriptor: {
          en: 'Explains wadi or tank monitoring with basic threshold alerts.',
          ar: 'يشرح مراقبة الوادي أو الخزان مع عتبة إنذار بسيطة.',
        },
      },
      {
        level: 3,
        label: { en: 'Proficient', ar: 'متقن' },
        descriptor: {
          en: 'Quantifies both water height and cm/min rate-of-rise with clear local/cloud alert rules.',
          ar: 'يحدد المنسوب ومعدل الارتفاع (cm/min) مع قواعد واضحة للإنذار المحلي والسحابي.',
        },
      },
      {
        level: 4,
        label: { en: 'Exemplary', ar: 'متميز' },
        descriptor: {
          en: 'Connects Gulf wadi hydrology, IP65 heat resilience, false-alarm filtering, and civil-defense impact.',
          ar: 'يربط هيدرولوجيا الأودية الخليجية وحماية IP65 وتصفية الإنذارات الكاذبة بالأثر المجتمعي.',
        },
      },
    ],
  },
  {
    id: 'cap-hardware',
    title: {
      en: '2. Ultrasonic Physics & 1kΩ/2kΩ 3.3V Hardware Safety',
      ar: '2. فيزياء الموجات فوق الصوتية وسلامة مقسم 1kΩ/2kΩ',
    },
    levels: [
      {
        level: 1,
        label: { en: 'Emerging', ar: 'مبتدئ' },
        descriptor: {
          en: 'Wires 5V Echo directly to ESP32 or omits speed-of-sound temperature effects.',
          ar: 'يوصل 5V مباشرة إلى ESP32 أو يتجاهل أثر الحرارة على سرعة الصوت.',
        },
      },
      {
        level: 2,
        label: { en: 'Developing', ar: 'نامٍ' },
        descriptor: {
          en: 'Includes resistor divider on GPIO18 with fixed 343 m/s formula.',
          ar: 'يستخدم مقسم جهد على GPIO18 مع سرعة صوت ثابتة 343 m/s.',
        },
      },
      {
        level: 3,
        label: { en: 'Proficient', ar: 'متقن' },
        descriptor: {
          en: 'Verifies 3.33V on GPIO18 with multimeter and applies v(T) = 331.3 + 0.606·T compensation.',
          ar: 'يتحقق من 3.33V على GPIO18 ويطبّق معادلة تعويض سرعة الصوت بالحرارة بدقة.',
        },
      },
      {
        level: 4,
        label: { en: 'Exemplary', ar: 'متميز' },
        descriptor: {
          en: 'Combines 5-sample median filtering, blind-zone margin, and empirical error analysis at 45°C.',
          ar: 'يدمج مرشح الوسيط لـ 5 عينات وهامش المنطقة العمياء وتحليل الخطأ العملي عند 45°C.',
        },
      },
    ],
  },
  {
    id: 'cap-power',
    title: {
      en: '3. Deep Sleep (10 µA) Energy Budgeting & Solar Autonomy',
      ar: '3. ميزانية طاقة النوم العميق (10 µA) والاستقلالية الشمسية',
    },
    levels: [
      {
        level: 1,
        label: { en: 'Emerging', ar: 'مبتدئ' },
        descriptor: {
          en: 'Runs ESP32 continuously on Wi-Fi without calculating battery life.',
          ar: 'يشغّل ESP32 بوضع Wi-Fi مستمر دون حساب عمر البطارية.',
        },
      },
      {
        level: 2,
        label: { en: 'Developing', ar: 'نامٍ' },
        descriptor: {
          en: 'Uses Deep Sleep timer but omits peripheral quiescent drain or usable capacity margin.',
          ar: 'يستخدم النوم العميق لكنه يغفل تيار الحساسات أو هامش السعة القابلة للاستخدام.',
        },
      },
      {
        level: 3,
        label: { en: 'Proficient', ar: 'متقن' },
        descriptor: {
          en: 'Computes accurate duty-cycle I_avg and multi-week battery autonomy with RTC state retention.',
          ar: 'يحسب متوسط التيار I_avg وعمر البطارية بالأسابيع بدقة مع حفظ القراءة في RTC.',
        },
      },
      {
        level: 4,
        label: { en: 'Exemplary', ar: 'متميز' },
        descriptor: {
          en: 'Sizes LiFePO4 + solar recharge surplus for multi-day dust storms and justifies 5V sensor power-gating.',
          ar: 'يصمم فائض الشحن الشمسي لبطارية LiFePO4 لأيام الغبار مع بوابة فصل لتغذية الحساس.',
        },
      },
    ],
  },
  {
    id: 'cap-demo',
    title: {
      en: '4. Live Prototype Demo, Telemetry & Bilingual Engineering Defense',
      ar: '4. العرض العملي الحي والبيانات السحابية والمناقشة الهندسية',
    },
    levels: [
      {
        level: 1,
        label: { en: 'Emerging', ar: 'مبتدئ' },
        descriptor: {
          en: 'Shows static slides without live sensor telemetry or alarm demonstration.',
          ar: 'يعرض شرائح ثابتة دون تجربة حية للمستشعر أو إطلاق الإنذار.',
        },
      },
      {
        level: 2,
        label: { en: 'Developing', ar: 'نامٍ' },
        descriptor: {
          en: 'Demonstrates distance reading but struggles to explain rate-of-rise or cloud JSON.',
          ar: 'يعرض قياس المسافة لكنه يواجه صعوبة في شرح معدل الارتفاع أو حزمة JSON.',
        },
      },
      {
        level: 3,
        label: { en: 'Proficient', ar: 'متقن' },
        descriptor: {
          en: 'Runs live surge test triggering strobe, siren, and cloud alert while clearly presenting schematic & math.',
          ar: 'يجري اختبار سيل حي يشغّل الإنذار الضوئي والصوتي والسحابي مع عرض واضح للمخطط والحسابات.',
        },
      },
      {
        level: 4,
        label: { en: 'Exemplary', ar: 'متميز' },
        descriptor: {
          en: 'Defends architecture fluently with bilingual terminology, circuit checklist proof, and field scaling plan.',
          ar: 'يدافع عن التصميم بطلاقة باستخدام المصطلحات الهندسية وإثبات قائمة فحص الدائرة وخطة التوسع الميداني.',
        },
      },
    ],
  },
];
