import type { BilingualText } from '../types';
import type { WiperFsmState } from '../lib/solarWiperSim';

export interface SolarPinoutRow {
  component: string;
  esp32Pin: string;
  voltageDomain: string;
  domainTone: '3v3' | '7v4' | 'gnd';
  safetyNote: BilingualText;
}

export interface InductiveSpikeRule {
  id: string;
  code: string;
  title: BilingualText;
  mechanism: BilingualText;
  mitigation: BilingualText;
}

export interface L298nTroubleshootRow {
  id: string;
  symptom: BilingualText;
  rootCause: BilingualText;
  measurementCheck: string;
  verifiedFix: BilingualText;
}

export interface FsmStateGuide {
  state: WiperFsmState;
  codeLines: string;
  title: BilingualText;
  entryGuard: BilingualText;
  actionSummary: BilingualText;
  hardwareSafety: BilingualText;
}

export const SOLAR_WIPER_META = {
  lessonCode: {
    en: 'Level 4 · Robotics & IoT Challenge L4.2',
    ar: 'المستوى 4 · تحدي الروبوتات وإنترنت الأشياء L4.2',
  } as BilingualText,
  title: {
    en: 'Autonomous Solar PV Dust-Wiper Robot',
    ar: 'روبوت تنظيف ومراقبة غبار الألواح الشمسية',
  } as BilingualText,
  gradeBand: {
    en: 'Grades 11–12 · Robotics, Optics & IoT',
    ar: 'الصفوف 11–12 · الروبوتات والبصريات وإنترنت الأشياء',
  } as BilingualText,
  drivingQuestion: {
    en: 'How can an autonomous dry-cleaning robot detect dust soiling on Gulf solar farms and restore peak energy efficiency without using water?',
    ar: 'كيف يمكن لروبوت تنظيف جاف ذاتي الحركة اكتشاف تراكم الغبار على مزارع الطاقة الشمسية في الخليج واستعادة ذروة الكفاءة الكهربائية دون استخدام قطرة ماء واحدة؟',
  } as BilingualText,
  hardwareSummary: {
    en: 'ESP32 (3.3V) · Dual LDR (GPIO34 / GPIO35) · L298N H-Bridge · Isolated 7.4V 2S LiPo · Shared GND',
    ar: 'ESP32 (3.3V) · مجسا LDR (GPIO34 / GPIO35) · محرك L298N · بطارية معزولة 7.4V · أرضي مشترك GND',
  } as BilingualText,
};

export const SOLAR_WIPER_HIGHLIGHTS: Array<{
  metric: string;
  label: BilingualText;
}> = [
  {
    metric: '≥ 15%',
    label: { en: 'Soiling Clean Trigger', ar: 'عتبة التنظيف الذاتي' },
  },
  {
    metric: 'GPIO34 / 35',
    label: { en: 'Dual-LDR ADC1 Ratio', ar: 'مقارنة مجسي LDR على ADC1' },
  },
  {
    metric: '7.4V → 5.4V',
    label: { en: 'L298N ~2.0V BJT Drop', ar: 'هبوط جهد L298N (~2.0V)' },
  },
  {
    metric: '0 L Water',
    label: { en: 'Dry Microfiber Recovery', ar: 'تنظيف جاف بدون ماء' },
  },
];

