/**
 * Foundation Pathway (Ages 11–14 · Grades 6–9)
 *
 * Source: "Foundations and Architecture for a Bilingual STEM, Robotics, Arduino,
 * ESP32, and IoT Curriculum for Arab Gulf Students (Ages 11–14)" — Sections 6–10,
 * 14–16 and 20. Nine-stage spiral model, 160 instructional hours, feeding the
 * Grades 10–12 mastery tracks (Track 1–4) already in this lab.
 */
import type { BilingualText } from '../types';
import type { TrackNumber } from '../lib/diagnosticQuiz';

export type StageId = 'S1' | 'S2' | 'S3' | 'S4' | 'S5' | 'S6' | 'S7' | 'S8' | 'S9';
export type ProgrammingPhase = 'blocks' | 'dual' | 'text';

export interface PathwayStage {
  id: StageId;
  number: number;
  title: BilingualText;
  hours: number;
  phase: ProgrammingPhase;
  platforms: string[];
  prerequisites: StageId[];
  enables: StageId[];
  objective: BilingualText;
  concepts: BilingualText;
  experiment: BilingualText;
  guidedProject: BilingualText;
  independentProject: BilingualText;
  assessment: BilingualText;
  outcome: BilingualText;
  gate: BilingualText;
  /** The Grades 10–12 track a learner can continue into after this stage. */
  bridgeTrack?: TrackNumber;
}

export const PATHWAY_META = {
  totalHours: 160,
  ageBand: { en: 'Ages 11–14 · Grades 6–9', ar: 'الأعمار 11–14 · الصفوف 6–9' },
  pacing: {
    en: 'One academic year at ~4 h/week, or two years at ~2 h/week',
    ar: 'سنة دراسية واحدة بمعدل 4 ساعات أسبوعياً تقريباً، أو سنتان بمعدل ساعتين أسبوعياً',
  },
  balance: {
    en: 'Every stage: 35% concept & simulation · 35% guided lab · 30% open challenge',
    ar: 'كل مرحلة: 35% مفاهيم ومحاكاة · 35% مختبر موجّه · 30% تحدٍّ مفتوح',
  },
} as const;

export const PATHWAY_PRINCIPLES: BilingualText[] = [
  { en: 'Model the logic before coding', ar: 'صمّم المنطق قبل كتابة الكود' },
  { en: 'Understand the circuit before wiring', ar: 'افهم الدائرة قبل توصيلها' },
  { en: 'Simulate before powering', ar: 'حاكِ قبل أن توصل الطاقة' },
  { en: 'Diagnose systematically after failing', ar: 'شخّص العطل بمنهجية بعد الإخفاق' },
];

export const EVIDENCE_HIGHLIGHTS: Array<{ value: string; label: BilingualText; detail: BilingualText }> = [
  {
    value: 'g = 0.66',
    label: { en: 'Integrated STEM → achievement', ar: 'STEM المتكامل ← التحصيل' },
    detail: { en: '40 studies · 15,577 students (2024)', ar: '40 دراسة · 15,577 طالباً (2024)' },
  },
  {
    value: 'SMD = 0.56',
    label: { en: 'Robotics → computational thinking', ar: 'الروبوتات ← التفكير الحاسوبي' },
    detail: { en: '27 K–12 studies (2024)', ar: '27 دراسة في التعليم المدرسي (2024)' },
  },
  {
    value: 'ES = 0.69',
    label: { en: 'Self-regulated digital learning', ar: 'التعلّم الرقمي المنظَّم ذاتياً' },
    detail: { en: 'Goal-setting, self-monitoring, reflection', ar: 'تحديد الأهداف، المراقبة الذاتية، التأمل' },
  },
  {
    value: '160 h',
    label: { en: 'Full-year spiral, not short workshops', ar: 'منهج حلزوني لعام كامل لا ورش قصيرة' },
    detail: { en: 'Nine stages, gated by evidence', ar: 'تسع مراحل تُجتاز بالدليل' },
  },
];

export const PROGRAMMING_PHASES: Array<{
  id: ProgrammingPhase;
  title: BilingualText;
  tools: string;
  stages: string;
  why: BilingualText;
}> = [
  {
    id: 'blocks',
    title: { en: 'Pure visual blocks', ar: 'لبنات برمجية مرئية' },
    tools: 'Scratch 3.0',
    stages: 'S1–S2',
    why: {
      en: 'Zero syntax errors and a native Arabic interface, so all working memory goes to algorithms.',
      ar: 'لا أخطاء في الصياغة، وواجهة عربية كاملة، فتتجه الذاكرة العاملة كلها إلى بناء الخوارزمية.',
    },
  },
  {
    id: 'dual',
    title: { en: 'Blocks and C++ side by side', ar: 'اللبنات و C++ جنباً إلى جنب' },
    tools: 'Tinkercad Circuits',
    stages: 'S3–S4a',
    why: {
      en: 'Snapping a block writes live C++ next to it: students learn to read code before they type it.',
      ar: 'كل لبنة تُولِّد كود C++ مباشرةً بجانبها؛ فيتعلم الطالب قراءة الكود قبل كتابته.',
    },
  },
  {
    id: 'text',
    title: { en: 'Scaffolded text C++', ar: 'كتابة C++ بدعم تدريجي' },
    tools: 'Arduino IDE · Wokwi',
    stages: 'S4b–S9',
    why: {
      en: 'Use–Modify–Create templates and syntax checklists, then the 3.3 V ESP32 in Wokwi before hardware.',
      ar: 'قوالب «استخدم–عدّل–ابتكر» وقوائم تدقيق الصياغة، ثم ESP32 بجهد 3.3V في Wokwi قبل العتاد الحقيقي.',
    },
  },
];

export const PATHWAY_STAGES: PathwayStage[] = [
  {
    id: 'S1',
    number: 1,
    title: { en: 'STEM Foundations & Computational Thinking', ar: 'أسس STEM والتفكير الحاسوبي' },
    hours: 8,
    phase: 'blocks',
    platforms: ['Unplugged', 'Design Notebook'],
    prerequisites: [],
    enables: ['S2', 'S3', 'S6', 'S9'],
    objective: {
      en: 'Break everyday automated systems into Input–Process–Output blocks and draw unambiguous flowcharts.',
      ar: 'تحليل الأنظمة الآلية اليومية إلى كتل «مدخلات–معالجة–مخرجات» ورسم مخططات انسيابية دقيقة لا لبس فيها.',
    },
    concepts: {
      en: 'IPO model, decomposition, pattern recognition, abstraction, the 5-step engineering design process.',
      ar: 'نموذج IPO، تجزئة المشكلة، التعرّف على الأنماط، التجريد، ودورة التصميم الهندسي ذات الخطوات الخمس.',
    },
    experiment: {
      en: 'Unplugged “Human Robot” grid maze; safe teardown of a flashlight switch.',
      ar: 'متاهة «الروبوت البشري» على شبكة أرضية دون حاسوب، وتفكيك آمن لمفتاح مصباح يدوي.',
    },
    guidedProject: { en: 'IPO blueprint of a GCC smart classroom', ar: 'مخطط IPO لفصل دراسي ذكي في الخليج' },
    independentProject: {
      en: 'Set up a bilingual Engineering Design Notebook and write a problem brief about one waste you see at school.',
      ar: 'إعداد دفتر تصميم هندسي ثنائي اللغة، وكتابة موجز لمشكلة هدر واحدة تلاحظها في مدرستك.',
    },
    assessment: { en: 'Diagnostic baseline · flowchart peer check · notebook rubric', ar: 'اختبار تشخيصي قبلي · مراجعة الأقران للمخطط · سلّم تقدير الدفتر' },
    outcome: {
      en: 'Translates a 3-step automation task into a correct logical flowchart.',
      ar: 'يحوّل مهمة آلية من ثلاث خطوات إلى مخطط انسيابي منطقي صحيح.',
    },
    gate: { en: '≥75% on the flowchart/IPO diagnostic + notebook set up', ar: '75% فأكثر في تشخيص المخططات و IPO + إعداد الدفتر' },
  },
  {
    id: 'S2',
    number: 2,
    title: { en: 'Programming & Algorithms', ar: 'البرمجة والخوارزميات' },
    hours: 14,
    phase: 'blocks',
    platforms: ['Scratch 3.0'],
    prerequisites: ['S1'],
    enables: ['S4', 'S6', 'S7', 'S8'],
    objective: {
      en: 'Turn flowcharts into event-driven Scratch programs with variables, conditionals, loops and deliberate debugging.',
      ar: 'تحويل المخططات الانسيابية إلى برامج Scratch قائمة على الأحداث، باستخدام المتغيرات والشروط والتكرار وتتبّع الأخطاء بوعي.',
    },
    concepts: {
      en: 'Program state, variable scope, branching, bounded vs. infinite loops, concurrent events.',
      ar: 'حالة البرنامج، نطاق المتغير، التفرّع الشرطي، الحلقات المحدودة مقابل اللانهائية، الأحداث المتزامنة.',
    },
    experiment: { en: 'Predict-then-Run variable traces; “Bug Hunt” script repair sheets.', ar: 'تتبّع المتغيرات بأسلوب «توقّع ثم شغّل»، وأوراق «صيد الأخطاء» لإصلاح المقاطع البرمجية.' },
    guidedProject: { en: 'Bilingual desert water-level alarm simulator', ar: 'محاكي إنذار منسوب المياه الصحراوي ثنائي اللغة' },
    independentProject: { en: 'Gulf sustainability game: solar tracker or recycling sorter', ar: 'لعبة استدامة خليجية: متتبّع شمسي أو فارز للمخلّفات القابلة للتدوير' },
    assessment: { en: 'Scratch complexity rubric · live code-tracing quiz', ar: 'سلّم تقدير تعقيد مشروع Scratch · اختبار تتبّع كود مباشر' },
    outcome: {
      en: 'Builds a multi-state simulation with ≥2 variables, nested conditionals and no dead code.',
      ar: 'يبني محاكاة متعددة الحالات بمتغيرين على الأقل وشروط متداخلة ودون كود غير مستخدم.',
    },
    gate: { en: 'Pass a 10-block code-tracing test + working independent simulation', ar: 'اجتياز اختبار تتبّع من 10 لبنات + محاكاة مستقلة تعمل' },
  },
  {
    id: 'S3',
    number: 3,
    title: { en: 'Electronics & Physical Computing', ar: 'الإلكترونيات والحوسبة الفيزيائية' },
    hours: 16,
    phase: 'dual',
    platforms: ['Tinkercad Circuits', 'Multimeter'],
    prerequisites: ['S1'],
    enables: ['S4', 'S5', 'S6', 'S7'],
    objective: {
      en: 'Build safe series and parallel DC circuits, size current-limiting resistors with Ohm’s law, and measure V, I and R.',
      ar: 'بناء دوائر تيار مستمر آمنة على التوالي والتوازي، وحساب مقاومة تحديد التيار بقانون أوم، وقياس V و I و R.',
    },
    concepts: {
      en: 'Voltage, current, resistance, power, polarity, open/closed/short circuits, schematic symbols. No coding yet — one new load at a time.',
      ar: 'الجهد والتيار والمقاومة والقدرة والقطبية، والدائرة المفتوحة والمغلقة والقصيرة، ورموز المخططات. لا برمجة بعد — حِمل معرفي جديد واحد في كل مرة.',
    },
    experiment: {
      en: 'Predict–Observe–Explain: series vs. parallel brightness; Ohm’s-law sweep on the Tinkercad multimeter, then verified on a real breadboard.',
      ar: 'توقّع–لاحظ–فسّر: سطوع المصابيح على التوالي مقابل التوازي؛ مسح قانون أوم بالملتيميتر الافتراضي في Tinkercad ثم التحقق على لوحة تجارب حقيقية.',
    },
    guidedProject: { en: 'Dual-switch logic gates (series AND vs. parallel OR)', ar: 'بوابات منطقية بمفتاحين (AND على التوالي مقابل OR على التوازي)' },
    independentProject: { en: 'Cultural lantern or emergency beacon with calculated resistors', ar: 'فانوس تراثي أو منارة طوارئ بمقاومات محسوبة' },
    assessment: { en: 'Two-tier misconception test · 3-fault breadboard repair task', ar: 'اختبار مفاهيم خاطئة ثنائي المستوى · مهمة إصلاح 3 أعطال على اللوحة' },
    outcome: {
      en: 'Builds short-free circuits, picks safe 5 V resistors and finds faults with a multimeter.',
      ar: 'يبني دوائر خالية من القصر، ويختار مقاومات آمنة لجهد 5V، ويكتشف الأعطال بالملتيميتر.',
    },
    gate: { en: '100% on the short-circuit safety audit + diagnose 3 seeded faults', ar: '100% في تدقيق أمان دائرة القصر + تشخيص 3 أعطال مُدرجة عمداً' },
  },
  {
    id: 'S4',
    number: 4,
    title: { en: 'Arduino Uno Fundamentals', ar: 'أساسيات Arduino Uno' },
    hours: 20,
    phase: 'dual',
    platforms: ['Tinkercad Circuits', 'Arduino IDE 2.x', 'Uno R3/R4'],
    prerequisites: ['S2', 'S3'],
    enables: ['S5', 'S6', 'S7', 'S9'],
    objective: {
      en: 'Program the 5 V Uno — first through block-to-C++ scaffolds, then pure C++ — for digital/analog I/O, PWM and Serial diagnostics.',
      ar: 'برمجة لوحة Uno بجهد 5V — أولاً عبر الانتقال من اللبنات إلى C++ ثم بـ C++ خالصة — للمدخلات والمخرجات الرقمية والتماثلية و PWM والتشخيص عبر Serial.',
    },
    concepts: {
      en: 'Microcontroller architecture, Flash vs. SRAM, ADC resolution (10-bit R3 vs. 14-bit R4), PWM duty cycle, UART.',
      ar: 'بنية المتحكم الدقيق، ذاكرة Flash مقابل SRAM، دقة ADC (10-bit في R3 مقابل 14-bit في R4)، نسبة التشغيل في PWM، والاتصال UART.',
    },
    experiment: {
      en: 'Tinkercad-first traffic light; potentiometer curve on the Serial Plotter; floating pin vs. INPUT_PULLUP.',
      ar: 'إشارة مرور في Tinkercad أولاً؛ منحنى المقاومة المتغيرة على Serial Plotter؛ المنفذ العائم مقابل INPUT_PULLUP.',
    },
    guidedProject: { en: 'Smart pedestrian crosswalk (LEDs + button + buzzer)', ar: 'معبر مشاة ذكي (مصابيح LED + زر + صفارة)' },
    independentProject: { en: 'Electronic dice or potentiometer RGB mood dimmer', ar: 'نرد إلكتروني أو مُعتِّم إضاءة RGB بمقاومة متغيرة' },
    assessment: { en: 'C++ syntax-repair quiz · Tinkercad-to-hardware replication · failure-artifact log', ar: 'اختبار إصلاح صياغة C++ · مطابقة Tinkercad مع العتاد · سجل «أثر الإخفاق»' },
    outcome: {
      en: 'Writes, uploads and debugs Arduino C++ without a block generator. Respects 20 mA (R3) / 8 mA (R4) pin limits.',
      ar: 'يكتب كود Arduino C++ ويرفعه ويصحح أخطاءه دون مولّد لبنات، ويلتزم بحد تيار المنفذ 20mA في R3 و 8mA في R4.',
    },
    gate: { en: 'Independent multi-LED + button + analog sketch verified on the Serial Monitor', ar: 'برنامج مستقل بعدة LED وزر ومدخل تماثلي، مُتحقَّق منه عبر Serial Monitor' },
    bridgeTrack: 1,
  },
  {
    id: 'S5',
    number: 5,
    title: { en: 'Sensors, Actuators & Automation', ar: 'الحساسات والمشغّلات والأتمتة' },
    hours: 24,
    phase: 'text',
    platforms: ['Arduino IDE', 'Tinkercad', 'I2C OLED/LCD'],
    prerequisites: ['S4'],
    enables: ['S6', 'S7', 'S8', 'S9'],
    objective: {
      en: 'Integrate environmental sensors, I2C displays and externally powered actuators with libraries and non-blocking millis() timing.',
      ar: 'دمج حساسات البيئة وشاشات I2C ومشغّلات ذات تغذية خارجية باستخدام المكتبات والتوقيت غير الحاجب millis().',
    },
    concepts: {
      en: 'Calibration, moving-average smoothing, delay() vs. millis(), low-side transistor switching, flyback diodes, relay isolation, I2C addresses.',
      ar: 'المعايرة، التنعيم بالمتوسط المتحرك، delay() مقابل millis()، التحويل بالترانزستور في الجانب المنخفض، ثنائيات الحماية، عزل المرحّل، عناوين I2C.',
    },
    experiment: {
      en: 'Speed-of-sound calibration with an ultrasonic sensor; millis() multitasking lab; transistor fan switch.',
      ar: 'معايرة سرعة الصوت بالحساس فوق الصوتي؛ مختبر تعدد المهام بـ millis()؛ تشغيل مروحة عبر ترانزستور.',
    },
    guidedProject: { en: 'Classroom heat & lighting controller (DHT11 + LDR + OLED + fan)', ar: 'متحكم حرارة وإضاءة للفصل (DHT11 + LDR + OLED + مروحة)' },
    independentProject: { en: 'Ultrasonic parking assistant (HC-SR04 + RGB zones + buzzer + LCD)', ar: 'مساعد اصطفاف بالموجات فوق الصوتية (HC-SR04 + مناطق ألوان RGB + صفارة + LCD)' },
    assessment: { en: 'Calibration accuracy log · delay()→millis() refactor · design-process milestone rubric', ar: 'سجل دقة المعايرة · إعادة كتابة delay() بـ millis() · سلّم تقدير مراحل التصميم' },
    outcome: {
      en: 'Combines ≥2 sensors, 1 display and 1 externally powered actuator in a non-blocking system.',
      ar: 'يدمج حساسين على الأقل وشاشة ومشغّلاً بتغذية خارجية في نظام غير حاجب.',
    },
    gate: { en: 'Zero brownout resets under servo/relay load + verified calibration', ar: 'لا إعادة تشغيل بسبب هبوط الجهد تحت حِمل المحرك أو المرحّل + معايرة مُتحقَّق منها' },
    bridgeTrack: 1,
  },
  {
    id: 'S6',
    number: 6,
    title: { en: 'Robotics & Engineering Design', ar: 'الروبوتات والتصميم الهندسي' },
    hours: 24,
    phase: 'text',
    platforms: ['Arduino IDE', '2WD chassis', 'H-bridge'],
    prerequisites: ['S4', 'S5'],
    enables: ['S9'],
    objective: {
      en: 'Design, wire, program and iteratively improve an autonomous differential-drive robot with sensor feedback.',
      ar: 'تصميم روبوت ذاتي الحركة بنظام القيادة التفاضلية وتوصيله وبرمجته وتحسينه تكرارياً اعتماداً على تغذية الحساسات الراجعة.',
    },
    concepts: {
      en: 'Sense–think–act loop, H-bridge truth tables, open- vs. closed-loop control, proportional steering, centre of gravity.',
      ar: 'حلقة «استشعر–فكّر–تصرّف»، جداول الحقيقة لقنطرة H، التحكم بالحلقة المفتوحة مقابل المغلقة، التوجيه التناسبي، مركز الثقل.',
    },
    experiment: {
      en: 'Straight-line PWM trim lab; IR calibration on real Gulf floor tiles; servo-swept ultrasonic scan.',
      ar: 'مختبر ضبط PWM للسير بخط مستقيم؛ معايرة حساسات IR على بلاط أرضيات حقيقي؛ مسح فوق صوتي بمحرك سيرفو.',
    },
    guidedProject: { en: 'Obstacle-avoiding rover (2WD + H-bridge + HC-SR04 on SG90)', ar: 'مركبة تتفادى العوائق (2WD + قنطرة H + HC-SR04 على SG90)' },
    independentProject: { en: 'Multi-mode desert patrol or line-following delivery robot', ar: 'روبوت دورية صحراوية متعدد الأوضاع أو روبوت توصيل يتبع الخط' },
    assessment: { en: '3-trial autonomous run · portfolio with ≥2 iterations · structured peer review', ar: 'تشغيل ذاتي في 3 محاولات · ملف إنجاز بتكرارين على الأقل · مراجعة أقران منظَّمة' },
    outcome: {
      en: 'Diagnoses mechanical, battery and algorithm failures and shows measurable improvement between versions.',
      ar: 'يشخّص أعطال الميكانيكا والبطارية والخوارزمية، ويُظهر تحسناً قابلاً للقياس بين النسخ.',
    },
    gate: { en: 'Completes the course autonomously without brownouts + notebook audit', ar: 'يُكمل المسار ذاتياً دون هبوط في الجهد + تدقيق دفتر التصميم' },
    bridgeTrack: 2,
  },
  {
    id: 'S7',
    number: 7,
    title: { en: 'ESP32 & Wireless Connectivity', ar: 'ESP32 والاتصال اللاسلكي' },
    hours: 18,
    phase: 'text',
    platforms: ['Wokwi', 'Arduino IDE (esp32 core)', 'ESP32-DevKit'],
    prerequisites: ['S4', 'S5'],
    enables: ['S8', 'S9'],
    objective: {
      en: 'Migrate safely to the 3.3 V ESP32, connect over Wi-Fi/BLE and host a LAN web server — rehearsed in Wokwi first.',
      ar: 'الانتقال بأمان إلى ESP32 بجهد 3.3V، والاتصال عبر Wi-Fi و BLE، واستضافة خادم ويب محلي — بعد التدرّب عليه في Wokwi أولاً.',
    },
    concepts: {
      en: '3.3 V vs. 5 V logic, strapping and input-only pins, IP/MAC addresses, HTTP client–server, BLE basics. Keep the C++ environment constant.',
      ar: 'منطق 3.3V مقابل 5V، منافذ الإقلاع ومنافذ الإدخال فقط، عناوين IP و MAC، نموذج HTTP عميل–خادم، أساسيات BLE. تبقى بيئة C++ نفسها دون تغيير.',
    },
    experiment: {
      en: 'Wokwi virtual Wi-Fi web toggle; multimeter check of the 5 V→3.3 V divider before the ESP32 is attached.',
      ar: 'مفتاح ويب عبر Wi-Fi الافتراضي في Wokwi؛ فحص مقسّم الجهد من 5V إلى 3.3V بالملتيميتر قبل توصيل ESP32.',
    },
    guidedProject: { en: 'Local smart-classroom web dashboard (live sensors + LAN toggle)', ar: 'لوحة تحكم ويب محلية لفصل ذكي (حساسات مباشرة + تحكم عبر الشبكة المحلية)' },
    independentProject: { en: 'Dual-mode BLE/Wi-Fi environmental beacon with OLED', ar: 'منارة بيئية ثنائية الوضع BLE و Wi-Fi مع شاشة OLED' },
    assessment: { en: 'ESP32 pin-safety audit · Wokwi logic-analyzer/Serial check · live LAN demo', ar: 'تدقيق أمان منافذ ESP32 · فحص محلل المنطق و Serial في Wokwi · عرض حي على الشبكة المحلية' },
    outcome: {
      en: 'Wires 3.3 V-safe circuits that avoid strapping/input-only traps and runs a stable LAN web server.',
      ar: 'يوصّل دوائر آمنة لجهد 3.3V تتجنب فخاخ منافذ الإقلاع والإدخال فقط، ويشغّل خادم ويب محلياً مستقراً.',
    },
    gate: { en: 'Zero 5 V logic violations on inspection + HTTP control verified in Wokwi and on hardware', ar: 'صفر مخالفات لمنطق 5V عند الفحص + تحكم HTTP مُتحقَّق منه في Wokwi وعلى العتاد' },
    bridgeTrack: 3,
  },
  {
    id: 'S8',
    number: 8,
    title: { en: 'IoT & Smart Systems', ar: 'إنترنت الأشياء والأنظمة الذكية' },
    hours: 18,
    phase: 'text',
    platforms: ['Wokwi', 'ThingSpeak', 'Arduino IoT Cloud'],
    prerequisites: ['S7'],
    enables: ['S9'],
    objective: {
      en: 'Build cloud telemetry and control over HTTP/MQTT, analyse the logged data, and add local failsafes and privacy safeguards.',
      ar: 'بناء نظام قياس وتحكم سحابي عبر HTTP و MQTT، وتحليل البيانات المسجلة، وإضافة آليات أمان محلية وضمانات للخصوصية.',
    },
    concepts: {
      en: 'Four-layer IoT stack, MQTT publish/subscribe vs. HTTP REST, cloud rate limits, JSON payloads, offline failsafes, CIA security.',
      ar: 'بنية إنترنت الأشياء ذات الطبقات الأربع، النشر والاشتراك في MQTT مقابل HTTP REST، حدود معدل الإرسال السحابي، حمولات JSON، الأمان عند انقطاع الاتصال، ومبادئ السرية والسلامة والإتاحة.',
    },
    experiment: {
      en: 'Wokwi virtual MQTT pub/sub; ThingSpeak logging and CSV graphing; router-unplug failsafe test.',
      ar: 'نشر واشتراك MQTT افتراضي في Wokwi؛ تسجيل البيانات في ThingSpeak ورسمها من ملف CSV؛ اختبار الأمان عند فصل الموجّه.',
    },
    guidedProject: { en: 'Cloud smart-oasis irrigation monitor with a local max-run timer', ar: 'مراقب ري ذكي للواحة متصل بالسحابة مع مؤقت محلي لأقصى مدة تشغيل' },
    independentProject: { en: 'Smart-home energy & air-quality system with threshold alerts', ar: 'نظام منزلي ذكي للطاقة وجودة الهواء مع تنبيهات عند تجاوز الحدود' },
    assessment: { en: 'IoT architecture defence · security/privacy checklist · 24-hour dataset interpretation', ar: 'الدفاع عن بنية النظام · قائمة الأمن والخصوصية · تفسير بيانات 24 ساعة' },
    outcome: {
      en: 'Deploys a secure, rate-limited prototype that keeps behaving safely when the network drops.',
      ar: 'ينشر نموذجاً آمناً ملتزماً بحدود الإرسال، ويظل يعمل بأمان عند انقطاع الشبكة.',
    },
    gate: { en: 'Verified cloud telemetry, zero hard-coded public credentials, passed offline failsafe test', ar: 'قياس سحابي مُتحقَّق منه، لا بيانات اعتماد مكشوفة في الكود، واجتياز اختبار الأمان دون اتصال' },
    bridgeTrack: 3,
  },
  {
    id: 'S9',
    number: 9,
    title: { en: 'Integrated STEAM Innovation', ar: 'مشاريع STEAM المتكاملة والابتكار' },
    hours: 18,
    phase: 'text',
    platforms: ['Tinkercad 3D', 'Arduino IDE', 'Wokwi', 'IoT Cloud'],
    prerequisites: ['S6', 'S8'],
    enables: [],
    objective: {
      en: 'Synthesise science, maths, design, robotics and IoT into an enclosed GCC sustainability prototype validated with numbers.',
      ar: 'دمج العلوم والرياضيات والتصميم والروبوتات وإنترنت الأشياء في نموذج أولي مُغلَّف لمعالجة قضية استدامة خليجية، مُثبَت بالأرقام.',
    },
    concepts: {
      en: 'Systems integration, human-centred design, water/energy savings metrics, enclosure ergonomics, bilingual UX labels.',
      ar: 'تكامل الأنظمة، التصميم المتمحور حول الإنسان، مؤشرات توفير المياه والطاقة، هندسة الغلاف، وتسميات واجهة ثنائية اللغة.',
    },
    experiment: {
      en: 'Subsystem stress tests: dust/heat enclosure checks, battery runtime curve, calibration error margin.',
      ar: 'اختبارات إجهاد الأنظمة الفرعية: الغبار والحرارة على الغلاف، منحنى عمر البطارية، وهامش خطأ المعايرة.',
    },
    guidedProject: { en: 'Preliminary and Critical Design Review sprints (PDR/CDR)', ar: 'جولات مراجعة التصميم الأولية والحرجة (PDR/CDR)' },
    independentProject: { en: 'GCC sustainability capstone in teams of 2–3', ar: 'مشروع تخرج للاستدامة الخليجية في فرق من 2–3 طلاب' },
    assessment: { en: 'Holistic design-portfolio rubric · live showcase · bilingual pitch · peer/self review', ar: 'سلّم تقدير شامل لملف التصميم · عرض حي · عرض تقديمي ثنائي اللغة · تقييم ذاتي وتقييم أقران' },
    outcome: {
      en: 'Delivers a working, enclosed, calibrated prototype with evidence of ≥2 design iterations.',
      ar: 'يسلّم نموذجاً عاملاً ومُغلَّفاً ومُعايَراً مع دليل على تكرارين للتصميم على الأقل.',
    },
    gate: { en: 'Public showcase + bilingual portfolio ≥3/4 (Proficient) on every criterion', ar: 'عرض عام + ملف إنجاز ثنائي اللغة بدرجة 3/4 (متمكّن) فأكثر في كل معيار' },
    bridgeTrack: 4,
  },
];