export const SOLAR_PINOUT_TABLE: SolarPinoutRow[] = [
  {
    component: 'Clean Reference LDR + 10kΩ Divider',
    esp32Pin: 'GPIO34 (ADC1_CH6) + 3V3',
    voltageDomain: '0–3.3V Analog Input',
    domainTone: '3v3',
    safetyNote: {
      en: 'Sealed beneath a dust-shielded reference glass; powered strictly from 3V3 so divider voltage never exceeds ESP32 3.3V silicon limits.',
      ar: 'محمي تحت زجاج مرجعي نظيف؛ يُغذّى حصراً من 3V3 حتى لا يتجاوز جهد المقسم الحد الأقصى 3.3V لمعالج ESP32.',
    },
  },
  {
    component: 'PV-Surface Dust LDR + 10kΩ Divider',
    esp32Pin: 'GPIO35 (ADC1_CH7) + 3V3',
    voltageDomain: '0–3.3V Analog Input',
    domainTone: '3v3',
    safetyNote: {
      en: 'Mounted flush with the solar panel glass; ADC1 stays 100% functional during Wi-Fi dashboard logging (unlike ADC2).',
      ar: 'مثبت بمحاذاة زجاج اللوح الشمسي؛ منافذ ADC1 تعمل بكفاءة تامة أثناء إرسال بيانات Wi-Fi بخلاف ADC2.',
    },
  },
  {
    component: 'L298N Left Motor (ENA / IN1 / IN2)',
    esp32Pin: 'GPIO25 / GPIO26 / GPIO27',
    voltageDomain: '3.3V Logic → L298N Input',
    domainTone: '3v3',
    safetyNote: {
      en: 'L298N V_IH minimum is 2.3V, so ESP32 3.3V GPIO signals drive IN1/IN2/ENA reliably without a level shifter.',
      ar: 'الحد الأدنى لإشارة المنطق HIGH في L298N هو 2.3V، لذا تقود منافذ ESP32 بجهد 3.3V المداخل بدقة دون محول جهد.',
    },
  },
  {
    component: 'L298N Right Motor (ENB / IN3 / IN4)',
    esp32Pin: 'GPIO33 / GPIO32 / GPIO14',
    voltageDomain: '3.3V Logic → L298N Input',
    domainTone: '3v3',
    safetyNote: {
      en: 'Deliberately avoids GPIO12 (MTDI boot strapping pin) so motor driver pull-downs never break ESP32 flash voltage boot.',
      ar: 'يتجنب منفذ GPIO12 الحرج للإقلاع تماماً حتى لا تمنع مقاومات L298N إقلاع شريحة ESP32.',
    },
  },
  {
    component: 'L298N +12V / VS Power Terminal',
    esp32Pin: 'Isolated 7.4V 2S LiPo (+)',
    voltageDomain: '7.4V High-Current Motor Rail',
    domainTone: '7v4',
    safetyNote: {
      en: 'NEVER power DC gearmotors from ESP32 USB/VIN! Place a 470µF electrolytic + 100nF ceramic capacitor right across +12V and GND.',
      ar: 'لا تغذِّ المحركات من منفذ USB أو VIN في ESP32 أبداً! ضع مكثفاً 470µF ومكثفاً سيراميكياً 100nF مباشرة على طرفي 7.4V و GND.',
    },
  },
  {
    component: 'L298N +5V Logic Terminal & 5V_EN Jumper',
    esp32Pin: 'On-board 5V Reg (Jumper ON)',
    voltageDomain: '5V Internal Logic Reference',
    domainTone: '7v4',
    safetyNote: {
      en: 'With 7.4V input, leave 5V_EN jumper ON to supply L298N internal logic; do NOT back-feed L298N +5V into ESP32 while USB is connected.',
      ar: 'مع بطارية 7.4V أبقِ وصلة 5V_EN مغلقة لتغذية منطق L298N الداخلي، ولا تصل مخرج +5V مع ESP32 أثناء توصيل كابل USB.',
    },
  },
  {
    component: 'Star Ground Bus (Common Reference)',
    esp32Pin: 'ESP32 GND ↔ L298N GND ↔ 7.4V (−)',
    voltageDomain: '0V Shared Star-GND',
    domainTone: 'gnd',
    safetyNote: {
      en: 'Route high-current motor return directly to battery (−) and join ESP32 GND at a single Star-GND node to keep ADC1 noise-free.',
      ar: 'وصّل خط رجوع المحركات مباشرة بسالب البطارية، واربط أرضي ESP32 عند نقطة Star-GND واحدة لعزل ضوضاء المحركات عن قراءات ADC1.',
    },
  },
];