/** The three non-negotiable gates applied at every stage transition (§14.3). */
export const PROGRESSION_GATES: Array<{ id: 'hazard' | 'transfer' | 'portfolio'; title: BilingualText; rule: BilingualText }> = [
  {
    id: 'hazard',
    title: { en: 'Zero-hazard gate · 100%', ar: 'بوابة انعدام الخطر · 100%' },
    rule: {
      en: 'Pass the stage’s safety audit with no errors (short-circuit check, external power rules, 3.3 V pin safety).',
      ar: 'اجتياز تدقيق السلامة الخاص بالمرحلة دون أي خطأ (فحص القصر، قواعد التغذية الخارجية، أمان منافذ 3.3V).',
    },
  },
  {
    id: 'transfer',
    title: { en: 'Conceptual transfer gate · ≥70%', ar: 'بوابة نقل المفهوم · 70% فأكثر' },
    rule: {
      en: 'Solve unfamiliar code-tracing or fault-diagnosis tasks — not memorised ones.',
      ar: 'حلّ مهام جديدة في تتبّع الكود أو تشخيص الأعطال — لا مهام محفوظة مسبقاً.',
    },
  },
  {
    id: 'portfolio',
    title: { en: 'Portfolio & artifact gate · ≥3/4', ar: 'بوابة ملف الإنجاز والأثر · 3/4 فأكثر' },
    rule: {
      en: 'Show at least one documented failure artifact and how you fixed it.',
      ar: 'توثيق «أثر إخفاق» واحد على الأقل وطريقة إصلاحه.',
    },
  },
];

export const SPIRAL_THREADS: Array<{ title: BilingualText; path: string[] }> = [
  {
    title: { en: 'Systematic debugging', ar: 'تتبّع الأخطاء المنهجي' },
    path: ['Unplugged trace', 'Tinkercad multimeter', 'Serial Monitor', 'Wokwi logic analyzer', 'MQTT broker logs'],
  },
  {
    title: { en: 'Power & energy budgeting', ar: 'ميزانية الطاقة والقدرة' },
    path: ['Battery polarity', 'R3 20 mA / R4 8 mA', 'Isolated motor supply', 'IoT energy efficiency'],
  },
  {
    title: { en: 'Data literacy', ar: 'الثقافة البيانية' },
    path: ['Scratch counters', '10/14-bit ADC', 'Calibrated °C / lux', 'Cloud CSV time-series'],
  },
  {
    title: { en: 'Design iteration', ar: 'التكرار في التصميم' },
    path: ['IPO sketch', 'Circuit fix', 'Chassis revision', 'Field-tested capstone'],
  },
];

export const COMPETENCY_DOMAINS: Array<{ code: string; title: BilingualText; habit: BilingualText }> = [
  {
    code: 'D1',
    title: { en: 'Computational thinking & programming', ar: 'التفكير الحاسوبي والبرمجة' },
    habit: { en: 'Algorithmic precision and systematic bug isolation', ar: 'الدقة الخوارزمية وعزل الأخطاء بمنهجية' },
  },
  {
    code: 'D2',
    title: { en: 'Electronics & physical computing', ar: 'الإلكترونيات والحوسبة الفيزيائية' },
    habit: { en: 'Hypothesis-driven troubleshooting instead of random wire swapping', ar: 'استكشاف الأعطال بالفرضيات بدل تبديل الأسلاك عشوائياً' },
  },
  {
    code: 'D3',
    title: { en: 'Robotics & control systems', ar: 'الروبوتات وأنظمة التحكم' },
    habit: { en: 'Systems thinking about friction, sensor noise and battery sag', ar: 'التفكير المنظومي في الاحتكاك وضجيج الحساسات وهبوط جهد البطارية' },
  },
  {
    code: 'D4',
    title: { en: 'Connected systems & IoT', ar: 'الأنظمة المتصلة وإنترنت الأشياء' },
    habit: { en: 'Security mindfulness and responsible data stewardship', ar: 'الوعي الأمني والإدارة المسؤولة للبيانات' },
  },
  {
    code: 'D5',
    title: { en: 'Engineering design, bilingual literacy & STEAM', ar: 'التصميم الهندسي والثنائية اللغوية و STEAM' },
    habit: { en: 'Reflecting on failure and giving constructive peer critique', ar: 'التأمل في الإخفاق وتقديم نقد بنّاء للأقران' },
  },
];