export const INDUCTIVE_SPIKE_RULES: InductiveSpikeRule[] = [
  {
    id: 'spike-back-emf',
    code: 'V = -L · (di/dt)',
    title: {
      en: '1. Flyback Diodes Clamp Reverse Back-EMF',
      ar: '1. دايودات الإرجاع (Flyback) لكبح نبضات الجهد العكسي',
    },
    mechanism: {
      en: 'When PWM switches OFF or the robot reverses direction, collapsing magnetic flux in DC motor windings generates 30V–60V negative spikes.',
      ar: 'عند إيقاف إشارة PWM أو عكس اتجاه المحرك، يولّد انهيار المجال المغناطيسي في ملفات المحرك نبضات جهد عكسي تصل إلى 30V–60V.',
    },
    mitigation: {
      en: 'Verify all 8 clamping diodes (M7 / 1N5819 Schottky) on the L298N board are intact, and enforce an 800 ms DWELL_REVERSAL dead-time before flipping IN1/IN2.',
      ar: 'تأكد من سلامة الدايودات الثمانية الحامية على لوحة L298N، وطبّق مهلة توقف DWELL_REVERSAL مدتها 800 ms قبل عكس القطبية.',
    },
  },
  {
    id: 'spike-brush-cap',
    code: '100 nF Across Motor',
    title: {
      en: '2. 100 nF Ceramic Snubber Across DC Motor Terminals',
      ar: '2. مكثف سيراميكي 100 nF مباشرة بين طرفي كل محرك',
    },
    mechanism: {
      en: 'Carbon motor brushes arc thousands of times per second, radiating MHz RF noise into GPIO34/GPIO35 LDR wires and ESP32 Wi-Fi.',
      ar: 'تُحدث فرش المحرك شرارات سريعة تبث تشويشاً ترددياً عالياً نحو أسلاك مجسات LDR وهوائي Wi-Fi في ESP32.',
    },
    mitigation: {
      en: 'Solder a non-polarized 0.1 µF (100 nF) ceramic capacitor directly across each gearmotor’s (+) and (−) lugs as close to the motor housing as possible.',
      ar: 'الحم مكثفاً سيراميكياً غير مستقطب بقيمة 100 nF مباشرة بين قطبي كل محرك بأقرب مسافة ممكنة من جسم المحرك.',
    },
  },
  {
    id: 'spike-bulk-cap',
    code: '470 µF + 100 nF Bulk',
    title: {
      en: '3. Bulk Decoupling Capacitor on the 7.4V Rail',
      ar: '3. مكثف تنعيم كبير 470 µF على خط بطارية 7.4V',
    },
    mechanism: {
      en: 'Stall-current startup surges (1.5A–2.5A per motor) momentarily sag battery voltage and trigger ESP32 brownout resets.',
      ar: 'تيار الإقلاع المفاجئ للمحركات (1.5A–2.5A) يسبب هبوطاً لحظياً في جهد البطارية وإعادة تشغيل فجائية لمعالج ESP32.',
    },
    mitigation: {
      en: 'Mount a 470 µF (16V+) electrolytic capacitor in parallel with a 100 nF ceramic capacitor right at the L298N screw terminals.',
      ar: 'ركّب مكثفاً كيميائياً 470 µF (جهد 16V فأعلى) بالتوازي مع مكثف 100 nF عند أطراف توصيل الطاقة في L298N.',
    },
  },
  {
    id: 'spike-star-gnd',
    code: 'Star-GND + Twisted Pair',
    title: {
      en: '4. Star-Ground Separation & Twisted Motor Leads',
      ar: '4. فصل التأريض النجمي Star-GND وجدل أسلاك المحركات',
    },
    mechanism: {
      en: 'Sharing thin breadboard ground wires creates ground-bounce voltage offsets (I × R_wire) that corrupt analog LDR readings.',
      ar: 'تشارك أسلاك لوحة التجارب الرفيعة في خط الأرضي يولّد تذبذباً في الجهد يشوّه قراءات مجسات الضوء التناظرية.',
    },
    mitigation: {
      en: 'Keep motor power wires thick (18–20 AWG), twisted together, and physically routed away from GPIO34/GPIO35 sensor leads; join logic GND and motor GND at one single point.',
      ar: 'استخدم أسلاكاً سميكة ومجدولة للمحركات بعيداً عن أسلاك مجسات GPIO34/GPIO35، واجمع خطي الأرضي عند نقطة واحدة فقط.',
    },
  },
];