/** Self-regulated microlearning loop for each 90-minute lesson (§16.1). */
export const SRL_LOOP: Array<{ phase: BilingualText; minutes: string; title: BilingualText; detail: BilingualText }> = [
  {
    phase: { en: 'Forethought', ar: 'التخطيط' },
    minutes: '3',
    title: { en: 'Set a goal & recall', ar: 'حدّد هدفك واسترجع' },
    detail: {
      en: 'Pick your language tier and answer a 2-question prerequisite check.',
      ar: 'اختر مستوى الدعم اللغوي، وأجب عن سؤالين للتحقق من المتطلبات السابقة.',
    },
  },
  {
    phase: { en: 'Performance', ar: 'الأداء' },
    minutes: '5',
    title: { en: 'Watch a dual-coded micro-lesson', ar: 'شاهد درساً مصغّراً بصرياً ولفظياً' },
    detail: {
      en: 'Short animated explanation with synced Arabic/English captions.',
      ar: 'شرح متحرك قصير بترجمة عربية وإنجليزية متزامنة.',
    },
  },
  {
    phase: { en: 'Performance', ar: 'الأداء' },
    minutes: '20',
    title: { en: 'Simulate with a checklist', ar: 'حاكِ مع قائمة تحقق' },
    detail: {
      en: 'Tinkercad (S3–S6) or Wokwi (S7–S8) sandbox, verified step by step.',
      ar: 'بيئة Tinkercad (المراحل 3–6) أو Wokwi (المراحل 7–8) مع تحقق خطوة بخطوة.',
    },
  },
  {
    phase: { en: 'Performance', ar: 'الأداء' },
    minutes: '—',
    title: { en: 'Follow the troubleshooting tree', ar: 'اتبع شجرة استكشاف الأعطال' },
    detail: {
      en: 'Answer yes/no checks before any hint unlocks — no random wire swapping.',
      ar: 'أجب عن أسئلة نعم/لا قبل أن يُفتح أي تلميح — لا تبديل عشوائي للأسلاك.',
    },
  },
  {
    phase: { en: 'Reflection', ar: 'التأمل' },
    minutes: '15',
    title: { en: 'Build it for real & reflect', ar: 'ابنِه فعلياً ثم تأمّل' },
    detail: {
      en: 'Upload a photo of the physical circuit, log one failure artifact, and compare simulated vs. real readings.',
      ar: 'ارفع صورة للدائرة الحقيقية، وسجّل «أثر إخفاق» واحداً، وقارن قراءات المحاكاة بالقراءات الفعلية.',
    },
  },
];

export interface TroubleshootNode {
  id: string;
  question: BilingualText;
  yes: string;
  no: string;
}

export interface TroubleshootFix {
  id: string;
  fix: BilingualText;
}

/** Guided yes/no troubleshooting tree (§16.1 step 4). */
export const TROUBLESHOOT_TREE: Record<string, TroubleshootNode | TroubleshootFix> = {
  start: {
    id: 'start',
    question: { en: 'Is the board’s power LED on?', ar: 'هل مصباح الطاقة في اللوحة مضيء؟' },
    yes: 'upload',
    no: 'fix-power',
  },
  upload: {
    id: 'upload',
    question: { en: 'Did the sketch upload without errors?', ar: 'هل رُفع البرنامج دون أخطاء؟' },
    yes: 'serial',
    no: 'fix-upload',
  },
  serial: {
    id: 'serial',
    question: {
      en: 'Does the Serial Monitor show readable text (baud rate matches Serial.begin)?',
      ar: 'هل تظهر نصوص مقروءة في Serial Monitor (سرعة البود مطابقة لـ Serial.begin)؟',
    },
    yes: 'gnd',
    no: 'fix-baud',
  },
  gnd: {
    id: 'gnd',
    question: {
      en: 'Do all modules and external supplies share one common GND?',
      ar: 'هل تشترك جميع الوحدات ومصادر التغذية الخارجية في أرضي GND واحد؟',
    },
    yes: 'pins',
    no: 'fix-gnd',
  },
  pins: {
    id: 'pins',
    question: {
      en: 'Do the pin numbers in your code match the wires on the board?',
      ar: 'هل أرقام المنافذ في الكود مطابقة للأسلاك على اللوحة؟',
    },
    yes: 'values',
    no: 'fix-pins',
  },
  values: {
    id: 'values',
    question: {
      en: 'Do the sensor values printed on Serial change when you change the input?',
      ar: 'هل تتغير قيم الحساس المطبوعة على Serial عندما تغيّر المؤثر عليه؟',
    },
    yes: 'fix-logic',
    no: 'fix-sensor',
  },
  'fix-power': {
    id: 'fix-power',
    fix: {
      en: 'Unplug immediately. Check the USB cable/port and look for a short between 5V and GND with the multimeter (continuity mode) before reconnecting.',
      ar: 'افصل الطاقة فوراً. افحص كابل USB والمنفذ، وابحث عن قصر بين 5V و GND بالملتيميتر (وضع الاستمرارية) قبل إعادة التوصيل.',
    },
  },
  'fix-upload': {
    id: 'fix-upload',
    fix: {
      en: 'Select the correct board and port in Tools. On some ESP32 devkits, hold BOOT while uploading. Read the first compiler error only — fix it, then recompile.',
      ar: 'اختر اللوحة والمنفذ الصحيحين من قائمة Tools. في بعض لوحات ESP32 اضغط زر BOOT أثناء الرفع. اقرأ أول خطأ فقط من المترجم وأصلحه ثم أعد الترجمة.',
    },
  },
  'fix-baud': {
    id: 'fix-baud',
    fix: {
      en: 'Set the Serial Monitor to the same baud as Serial.begin() (usually 9600 or 115200). Garbled symbols almost always mean a mismatch.',
      ar: 'اضبط Serial Monitor على السرعة نفسها في Serial.begin() (عادة 9600 أو 115200). الرموز المشوّهة تعني غالباً عدم التطابق.',
    },
  },
  'fix-gnd': {
    id: 'fix-gnd',
    fix: {
      en: 'Join every GND together (board, battery pack, motor driver, sensors). Without a shared reference, signals have no meaning.',
      ar: 'اربط جميع خطوط GND معاً (اللوحة، حزمة البطاريات، مشغّل المحركات، الحساسات). دون مرجع مشترك تفقد الإشارات معناها.',
    },
  },
  'fix-pins': {
    id: 'fix-pins',
    fix: {
      en: 'Trace each wire from the board label to the component, then compare with your #define / const pins. Log it as a failure artifact.',
      ar: 'تتبّع كل سلك من اسم المنفذ على اللوحة إلى العنصر، ثم قارنه بتعريفات المنافذ في الكود. سجّله «أثر إخفاق».',
    },
  },
  'fix-sensor': {
    id: 'fix-sensor',
    fix: {
      en: 'Measure the sensor’s supply and signal pin with the multimeter. Check polarity, the divider resistor and — on ESP32 — that analog sensors use ADC1 (GPIO32–39).',
      ar: 'قِس تغذية الحساس ومنفذ الإشارة بالملتيميتر. تحقق من القطبية ومن مقاومة المقسّم، وفي ESP32 تأكد أن الحساسات التماثلية على ADC1 (GPIO32–39).',
    },
  },
  'fix-logic': {
    id: 'fix-logic',
    fix: {
      en: 'The hardware works — the bug is in the logic. Trace your conditions with Serial.print() at each branch and check for blocking delay() calls.',
      ar: 'العتاد سليم — الخطأ في المنطق البرمجي. تتبّع الشروط بإضافة Serial.print() عند كل فرع، وابحث عن استدعاءات delay() الحاجبة.',
    },
  },
};