export const L298N_TROUBLESHOOT_TABLE: L298nTroubleshootRow[] = [
  {
    id: 'l298n-vdrop',
    symptom: {
      en: 'Robot hums or stalls on the dusty panel even though the 7.4V battery is charged',
      ar: 'الروبوت يصدر أزيزاً أو يتوقف فوق اللوح المغبّر رغم شحن بطارية 7.4V',
    },
    rootCause: {
      en: 'L298N uses legacy BJT Darlington transistors that drop ~1.8V–2.2V across the H-bridge (7.4V battery delivers only ~5.2V–5.4V to motors; at low PWM or 6.6V discharged LiPo, effective motor voltage falls below stall threshold).',
      ar: 'تعتمد شريحة L298N على ترانزستورات دارلنغتون BJT تستهلك هبوط جهد يقارب 1.8V–2.2V؛ لذا لا يصل للمحركات سوى ~5.4V من بطارية 7.4V، ومع انخفاض الشحن أو PWM يعجز المحرك عن الحركة.',
    },
    measurementCheck: 'DMM across OUT1–OUT2 while sweeping: expect ~5.3V–5.5V at PWM 255',
    verifiedFix: {
      en: 'Raise ENA/ENB drive PWM to 200–255, recharge 2S LiPo above 7.4V (or upgrade to 3S 11.1V with PWM cap), or swap L298N for a low-drop MOSFET driver (TB6612FNG / DRV8871).',
      ar: 'ارفع قيمة PWM على ENA/ENB إلى 200–255، واشحن بطارية 2S فوق 7.4V (أو استبدل L298N بدائرة MOSFET حديثة مثل TB6612FNG لتقليل الفقد).',
    },
  },
  {
    id: 'l298n-heat',
    symptom: {
      en: 'L298N aluminum heatsink gets scalding hot (>75°C) during continuous sweeps',
      ar: 'مشتّت الحرارة في L298N يسخن بشدة (>75°C) أثناء التنظيف المستمر',
    },
    rootCause: {
      en: 'Power dissipated as heat equals P_loss = V_drop × I_motor (~2.0V × 1.5A = 3.0W per channel), compounded by 48°C Gulf rooftop ambient heat.',
      ar: 'القدرة المبددة كحرارة تساوي P_loss = V_drop × I_motor (نحو 3.0W لكل قناة)، وتتضاعف مع حرارة أسطح الخليج التي تصل 48°C.',
    },
    measurementCheck: 'Check current draw < 1.5A/ch & enforce 5-min COOLDOWN_LOCKOUT',
    verifiedFix: {
      en: 'Reduce wiper blade friction on dry glass, enforce the 5-minute COOLDOWN_LOCKOUT state after each pass, and keep duty cycle short.',
      ar: 'خفّف ضغط شفرة المايكروفايبر على الزجاج، وفعّل حالة التبريد COOLDOWN_LOCKOUT لمدة 5 دقائق بعد كل دورة تنظيف.',
    },
  },
  {
    id: 'l298n-brownout',
    symptom: {
      en: 'ESP32 prints "Brownout detector was triggered" and reboots the instant motors engage',
      ar: 'يعيد ESP32 التشغيل برسالة "Brownout detector" لحظة إقلاع المحركات',
    },
    rootCause: {
      en: 'Motors are accidentally sharing the ESP32 5V/USB rail, or missing bulk decoupling capacitors allow startup surge spikes to sag VCC.',
      ar: 'المحركات تشترك خطأً في خط تغذية ESP32 أو يغيب مكثف التنعيم 470µF ما يسبب هبوط الجهد لحظة الإقلاع.',
    },
    measurementCheck: 'Measure ESP32 3V3 pin during startup: must stay >= 3.15V',
    verifiedFix: {
      en: 'Isolate the 7.4V battery exclusively for L298N +12V, add 470µF + 100nF capacitors across L298N power terminals, and ramp PWM smoothly.',
      ar: 'اعزل بطارية 7.4V حصرياً لمدخل +12V في L298N، وأضف مكثفي 470µF و 100nF، وارفع سرعة PWM تدريجياً.',
    },
  },
  {
    id: 'l298n-drift',
    symptom: {
      en: 'Differential-drive wiper carriage veers diagonally and jams against the panel frame',
      ar: 'ينحرف الروبوت قطرياً ويعلق في إطار اللوح الشمسي أثناء المسح',
    },
    rootCause: {
      en: 'Slight RPM and gearbox friction differences between left and right DC motors—plus asymmetric voltage drops across L298N Bridge A vs. Bridge B.',
      ar: 'اختلاف طفيف في سرعة دوران المحركين الأيمن والأيسر أو تفاوت هبوط الجهد بين قناتي الجسر في L298N.',
    },
    measurementCheck: 'Compare ENA (210) vs ENB (206) PWM trim over 2m test track',
    verifiedFix: {
      en: 'Calibrate PWM_LEFT_DRIVE and PWM_RIGHT_TRIM independently in firmware, and add edge guide rollers or optical limit switches.',
      ar: 'عاير قيمتي PWM_LEFT_DRIVE و PWM_RIGHT_TRIM بشكل مستقل في الشيفرة، وأضف عجلات توجيه جانبية على الإطار.',
    },
  },
  {
    id: 'l298n-no-gnd',
    symptom: {
      en: 'ESP32 serial monitor shows SWEEP_FORWARD, but L298N LEDs flicker and motors never spin',
      ar: 'تظهر شاشة الاتصال SWEEP_FORWARD لكن محركات L298N لا تدور رغم سلامة الكود',
    },
    rootCause: {
      en: 'Missing shared GND link between the isolated 7.4V battery negative terminal and ESP32 GND—leaving IN1–IN4 floating with no reference.',
      ar: 'انقطاع خط الأرضي المشترك GND بين سالب بطارية 7.4V وأرضي ESP32، فتصبح إشارات IN1–IN4 عائمة بلا مرجع جهد.',
    },
    measurementCheck: 'Continuity beep test between ESP32 GND and L298N GND screw',
    verifiedFix: {
      en: 'Connect a dedicated Star-GND jumper between ESP32 GND and L298N GND (and verify ENA/ENB hardware jumpers were removed before wiring PWM pins).',
      ar: 'وصّل سلك Star-GND بين أرضي ESP32 وأرضي L298N، وتأكد من إزالة وصلتي ENA/ENB قبل توصيلهما بمنافذ PWM.',
    },
  },
  {
    id: 'l298n-false-dusk',
    symptom: {
      en: 'Robot triggers cleaning passes at sunset or when a passing cloud shades only one LDR',
      ar: 'يبدأ الروبوت التنظيف خطأً عند الغروب أو مرور سحابة فوق أحد المجسين فقط',
    },
    rootCause: {
      en: 'At low irradiance, tiny ADC noise on GPIO34/GPIO35 produces large percentage ratios, or transient shadows trigger before verifying persistence.',
      ar: 'عند ضعف الإشعاع الشمسي تسبب ضوضاء ADC البسيطة نسبة خطأ كبيرة، أو تؤدي ظلال عابرة لتفعيل فوري دون تحقق.',
    },
    measurementCheck: 'Ensure refAdc >= MIN_DAYLIGHT_ADC (1100) + 5s VERIFY_SOILING hold',
    verifiedFix: {
      en: 'Gate cleaning behind MIN_DAYLIGHT_ADC (~250 W/m²) and require SAR >= 15% continuously for 5 seconds in VERIFY_SOILING before engaging L298N.',
      ar: 'اشترط تحقق MIN_DAYLIGHT_ADC (~250 W/m²) واستمرار نسبة الغبار >= 15% لمدة 5 ثوانٍ في حالة VERIFY_SOILING قبل تشغيل المحركات.',
    },
  },
];