export const HOLISTIC_RUBRIC: Array<{ criterion: BilingualText; levels: [BilingualText, BilingualText, BilingualText, BilingualText] }> = [
  {
    criterion: { en: 'Problem & constraint framing', ar: 'صياغة المشكلة والقيود' },
    levels: [
      { en: 'Restates the prompt; no user or constraints.', ar: 'يعيد صياغة المطلوب دون تحديد المستخدم أو القيود.' },
      { en: 'Broad problem; fewer than 2 constraints.', ar: 'مشكلة عامة؛ أقل من قيدين.' },
      { en: 'Clear local Gulf problem with success criteria and power/cost/safety limits.', ar: 'مشكلة خليجية محلية واضحة بمعايير نجاح وقيود القدرة والتكلفة والسلامة.' },
      { en: 'Quantifies trade-offs across ≥2 constraints using baseline measurements.', ar: 'يقيس المفاضلة بين قيدين أو أكثر اعتماداً على قياسات مرجعية.' },
    ],
  },
  {
    criterion: { en: 'Circuit integrity & safety', ar: 'سلامة الدائرة والأمان' },
    levels: [
      { en: 'Short circuits, missing resistors or 5 V/3.3 V violation.', ar: 'دوائر قصر، أو مقاومات ناقصة، أو مخالفة 5V/3.3V.' },
      { en: 'Works inconsistently; messy or unisolated motor power.', ar: 'تعمل بشكل متقطع؛ توصيلات فوضوية أو تغذية محركات غير معزولة.' },
      { en: 'Clean layout, proper resistors, isolated external power, verified safe.', ar: 'توصيل مرتب، مقاومات صحيحة، تغذية خارجية معزولة، وأمان مُتحقَّق منه.' },
      { en: 'Colour-coded, strain-relieved wiring with a documented power budget.', ar: 'أسلاك ملوّنة ومثبّتة مع ميزانية طاقة موثّقة وحماية من الأعطال.' },
    ],
  },
  {
    criterion: { en: 'Programming & CT logic', ar: 'البرمجة ومنطق التفكير الحاسوبي' },
    levels: [
      { en: 'Copied verbatim; blocking delay() freezes sensors.', ar: 'كود منسوخ حرفياً؛ delay() الحاجبة تجمّد الحساسات.' },
      { en: 'Partly modifies starter code; boundary errors.', ar: 'تعديل جزئي لكود البداية؛ أخطاء في الحدود.' },
      { en: 'Modular functions, millis() timing, clear bilingual comments.', ar: 'دوال منظَّمة، توقيت millis()، وتعليقات ثنائية اللغة واضحة.' },
      { en: 'State-machine logic with filtering and documented edge-case tests.', ar: 'منطق آلة حالات مع ترشيح للقراءات واختبارات موثّقة للحالات الحدّية.' },
    ],
  },
  {
    criterion: { en: 'Debugging & iteration', ar: 'تتبّع الأخطاء والتكرار' },
    levels: [
      { en: 'Swaps wires or code randomly without a hypothesis.', ar: 'يبدّل الأسلاك أو الكود عشوائياً دون فرضية.' },
      { en: 'Fixes faults only with step-by-step prompting.', ar: 'يصلح الأعطال فقط بتوجيه خطوة بخطوة.' },
      { en: 'Uses Serial/multimeter systematically; logs ≥2 failure artifacts.', ar: 'يستخدم Serial والملتيميتر بمنهجية؛ ويوثّق أثرَي إخفاق على الأقل.' },
      { en: 'Controlled A/B comparison across versions with data tables.', ar: 'مقارنة مضبوطة بين النسخ مع جداول بيانات.' },
    ],
  },
  {
    criterion: { en: 'STEAM & bilingual communication', ar: 'التواصل ثنائي اللغة و STEAM' },
    levels: [
      { en: 'Minimal notes; cannot explain the hardware–software link.', ar: 'ملاحظات قليلة؛ لا يستطيع شرح العلاقة بين العتاد والبرمجيات.' },
      { en: 'Explains basic function in one language; omits the science.', ar: 'يشرح الوظيفة بلغة واحدة؛ ويُغفل الأساس العلمي.' },
      { en: 'Explains circuit, code and science clearly in a bilingual portfolio.', ar: 'يشرح الدائرة والكود والعلم بوضوح في ملف ثنائي اللغة.' },
      { en: 'Bilingual showcase with graphed data and an ethics reflection.', ar: 'عرض ثنائي اللغة ببيانات مرسومة وتأمل في الاستدامة والأخلاقيات.' },
    ],
  },
];

export const RUBRIC_LEVEL_LABELS: BilingualText[] = [
  { en: '1 · Beginning', ar: '1 · مبتدئ' },
  { en: '2 · Developing', ar: '2 · نامٍ' },
  { en: '3 · Proficient (pass)', ar: '3 · متمكّن (اجتياز)' },
  { en: '4 · Advanced', ar: '4 · متقدّم' },
];

export const CRITIQUE_CARD: BilingualText[] = [
  { en: 'Strength — what works, with evidence', ar: 'نقطة قوة — ما الذي ينجح، مع الدليل' },
  { en: 'Evidence question — what data would prove it?', ar: 'سؤال الدليل — ما البيانات التي تثبت ذلك؟' },
  { en: 'Design suggestion — one change to test next', ar: 'اقتراح تصميمي — تغيير واحد يُختبر لاحقاً' },
];

export const SAFETY_TIERS: Array<{ title: BilingualText; rule: BilingualText }> = [
  {
    title: { en: 'Power-last protocol', ar: 'بروتوكول «الطاقة أخيراً»' },
    rule: {
      en: 'Batteries and USB stay unplugged until a peer or teacher checks rails, polarity and continuity.',
      ar: 'تبقى البطاريات وكابل USB مفصولة حتى يتحقق زميل أو المعلم من الخطوط والقطبية والاستمرارية.',
    },
  },
  {
    title: { en: 'Battery safety', ar: 'سلامة البطاريات' },
    rule: {
      en: 'Switched AA (alkaline/NiMH) holders or protected power banks. No bare 18650 cells for beginners; no 9 V PP3 on motors.',
      ar: 'حاملات بطاريات AA بمفتاح أو بنوك طاقة محمية. لا خلايا 18650 مكشوفة للمبتدئين، ولا بطارية 9V مع المحركات.',
    },
  },
  {
    title: { en: 'Component protection', ar: 'حماية العناصر' },
    rule: {
      en: '≥220–470 Ω on every LED, separate rails for servos/motors, flyback diodes on inductive loads, and a measured 3.3 V divider before any ESP32.',
      ar: 'مقاومة 220–470Ω على الأقل لكل LED، وخط تغذية منفصل للمحركات، وثنائي حماية للأحمال الحثّية، وقياس مقسّم 3.3V قبل توصيل ESP32.',
    },
  },
  {
    title: { en: 'Adult supervision', ar: 'إشراف شخص بالغ' },
    rule: {
      en: 'Required for cutting/drilling, hot glue and moving-wheel tests (hair/hijab tied back, chassis raised on blocks).',
      ar: 'إلزامي عند القص والثقب واستخدام مسدس الغراء الحار واختبار العجلات المتحركة (مع ربط الشعر أو الحجاب ورفع الهيكل على قواعد).',
    },
  },
];

export const ESP32_PITFALLS: Array<{ title: BilingualText; detail: BilingualText }> = [
  {
    title: { en: '3.3 V logic ceiling', ar: 'سقف منطق 3.3V' },
    detail: {
      en: 'Never feed a 5 V signal (e.g. HC-SR04 Echo) straight into a GPIO — step it down with a resistor divider or level shifter.',
      ar: 'لا تُدخل إشارة 5V (مثل Echo في HC-SR04) مباشرة إلى منفذ GPIO — اخفضها بمقسّم مقاومات أو محوّل مستوى.',
    },
  },
  {
    title: { en: 'Boot-strapping pins', ar: 'منافذ الإقلاع' },
    detail: {
      en: 'GPIO0, 2, 5, 12 and 15 control boot mode. A HIGH GPIO12 can stop flashing entirely — avoid them at first.',
      ar: 'المنافذ GPIO0 و 2 و 5 و 12 و 15 تتحكم في وضع الإقلاع، وقد يمنع GPIO12 المرتفع رفع البرنامج تماماً — تجنّبها في البداية.',
    },
  },
  {
    title: { en: 'Input-only pins', ar: 'منافذ الإدخال فقط' },
    detail: {
      en: 'GPIO34, 35, 36 (VP) and 39 (VN) can read but cannot drive an LED or actuator.',
      ar: 'المنافذ GPIO34 و 35 و 36 (VP) و 39 (VN) تقرأ فقط ولا تستطيع تشغيل LED أو مشغّل.',
    },
  },
  {
    title: { en: 'Flashing & ADC split', ar: 'الرفع وتقسيم ADC' },
    detail: {
      en: 'Hold BOOT on some devkits, match 115200 baud, and keep analog sensors on ADC1 (GPIO32–39) when Wi-Fi is on.',
      ar: 'اضغط BOOT في بعض اللوحات، وطابق سرعة 115200، وأبقِ الحساسات التماثلية على ADC1 (GPIO32–39) عند تشغيل Wi-Fi.',
    },
  },
];

export const ESP32_SAFE_PINS = ['4', '13', '14', '16', '17', '18', '19', '21', '22', '23', '25', '26', '27', '32', '33'];

export const LANGUAGE_TIERS: Array<{ tier: string; title: BilingualText; detail: BilingualText }> = [
  {
    tier: 'A',
    title: { en: 'Arabic-primary', ar: 'العربية أولاً' },
    detail: {
      en: 'Arabic narration and Arabic Scratch UI, with bilingual overlays for Tinkercad and IDE toolbars.',
      ar: 'شرح بالعربية وواجهة Scratch عربية، مع إرشادات ثنائية اللغة لأدوات Tinkercad وبيئة التطوير.',
    },
  },
  {
    tier: 'B',
    title: { en: 'Balanced bilingual', ar: 'ثنائية متوازنة' },
    detail: { en: 'Side-by-side Arabic/English glossaries for every new term.', ar: 'مسارد عربية وإنجليزية متجاورة لكل مصطلح جديد.' },
  },
  {
    tier: 'C',
    title: { en: 'English-primary', ar: 'الإنجليزية أولاً' },
    detail: { en: 'English instruction with Arabic concept checkpoints.', ar: 'تعليم بالإنجليزية مع محطات تحقق من المفاهيم بالعربية.' },
  },
];

export const LANGUAGE_RULES: BilingualText[] = [
  { en: 'Explanations are written naturally in both languages — never word-for-word.', ar: 'تُكتب الشروح بطبيعية في اللغتين — لا ترجمة حرفية.' },
  { en: 'Code keywords, units and pin labels stay in English (digitalWrite, mA, GPIO21).', ar: 'تبقى الكلمات البرمجية والوحدات وأسماء المنافذ بالإنجليزية (digitalWrite و mA و GPIO21).' },
  { en: 'Comment your code in Arabic, English or both.', ar: 'اكتب تعليقات الكود بالعربية أو الإنجليزية أو بكلتيهما.' },
  { en: 'English variables and formulas are isolated left-to-right inside Arabic text.', ar: 'تُعزل المتغيرات والصيغ الإنجليزية باتجاه من اليسار إلى اليمين داخل النص العربي.' },
];

export const AGE_EXTENSIONS: Array<{ band: BilingualText; plan: BilingualText; bridgeTrack?: TrackNumber }> = [
  {
    band: { en: 'Ages 9–10 · Grades 4–5', ar: 'الأعمار 9–10 · الصفان 4–5' },
    plan: {
      en: 'Stages 1–3 plus a gentler Stage 4 at 1.5× pacing, using micro:bit and MakeCode blocks. Text C++ and ESP32 Wi-Fi wait until age 11.',
      ar: 'المراحل 1–3 ومرحلة رابعة مبسّطة بوتيرة أبطأ مرة ونصفاً، باستخدام micro:bit ولبنات MakeCode. تُؤجَّل C++ النصية و Wi-Fi في ESP32 حتى سن 11.',
    },
  },
  {
    band: { en: 'Ages 15–16 · Grades 10–11', ar: 'الأعمار 15–16 · الصفان 10–11' },
    plan: {
      en: 'Stages 1–3 compress into a 10-hour diagnostic bridge, then continue straight into this lab’s Grades 10–12 Track 1.',
      ar: 'تُختصر المراحل 1–3 في جسر تشخيصي من 10 ساعات، ثم الانتقال مباشرة إلى المسار الأول للصفوف 10–12 في هذا المختبر.',
    },
    bridgeTrack: 1,
  },
];

export const EVIDENCE_LIMITS: BilingualText = {
  en: 'Honest boundaries: trials isolating ESP32 or cloud-IoT teaching for ages 11–14 are still scarce, and bilingual physical-computing studies inside GCC classrooms are limited. Prices and cloud free-tier quotas change — check them before buying.',
  ar: 'حدود صريحة للأدلة: ما زالت التجارب التي تعزل أثر تدريس ESP32 أو إنترنت الأشياء السحابي للأعمار 11–14 نادرة، والدراسات حول الحوسبة الفيزيائية ثنائية اللغة داخل فصول الخليج محدودة. الأسعار وحصص الخطط المجانية السحابية تتغير — تحقق منها قبل الشراء.',
};

export const SOURCE_NOTE: BilingualText = {
  en: 'Based on the curriculum research report “Foundations and Architecture for a Bilingual STEM, Robotics, Arduino, ESP32 and IoT Curriculum for Arab Gulf Students (Ages 11–14)”.',
  ar: 'مبني على تقرير البحث المنهجي «أسس وبنية منهج ثنائي اللغة في STEM والروبوتات و Arduino و ESP32 وإنترنت الأشياء لطلاب الخليج العربي (11–14 عاماً)».',
};

export function isTroubleshootFix(node: TroubleshootNode | TroubleshootFix): node is TroubleshootFix {
  return 'fix' in node;
}