export const SOLAR_FSM_GUIDES: FsmStateGuide[] = [
  {
    state: 'IDLE_MONITORING',
    codeLines: 'L104–L110',
    title: { en: '1. IDLE_MONITORING (Dual-LDR Polling)', ar: '1. المراقبة الخاملة (IDLE_MONITORING)' },
    entryGuard: {
      en: 'Motors braked; samples 16× averaged GPIO34 & GPIO35 every loop cycle.',
      ar: 'المحركات متوقفة؛ يأخذ متوسط 16 قراءة من GPIO34 و GPIO35 في كل دورة.',
    },
    actionSummary: {
      en: 'Computes SAR (%) = ((refAdc - panelAdc) / refAdc) × 100. Transitions to VERIFY_SOILING only when daylightOk && sarPct >= 15%.',
      ar: 'يحسب نسبة الغبار SAR (%) وينتقل إلى VERIFY_SOILING فقط عندما يتحقق شرط ضوء النهار وتكون النسبة >= 15%.',
    },
    hardwareSafety: {
      en: 'Blocks night/dusk triggers when refAdc < 1100 (~250 W/m²).',
      ar: 'يمنع التشغيل الليلي الكاذب عندما تقل القراءة المرجعية عن 1100.',
    },
  },
  {
    state: 'VERIFY_SOILING',
    codeLines: 'L112–L120',
    title: { en: '2. VERIFY_SOILING (5s Anti-Shadow Debounce)', ar: '2. التحقق من الغبار (VERIFY_SOILING)' },
    entryGuard: {
      en: 'Entered once SAR >= 15% in valid daylight; records soilingBeforePct.',
      ar: 'يدخل عند بلوغ الغبار >= 15% نهاراً ويحفظ قراءة ما قبل التنظيف.',
    },
    actionSummary: {
      en: 'Waits 5000 ms using non-blocking millis(). If a bird or cloud passes and SAR drops < 15%, safely aborts back to IDLE_MONITORING.',
      ar: 'ينتظر 5 ثوانٍ دون استخدام delay()؛ وإذا زال الظل العابر وانخفضت النسبة دون 15% يعود فوراً للمراقبة.',
    },
    hardwareSafety: {
      en: 'Prevents unnecessary battery drain and wiper blade wear on dry glass.',
      ar: 'يمنع استنزاف البطارية وتآكل شفرة التنظيف بسبب الظلال المؤقتة.',
    },
  },
  {
    state: 'SWEEP_FORWARD',
    codeLines: 'L122–L127',
    title: { en: '3. SWEEP_FORWARD (Differential Drive Pass)', ar: '3. المسح الأمامي (SWEEP_FORWARD)' },
    entryGuard: {
      en: 'Engages L298N IN1/IN3 HIGH, IN2/IN4 LOW with calibrated ENA=210, ENB=206.',
      ar: 'يفعّل اتجاه الأمام في L298N مع معايرة تفاضلية ENA=210 و ENB=206.',
    },
    actionSummary: {
      en: 'Sweeps the dry microfiber carriage along the 2.0m solar panel for 4500 ms, lifting dry desert dust off the glass.',
      ar: 'يحرّك عربة المايكروفايبر الجافة بطول اللوح الشمسي لمدة 4.5 ثانية لإزالة الغبار الصحراوي.',
    },
    hardwareSafety: {
      en: 'High PWM (210/255) compensates for the ~2.0V L298N Darlington drop on 7.4V.',
      ar: 'قيمة PWM المرتفعة تعوّض هبوط الجهد (~2.0V) في L298N للحفاظ على عزم كافٍ.',
    },
  },
  {
    state: 'DWELL_REVERSAL',
    codeLines: 'L129–L134',
    title: { en: '4. DWELL_REVERSAL (800ms Anti-Spike Dead-Time)', ar: '4. التوقف قبل العكس (DWELL_REVERSAL)' },
    entryGuard: {
      en: 'Calls stopMotorsSafe() immediately after SWEEP_FORWARD completes.',
      ar: 'يستدعي stopMotorsSafe() فور انتهاء المسح الأمامي.',
    },
    actionSummary: {
      en: 'Holds both H-bridge channels at 0 PWM for 800 ms so motor rotor momentum and inductive magnetic fields collapse completely.',
      ar: 'يوقف المحركات تماماً لمدة 800 ms حتى يتلاشى القصور الذاتي والمجال المغناطيسي للملفات.',
    },
    hardwareSafety: {
      en: 'Eliminates destructive reverse back-EMF spikes (V = -L·di/dt) and 2× stall-current brownouts.',
      ar: 'يقضي على نبضات الجهد العكسي التدميرية وتيار العكس المضاعف الذي يسبب إعادة تشغيل ESP32.',
    },
  },
  {
    state: 'SWEEP_RETURN',
    codeLines: 'L136–L145',
    title: { en: '5. SWEEP_RETURN (Home Park & Post-Clean Sample)', ar: '5. المسح العائد والقياس البعدي (SWEEP_RETURN)' },
    entryGuard: {
      en: 'Reverses IN1/IN2 and IN3/IN4 polarity after safe dead-time expires.',
      ar: 'يعكس قطبية المحركات بأمان بعد انتهاء مهلة التوقف.',
    },
    actionSummary: {
      en: 'Performs the return dry-wipe pass to the shaded docking rail, stops motors, and samples post-clean soilingAfterPct.',
      ar: 'ينفّذ شوط المسح العائد إلى نقطة التوقف، ثم يوقف المحركات ويقيس نسبة الغبار بعد التنظيف.',
    },
    hardwareSafety: {
      en: 'Docking off the active cells prevents the robot body from casting self-shading losses.',
      ar: 'ركن الروبوت على حافة الإطار يمنع تظليل الخلايا الشمسية بعد انتهاء التنظيف.',
    },
  },
  {
    state: 'LOG_TELEMETRY',
    codeLines: 'L147–L150',
    title: { en: '6. LOG_TELEMETRY (Before/After Web Dashboard)', ar: '6. تسجيل البيانات السحابية (LOG_TELEMETRY)' },
    entryGuard: {
      en: 'Motors 100% OFF so Wi-Fi TX bursts experience zero EMI or rail sag.',
      ar: 'المحركات مطفأة بالكامل حتى يعمل إرسال Wi-Fi دون أي تشويش أو هبوط جهد.',
    },
    actionSummary: {
      en: 'Serializes before_sar_pct, after_sar_pct, and eff_recovered_pct to JSON and posts the recovery curve point to the web dashboard.',
      ar: 'ينشر حزمة JSON تتضمن قراءة قبل وبعد التنظيف ونسبة الكفاءة المستعادة على لوحة الويب.',
    },
    hardwareSafety: {
      en: 'ADC1 (GPIO34/35) remains conflict-free alongside ESP32 Wi-Fi transmission.',
      ar: 'تبقى منافذ ADC1 (GPIO34/35) خالية من أي تعارض مع بث Wi-Fi في ESP32.',
    },
  },
  {
    state: 'COOLDOWN_LOCKOUT',
    codeLines: 'L152–L157',
    title: { en: '7. COOLDOWN_LOCKOUT (5-Min Thermal Protection)', ar: '7. مهلة التبريد الحراري (COOLDOWN_LOCKOUT)' },
    entryGuard: {
      en: 'Automatically entered after every logged pass.',
      ar: 'يتم الدخول إليها تلقائياً بعد كل دورة تنظيف مسجّلة.',
    },
    actionSummary: {
      en: 'Enforces a 300-second non-blocking pause before re-arming IDLE_MONITORING so the L298N heatsink cools in desert heat.',
      ar: 'تفرض فترة استراحة 300 ثانية قبل العودة للمراقبة لتبريد مشتّت L298N وحماية البطارية.',
    },
    hardwareSafety: {
      en: 'Prevents thermal runaway if stubborn bird droppings or shade keep SAR >= 15%.',
      ar: 'تمنع تكرار التنظيف اللانهائي وارتفاع الحرارة عند وجود ظل دائم أو عائق صلب.',
    },
  },
];
