/**
 * K-12 STEM & PjBL Curriculum — seed library.
 *
 * Grades 1–6: the school's 12 Arduino / ESP32 PjBL projects (two per grade, one per
 * semester), mapped to the school's Science Curriculum Framework 2026–2027, which adapts
 * Cambridge Primary Science (0097). Unit names and objective codes are as given in that plan.
 *
 * Content fixes applied against the original plan (see PR description):
 *  - P3: DHT sensors measure AIR humidity, so the project now talks about humid/dry air.
 *  - P10: an MQ-135 air-quality sensor is added so "spot polluted air" is measurable.
 *  - P12: the relay switches low-voltage (5V) loads only; no mains wiring in class.
 */
import type {
  CurriculumProject,
  GradeBand,
  LessonSegment,
  Rubric,
  TwsStrand,
} from './k12CurriculumTypes';
import type { BilingualText } from '../types';

const b = (en: string, ar: string): BilingualText => ({ en, ar });

// ---------------------------------------------------------------------------
// Grade bands & hardware tiers
// ---------------------------------------------------------------------------

export const GRADE_BANDS: GradeBand[] = [
  {
    id: 'kg',
    grades: [0],
    tier: 'T0_unplugged',
    source: 'proposed',
    title: b('KG · Unplugged computational thinking', 'رياض الأطفال · التفكير الحاسوبي دون أجهزة'),
    hardwareApproach: b(
      'Sequencing games, floor robots, cause and effect. No wiring.',
      'ألعاب الترتيب والتسلسل، الروبوتات الأرضية، السبب والنتيجة. دون توصيلات كهربائية.',
    ),
  },
  {
    id: 'g1',
    grades: [1],
    tier: 'T1_modular_blocks',
    source: 'school_plan',
    title: b('Grade 1 · Exploration & sensory input', 'الصف الأول · الاستكشاف والمدخلات الحسية'),
    hardwareApproach: b(
      'Teacher-guided. Pre-assembled Arduino Uno kits or Grove plug-and-play shields, coded with PictoBlox / Scratch blocks.',
      'بتوجيه المعلم. أطقم Arduino Uno مجمّعة مسبقاً أو دروع Grove سهلة التوصيل، والبرمجة بلبنات PictoBlox / Scratch.',
    ),
  },
  {
    id: 'g2',
    grades: [2],
    tier: 'T2_sim_series',
    source: 'school_plan',
    title: b('Grade 2 · Simple circuits & environmental conditions', 'الصف الثاني · الدوائر البسيطة والظروف البيئية'),
    hardwareApproach: b(
      'Tinkercad Circuits first, then physical 5V Arduino Uno boards and simple series circuits.',
      'المحاكاة في Tinkercad Circuits أولاً، ثم لوحات Arduino Uno الحقيقية بجهد 5V ودوائر التوالي البسيطة.',
    ),
  },
  {
    id: 'g3',
    grades: [3],
    tier: 'T3_breadboard_blocks_text',
    source: 'school_plan',
    title: b('Grade 3 · Forces, light & living needs', 'الصف الثالث · القوى والضوء واحتياجات الكائنات الحية'),
    hardwareApproach: b(
      'Breadboard basics and Tinkercad "Blocks + Text" view to bridge visual coding and C++.',
      'أساسيات لوحة التجارب وواجهة "اللبنات + النص" في Tinkercad للانتقال من البرمجة المرئية إلى C++.',
    ),
  },
  {
    id: 'g4',
    grades: [4],
    tier: 'T4_arduino_ide',
    source: 'school_plan',
    title: b('Grade 4 · Conductors, energy & Earth systems', 'الصف الرابع · الموصلات والطاقة وأنظمة الأرض'),
    hardwareApproach: b(
      'Beginner Arduino IDE sketches: if/else, for loops, Serial Monitor and Serial Plotter.',
      'برامج Arduino IDE للمبتدئين: if/else وحلقات for وشاشة Serial Monitor ومخطط Serial Plotter.',
    ),
  },
  {
    id: 'g5',
    grades: [5],
    tier: 'T5_multisensor_logging',
    source: 'school_plan',
    title: b('Grade 5 · Sound, atmosphere & multi-sensor integration', 'الصف الخامس · الصوت والغلاف الجوي ودمج المستشعرات'),
    hardwareApproach: b(
      'Arduino Uno with several sensors, calibration and real-time graphing for scientific inquiry.',
      'Arduino Uno مع عدة مستشعرات والمعايرة والرسم البياني الفوري لدعم الاستقصاء العلمي.',
    ),
  },
  {
    id: 'g6',
    grades: [6],
    tier: 'T6_esp32_iot',
    source: 'school_plan',
    title: b('Grade 6 · Connected edge computing & IoT', 'الصف السادس · الحوسبة المتصلة وإنترنت الأشياء'),
    hardwareApproach: b(
      'Step up to ESP32 (3.3V logic). Wokwi simulation first to practise pin safety, then Wi-Fi and cloud dashboards.',
      'الانتقال إلى ESP32 بمنطق جهد 3.3V. المحاكاة في Wokwi أولاً للتدرب على سلامة المنافذ، ثم شبكة Wi-Fi ولوحات التحكم السحابية.',
    ),
  },
  {
    id: 'g7-9',
    grades: [7, 8, 9],
    tier: 'T6_esp32_iot',
    source: 'proposed',
    title: b('Grades 7–9 · Connected systems', 'الصفوف 7–9 · الأنظمة المتصلة'),
    hardwareApproach: b(
      'Foundation Pathway: ESP32 sensors, data analysis and MQTT basics, mapped to Lower Secondary science.',
      'المسار التأسيسي: مستشعرات ESP32 وتحليل البيانات وأساسيات MQTT، مرتبطة بعلوم المرحلة المتوسطة.',
    ),
  },
  {
    id: 'g10-12',
    grades: [10, 11, 12],
    tier: 'T7_esp32_systems',
    source: 'existing_app',
    title: b('Grades 10–12 · ESP32 capstone systems', 'الصفوف 10–12 · مشاريع ESP32 الختامية'),
    hardwareApproach: b(
      'Existing app modules: Falaj, HVAC, Solar Wiper, Rover, Smart Irrigation, ESP32 MQTT.',
      'وحدات التطبيق الحالية: الفلج، التكييف، ماسحة الألواح الشمسية، المركبة، الري الذكي، ESP32 MQTT.',
    ),
  },
];

export function gradeBandFor(grade: number): GradeBand | undefined {
  return GRADE_BANDS.find((band) => band.grades.includes(grade));
}

// ---------------------------------------------------------------------------
// Thinking and Working Scientifically strands
// ---------------------------------------------------------------------------

export const TWS_STRANDS: Record<TwsStrand, BilingualText> = {
  models_representations: b('Models and representations', 'النماذج والتمثيلات'),
  enquiry_purpose_planning: b('Scientific enquiry: purpose and planning', 'الاستقصاء العلمي: الهدف والتخطيط'),
  carrying_out_enquiry: b('Carrying out scientific enquiry', 'تنفيذ الاستقصاء العلمي'),
  analysis_evaluation_conclusions: b(
    'Scientific enquiry: analysis, evaluation and conclusions',
    'الاستقصاء العلمي: التحليل والتقويم والاستنتاج',
  ),
};

/** All four strands are exercised by the shared 4-step PjBL cycle. */
const ALL_TWS: TwsStrand[] = [
  'models_representations',
  'enquiry_purpose_planning',
  'carrying_out_enquiry',
  'analysis_evaluation_conclusions',
];

// ---------------------------------------------------------------------------
// PjBL cycle & rubrics
// ---------------------------------------------------------------------------

export const PJBL_STEPS: { step: LessonSegment['step']; name: BilingualText; tws: TwsStrand[] }[] = [
  {
    step: 'launch_predict',
    name: b('Launch & Predict', 'الانطلاق والتنبؤ'),
    tws: ['enquiry_purpose_planning'],
  },
  { step: 'simulate', name: b('Simulate First', 'المحاكاة أولاً'), tws: ['models_representations'] },
  { step: 'build_test', name: b('Build & Test', 'البناء والاختبار'), tws: ['carrying_out_enquiry'] },
  {
    step: 'present_reflect',
    name: b('Present & Reflect', 'العرض والتأمل'),
    tws: ['analysis_evaluation_conclusions'],
  },
];

export const RUBRICS: Rubric[] = [
  {
    id: 'pjbl-early-3',
    name: b('Early years observation rubric (Grades 1–2)', 'سلم ملاحظة للصفوف المبكرة (1–2)'),
    criteria: [
      {
        id: 'science',
        name: b('Science understanding', 'الفهم العلمي'),
        levels: [b('With help', 'بمساعدة'), b('Nearly there', 'قريب من الهدف'), b('I can do it', 'أستطيع وحدي')],
      },
      {
        id: 'making',
        name: b('Making and testing', 'الصنع والاختبار'),
        levels: [b('With help', 'بمساعدة'), b('Nearly there', 'قريب من الهدف'), b('I can do it', 'أستطيع وحدي')],
      },
      {
        id: 'sharing',
        name: b('Sharing and teamwork', 'المشاركة والعمل الجماعي'),
        levels: [b('With help', 'بمساعدة'), b('Nearly there', 'قريب من الهدف'), b('I can do it', 'أستطيع وحدي')],
      },
    ],
  },
  {
    id: 'pjbl-core-4',
    name: b('PjBL STEM rubric (Grades 3–12)', 'سلم تقدير مشاريع STEM (الصفوف 3–12)'),
    criteria: [
      {
        id: 'science',
        name: b('Science understanding', 'الفهم العلمي'),
        levels: [b('Beginning', 'مبتدئ'), b('Developing', 'نامٍ'), b('Secure', 'متمكن'), b('Extending', 'متميز')],
      },
      {
        id: 'engineering',
        name: b('Engineering design & testing', 'التصميم الهندسي والاختبار'),
        levels: [b('Beginning', 'مبتدئ'), b('Developing', 'نامٍ'), b('Secure', 'متمكن'), b('Extending', 'متميز')],
      },
      {
        id: 'computing',
        name: b('Computing & circuits', 'البرمجة والدوائر'),
        levels: [b('Beginning', 'مبتدئ'), b('Developing', 'نامٍ'), b('Secure', 'متمكن'), b('Extending', 'متميز')],
      },
      {
        id: 'communication',
        name: b('Communication & teamwork', 'التواصل والعمل الجماعي'),
        levels: [b('Beginning', 'مبتدئ'), b('Developing', 'نامٍ'), b('Secure', 'متمكن'), b('Extending', 'متميز')],
      },
    ],
  },
];

/**
 * Builds the shared 4-step lesson sequence with project-specific prompts.
 * Minutes are suggestions for 40-minute periods; teachers adjust them.
 */
function cycle(opts: {
  predict: BilingualText;
  simulate: BilingualText;
  build: BilingualText;
  reflect: BilingualText;
  simulateTeacher?: BilingualText;
}): LessonSegment[] {
  return [
    {
      step: 'launch_predict',
      minutes: 40,
      teacherNotes: b(
        'Present the driving question with a short real-life hook. Collect predictions before any hardware is shown.',
        'اعرض السؤال المحوري مع مدخل قصير من الحياة اليومية. اجمع تنبؤات الطلاب قبل عرض أي قطعة إلكترونية.',
      ),
      studentTask: opts.predict,
    },
    {
      step: 'simulate',
      minutes: 40,
      teacherNotes:
        opts.simulateTeacher ??
        b(
          'Students wire and code the circuit in the simulator first, so they focus on logic instead of loose wires.',
          'يوصّل الطلاب الدائرة ويبرمجونها في المحاكي أولاً، ليركزوا على المنطق بدلاً من الأسلاك المفكوكة.',
        ),
      studentTask: opts.simulate,
    },
    {
      step: 'build_test',
      minutes: 80,
      teacherNotes: b(
        'Check every circuit against the pin map and safety list before power is connected. Teams record real measurements.',
        'راجع كل دائرة مقابل خريطة المنافذ وقائمة السلامة قبل توصيل الطاقة. تسجّل الفرق القياسات الحقيقية.',
      ),
      studentTask: opts.build,
    },
    {
      step: 'present_reflect',
      minutes: 40,
      teacherNotes: b(
        'Each team explains why the device reacted as it did, using the unit vocabulary, and compares results with predictions.',
        'يشرح كل فريق سبب استجابة الجهاز بهذه الطريقة مستخدماً مفردات الوحدة، ويقارن النتائج بالتنبؤات.',
      ),
      studentTask: opts.reflect,
    },
  ];
}

const UNO_SAFETY: BilingualText[] = [
  b('Unplug USB before changing any wire.', 'افصل كابل USB قبل تغيير أي سلك.'),
  b('Every LED has a 220 Ω resistor in series.', 'كل مصباح LED موصول معه مقاومة 220 Ω على التوالي.'),
  b('Never connect 5V directly to GND (short circuit).', 'لا توصل 5V مباشرة بـ GND (دائرة قصر).'),
];

const ESP32_SAFETY: BilingualText[] = [
  b(
    'ESP32 pins are 3.3V. No 5V signal may enter a GPIO without a divider or level shifter.',
    'منافذ ESP32 تعمل بجهد 3.3V. لا تُدخل أي إشارة 5V إلى منفذ GPIO دون مقسم جهد أو محوّل مستوى.',
  ),
  b(
    'Use ADC1 pins (GPIO32–39) for analog sensors: ADC2 does not work while Wi-Fi is on.',
    'استخدم منافذ ADC1 وهي GPIO32–39 للمستشعرات التناظرية، لأن ADC2 لا يعمل أثناء تشغيل Wi-Fi.',
  ),
  b('Unplug USB before changing any wire.', 'افصل كابل USB قبل تغيير أي سلك.'),
];

// ---------------------------------------------------------------------------
// The 12 school projects, Grades 1–6
// ---------------------------------------------------------------------------

export const K12_PROJECTS: CurriculumProject[] = [
  // ----------------------------- Grade 1 -----------------------------
  {
    id: 'g1-s1-quiet-meter',
    grade: 1,
    semester: 1,
    sequenceNo: 1,
    title: b('Classroom Quiet-Meter', 'مقياس الهدوء الصفي'),
    drivingQuestion: b(
      'How can a helpful robot light up to remind our class when our voices are too loud or too far away?',
      'كيف يمكن لروبوت مساعد أن يضيء ليذكّر صفّنا عندما تكون أصواتنا عالية جداً أو بعيدة جداً؟',
    ),
    objectives: [
      { framework: 'cambridge_0097', unit: b('Unit 2: Sound', 'الوحدة 2: الصوت'), codes: ['1.1', '1.2', '1.3'] },
    ],
    twsStrands: ALL_TWS,
    stemConcepts: b(
      'Electricity powers devices; sound gets quieter with distance; a simple if/else threshold (loud vs. quiet).',
      'الكهرباء تشغّل الأجهزة؛ الصوت يضعف كلما ابتعدنا؛ شرط بسيط إذا/وإلا (صاخب أم هادئ).',
    ),
    vocabulary: [b('sound', 'صوت'), b('loud', 'عالٍ'), b('quiet', 'هادئ'), b('near / far', 'قريب / بعيد'), b('electricity', 'كهرباء')],
    gulfContext: b('A calm classroom during Quran recitation or reading time.', 'صفّ هادئ أثناء تلاوة القرآن أو وقت القراءة.'),
    tier: 'T1_modular_blocks',
    board: 'arduino_uno',
    software: ['PictoBlox', 'Scratch'],
    components: [
      { name: 'Arduino Uno (or Grove shield kit)', qtyPerTeam: 1 },
      { name: 'Sound sensor module', qtyPerTeam: 1 },
      { name: 'Red LED', qtyPerTeam: 1 },
      { name: 'Green LED', qtyPerTeam: 1 },
      { name: '220 Ω resistor', qtyPerTeam: 2 },
    ],
    pinMap: [
      { pin: 'A0', connectsTo: 'Sound sensor AO', direction: 'in', signalVoltage: 5 },
      { pin: 'D8', connectsTo: 'Red LED via 220 Ω', direction: 'out', signalVoltage: 5 },
      { pin: 'D9', connectsTo: 'Green LED via 220 Ω', direction: 'out', signalVoltage: 5 },
      { pin: '5V / GND', connectsTo: 'Sound sensor VCC / GND', direction: 'power', signalVoltage: 5 },
    ],
    safetyChecks: [
      b('The teacher pre-wires the kit; students only plug in modules.', 'يجهّز المعلم توصيل الطقم مسبقاً، والطلاب يركّبون الوحدات فقط.'),
      ...UNO_SAFETY,
    ],
    simulation: {
      tool: 'none',
      note: b('Grade 1 uses a live teacher demonstration instead of a simulator.', 'يستخدم الصف الأول عرضاً حياً من المعلم بدلاً من المحاكي.'),
    },
    lessons: cycle({
      predict: b('Clap near and far from the sensor. Predict: which clap will turn the light red?', 'صفّق قريباً من المستشعر وبعيداً عنه. توقّع: أي تصفيقة ستجعل الضوء أحمر؟'),
      simulate: b('Watch the teacher demo and arrange picture cards of the code blocks in order.', 'شاهد عرض المعلم ورتّب بطاقات صور اللبنات البرمجية بالترتيب الصحيح.'),
      simulateTeacher: b('Demonstrate the finished meter, then build the block code together on the board.', 'اعرض المقياس جاهزاً، ثم ابنِ اللبنات البرمجية مع الطلاب على السبورة.'),
      build: b('Plug in the sound sensor and LEDs, run the blocks, and test talking at 3 distances.', 'ركّب مستشعر الصوت والمصابيح، شغّل اللبنات، واختبر الكلام من 3 مسافات.'),
      reflect: b('Show your meter. Say why the light changed when you moved away.', 'اعرض مقياسك. قل لماذا تغيّر الضوء عندما ابتعدت.'),
    }),
    differentiation: {
      support: b('Fully pre-built kit; student chooses the colour for "too loud".', 'طقم مجمّع بالكامل؛ يختار الطالب لون "صاخب جداً".'),
      core: b('Student plugs in modules and runs the given blocks.', 'يركّب الطالب الوحدات ويشغّل اللبنات المعطاة.'),
      extension: b('Add a yellow "getting loud" light with a second threshold.', 'أضف ضوءاً أصفر "بدأ يرتفع" بعتبة ثانية.'),
    },
    rubricId: 'pjbl-early-3',
    status: 'reviewed',
  },
  {
    id: 'g1-s2-robot-senses',
    grade: 1,
    semester: 2,
    sequenceNo: 2,
    title: b("My Robot's Five Senses", 'حواس روبوتي الخمس'),
    drivingQuestion: b(
      'How can we give a cardboard robot "eyes" to see light and "ears" to hear a clap, just like our own bodies?',
      'كيف نمنح روبوتاً من الكرتون "عيوناً" ترى الضوء و"آذاناً" تسمع التصفيق، تماماً مثل أجسامنا؟',
    ),
    objectives: [
      { framework: 'cambridge_0097', unit: b('Unit 5: Ourselves', 'الوحدة 5: أنفسنا'), codes: ['5.1', '5.3'] },
    ],
    twsStrands: ALL_TWS,
    stemConcepts: b(
      'Sense organs compared with electronic sensors: light sensor → eyes, microphone → ears, buzzer → voice.',
      'مقارنة أعضاء الحس بالمستشعرات: مستشعر الضوء ← العين، الميكروفون ← الأذن، الطنان ← الصوت.',
    ),
    vocabulary: [b('senses', 'الحواس'), b('eyes', 'العينان'), b('ears', 'الأذنان'), b('sensor', 'مستشعر'), b('light', 'ضوء')],
    tier: 'T1_modular_blocks',
    board: 'arduino_uno',
    software: ['PictoBlox', 'Scratch'],
    components: [
      { name: 'Arduino Uno (or Grove shield kit)', qtyPerTeam: 1 },
      { name: 'LDR light sensor module', qtyPerTeam: 1 },
      { name: 'Sound sensor module', qtyPerTeam: 1 },
      { name: 'Active buzzer', qtyPerTeam: 1 },
      { name: 'Cardboard robot body', qtyPerTeam: 1 },
    ],
    pinMap: [
      { pin: 'A0', connectsTo: 'LDR module AO ("eyes")', direction: 'in', signalVoltage: 5 },
      { pin: 'D2', connectsTo: 'Sound sensor DO ("ears")', direction: 'in', signalVoltage: 5 },
      { pin: 'D8', connectsTo: 'Active buzzer + ("voice")', direction: 'out', signalVoltage: 5 },
      { pin: '5V / GND', connectsTo: 'Module power rails', direction: 'power', signalVoltage: 5 },
    ],
    safetyChecks: [
      b('Scissors and glue for the robot body are used at a separate craft table.', 'يُستخدم المقص والصمغ لصنع جسم الروبوت على طاولة أشغال منفصلة.'),
      ...UNO_SAFETY,
    ],
    simulation: {
      tool: 'none',
      note: b('Teacher demonstration; students match each sensor to a body part.', 'عرض من المعلم؛ يطابق الطلاب كل مستشعر مع جزء من الجسم.'),
    },
    lessons: cycle({
      predict: b('Cover the robot\'s "eye". Predict what the robot will do.', 'غطِّ "عين" الروبوت. توقّع ماذا سيفعل الروبوت.'),
      simulate: b('Match picture cards: eye ↔ light sensor, ear ↔ sound sensor, mouth ↔ buzzer.', 'طابِق بطاقات الصور: العين ↔ مستشعر الضوء، الأذن ↔ مستشعر الصوت، الفم ↔ الطنان.'),
      simulateTeacher: b('Show each sensor alone, then ask which body part does the same job.', 'اعرض كل مستشعر وحده، ثم اسأل: أي جزء من الجسم يقوم بالعمل نفسه؟'),
      build: b('Fit the sensors into the cardboard robot, run the blocks, test light and clap.', 'ثبّت المستشعرات في روبوت الكرتون، شغّل اللبنات، واختبر الضوء والتصفيق.'),
      reflect: b('Name each robot sense and the human sense it copies.', 'سمِّ كل حاسة في الروبوت والحاسة البشرية التي تحاكيها.'),
    }),
    differentiation: {
      support: b('One sense only (light → buzzer).', 'حاسة واحدة فقط (الضوء ← الطنان).'),
      core: b('Two senses: light and sound.', 'حاستان: الضوء والصوت.'),
      extension: b('Add a touch button as "skin".', 'أضف زر لمس ليكون "الجلد".'),
    },
    rubricId: 'pjbl-early-3',
    status: 'reviewed',
  },

  // ----------------------------- Grade 2 -----------------------------
  {
    id: 'g2-s1-habitat-climate',
    grade: 2,
    semester: 1,
    sequenceNo: 3,
    title: b('Mini Habitat Climate Checker', 'فاحص مناخ الموطن المصغّر'),
    drivingQuestion: b(
      'How can we tell if the air in our classroom terrarium is too hot, or too humid or too dry, for the plants living inside?',
      'كيف نعرف إن كان الهواء في حوض النباتات الصفي حاراً جداً، أو رطباً جداً أو جافاً جداً، للنباتات التي تعيش فيه؟',
    ),
    objectives: [
      {
        framework: 'cambridge_0097',
        unit: b('Unit 1: Environment & Habitats', 'الوحدة 1: البيئة والمواطن'),
        codes: ['1.3', '1.6'],
      },
    ],
    twsStrands: ALL_TWS,
    stemConcepts: b(
      'Measuring habitat conditions (air temperature and air humidity); simple light indicators for hot/cold and humid/dry.',
      'قياس ظروف الموطن (درجة حرارة الهواء ورطوبته)؛ مؤشرات ضوئية بسيطة للحار/البارد والرطب/الجاف.',
    ),
    vocabulary: [b('habitat', 'موطن'), b('hot / cold', 'حار / بارد'), b('humid / dry', 'رطب / جاف'), b('temperature', 'درجة الحرارة')],
    gulfContext: b('Compare our terrarium with a hot, dry desert habitat and a humid mangrove habitat.', 'قارن حوضنا بموطن صحراوي حار وجاف وموطن أشجار القرم الرطب.'),
    tier: 'T2_sim_series',
    board: 'arduino_uno',
    software: ['Tinkercad Circuits', 'PictoBlox'],
    components: [
      { name: 'Arduino Uno', qtyPerTeam: 1 },
      { name: 'DHT11 or DHT22 sensor', qtyPerTeam: 1 },
      { name: '10 kΩ resistor (DHT pull-up, if not on module)', qtyPerTeam: 1 },
      { name: 'Blue LED', qtyPerTeam: 1 },
      { name: 'Red LED', qtyPerTeam: 1 },
      { name: '220 Ω resistor', qtyPerTeam: 2 },
    ],
    pinMap: [
      { pin: 'D2', connectsTo: 'DHT data (10 kΩ pull-up to 5V)', direction: 'in', signalVoltage: 5 },
      { pin: 'D8', connectsTo: 'Blue LED ("too humid") via 220 Ω', direction: 'out', signalVoltage: 5 },
      { pin: 'D9', connectsTo: 'Red LED ("too hot") via 220 Ω', direction: 'out', signalVoltage: 5 },
      { pin: '5V / GND', connectsTo: 'DHT VCC / GND', direction: 'power', signalVoltage: 5 },
    ],
    safetyChecks: [
      b('Keep the sensor and board above the terrarium water and soil.', 'أبقِ المستشعر واللوحة فوق ماء وتربة الحوض.'),
      ...UNO_SAFETY,
    ],
    simulation: {
      tool: 'tinkercad',
      note: b('Tinkercad has a temperature sensor; use its slider to test the "too hot" light first.', 'يحتوي Tinkercad على مستشعر حرارة؛ استخدم المنزلق لاختبار ضوء "حار جداً" أولاً.'),
    },
    lessons: cycle({
      predict: b('Predict: is the terrarium air hotter or cooler than the classroom air?', 'توقّع: هل هواء الحوض أدفأ أم أبرد من هواء الصف؟'),
      simulate: b('In Tinkercad, move the temperature slider and watch when the red light turns on.', 'في Tinkercad، حرّك منزلق الحرارة ولاحظ متى يضيء المصباح الأحمر.'),
      build: b('Build the checker, place it in the terrarium and in the classroom, record both readings.', 'ابنِ الفاحص، ضعه في الحوض ثم في الصف، وسجّل القراءتين.'),
      reflect: b('Explain which habitat the terrarium is most like, using hot/cold and humid/dry.', 'وضّح أي موطن يشبهه الحوض أكثر، مستخدماً حار/بارد ورطب/جاف.'),
    }),
    differentiation: {
      support: b('Temperature light only.', 'ضوء الحرارة فقط.'),
      core: b('Temperature and humidity lights.', 'ضوءا الحرارة والرطوبة.'),
      extension: b('Add a soil-moisture sensor to compare wet/dry soil with humid/dry air.', 'أضف مستشعر رطوبة تربة لمقارنة التربة الرطبة/الجافة بالهواء الرطب/الجاف.'),
    },
    rubricId: 'pjbl-early-3',
    status: 'reviewed',
  },
  {
    id: 'g2-s2-nightlight',
    grade: 2,
    semester: 2,
    sequenceNo: 4,
    title: b('Automatic Nightlight', 'المصباح الليلي التلقائي'),
    drivingQuestion: b(
      'How can we build a safe series-circuit lamp that turns on automatically when darkness falls?',
      'كيف نبني مصباحاً آمناً بدائرة توالٍ يضيء تلقائياً عندما يحلّ الظلام؟',
    ),
    objectives: [
      { framework: 'cambridge_0097', unit: b('Unit 5: Light', 'الوحدة 5: الضوء'), codes: ['5.1', '5.2'] },
      { framework: 'cambridge_0097', unit: b('Unit 6: Electricity', 'الوحدة 6: الكهرباء'), codes: ['6.1', '6.2', '6.3'] },
    ],
    twsStrands: ALL_TWS,
    stemConcepts: b(
      'Darkness is the absence of light; electrical safety; a series circuit needs power, wires, a load and a switch.',
      'الظلام هو غياب الضوء؛ السلامة الكهربائية؛ دائرة التوالي تحتاج مصدر طاقة وأسلاكاً وحِملاً ومفتاحاً.',
    ),
    vocabulary: [b('light source', 'مصدر ضوء'), b('dark', 'ظلام'), b('circuit', 'دائرة'), b('switch', 'مفتاح'), b('series', 'توالٍ')],
    tier: 'T2_sim_series',
    board: 'arduino_uno',
    software: ['Tinkercad Circuits', 'PictoBlox'],
    components: [
      { name: 'Arduino Uno', qtyPerTeam: 1 },
      { name: 'Photoresistor (LDR)', qtyPerTeam: 1 },
      { name: '10 kΩ resistor (LDR divider)', qtyPerTeam: 1 },
      { name: 'White LED', qtyPerTeam: 1 },
      { name: '220 Ω resistor', qtyPerTeam: 1 },
      { name: 'Pushbutton', qtyPerTeam: 1 },
    ],
    pinMap: [
      { pin: 'A0', connectsTo: 'LDR + 10 kΩ divider', direction: 'in', signalVoltage: 5 },
      { pin: 'D2', connectsTo: 'Pushbutton to GND (INPUT_PULLUP), on/off switch', direction: 'in', signalVoltage: 5 },
      { pin: 'D9', connectsTo: 'White LED via 220 Ω', direction: 'out', signalVoltage: 5 },
    ],
    safetyChecks: [
      b('Before the Arduino build, test a battery + switch + LED series circuit by hand.', 'قبل بناء دائرة Arduino، اختبر دائرة توالٍ يدوية من بطارية ومفتاح ومصباح LED.'),
      ...UNO_SAFETY,
    ],
    simulation: {
      tool: 'tinkercad',
      note: b('Build the series circuit first, then the LDR nightlight, in Tinkercad.', 'ابنِ دائرة التوالي أولاً، ثم المصباح الليلي بالمستشعر الضوئي، في Tinkercad.'),
    },
    lessons: cycle({
      predict: b('Predict: if you cover the light sensor with your hand, what will the lamp do?', 'توقّع: إذا غطّيت مستشعر الضوء بيدك، ماذا سيفعل المصباح؟'),
      simulate: b('Build a battery–switch–LED series circuit in Tinkercad, then add the light sensor.', 'ابنِ في Tinkercad دائرة توالٍ من بطارية ومفتاح ومصباح، ثم أضف مستشعر الضوء.'),
      build: b('Build the nightlight, test it in a dark box, and check the switch turns it fully off.', 'ابنِ المصباح الليلي، واختبره داخل صندوق مظلم، وتأكد أن المفتاح يطفئه تماماً.'),
      reflect: b('Draw your circuit and explain why the lamp needs a closed loop to light.', 'ارسم دائرتك ووضّح لماذا يحتاج المصباح إلى مسار مغلق ليضيء.'),
    }),
    differentiation: {
      support: b('Series circuit with switch only, no sensor.', 'دائرة توالٍ بمفتاح فقط دون مستشعر.'),
      core: b('Automatic nightlight with switch.', 'مصباح ليلي تلقائي مع مفتاح.'),
      extension: b('Make the lamp brighter as it gets darker (PWM).', 'اجعل المصباح يزداد سطوعاً كلما زاد الظلام باستخدام PWM.'),
    },
    rubricId: 'pjbl-early-3',
    status: 'reviewed',
  },

  // ----------------------------- Grade 3 -----------------------------
  {
    id: 'g3-s1-plant-helper',
    grade: 3,
    semester: 1,
    sequenceNo: 5,
    title: b('Talking Plant Care Helper', 'مساعد العناية بالنبات الناطق'),
    drivingQuestion: b(
      'How can a plant tell us when it is thirsty or needs more sunlight to stay healthy?',
      'كيف يمكن للنبات أن يخبرنا عندما يعطش أو يحتاج إلى مزيد من ضوء الشمس ليبقى سليماً؟',
    ),
    objectives: [
      { framework: 'cambridge_0097', unit: b('Unit 1: Plants & Living Things', 'الوحدة 1: النباتات والكائنات الحية'), codes: ['1.4'] },
    ],
    twsStrands: ALL_TWS,
    stemConcepts: b(
      'Plants need suitable temperature, light and water; mapping analog sensor values to alert tones and lights.',
      'تحتاج النباتات إلى حرارة وضوء وماء مناسبة؛ تحويل قيم المستشعرات التناظرية إلى نغمات وأضواء تنبيه.',
    ),
    vocabulary: [b('water', 'ماء'), b('sunlight', 'ضوء الشمس'), b('healthy', 'سليم'), b('sensor value', 'قيمة المستشعر')],
    gulfContext: b('Date palm seedlings and home herbs in hot Gulf summers.', 'شتلات النخيل والأعشاب المنزلية في صيف الخليج الحار.'),
    tier: 'T3_breadboard_blocks_text',
    board: 'arduino_uno',
    software: ['Tinkercad Circuits (Blocks + Text)'],
    components: [
      { name: 'Arduino Uno', qtyPerTeam: 1 },
      { name: 'Half-size breadboard', qtyPerTeam: 1 },
      { name: 'Soil moisture sensor', qtyPerTeam: 1 },
      { name: 'Photoresistor (LDR) + 10 kΩ resistor', qtyPerTeam: 1 },
      { name: 'Active buzzer', qtyPerTeam: 1 },
      { name: 'LED + 220 Ω resistor', qtyPerTeam: 2 },
    ],
    pinMap: [
      { pin: 'A0', connectsTo: 'Soil moisture sensor AO', direction: 'in', signalVoltage: 5 },
      { pin: 'A1', connectsTo: 'LDR + 10 kΩ divider', direction: 'in', signalVoltage: 5 },
      { pin: 'D8', connectsTo: 'Active buzzer ("I\'m thirsty")', direction: 'out', signalVoltage: 5 },
      { pin: 'D9', connectsTo: 'Blue LED (water) via 220 Ω', direction: 'out', signalVoltage: 5 },
      { pin: 'D10', connectsTo: 'Yellow LED (light) via 220 Ω', direction: 'out', signalVoltage: 5 },
    ],
    safetyChecks: [
      b('Only the sensor probe goes into the soil; keep the board dry.', 'يدخل طرف المستشعر فقط في التربة؛ أبقِ اللوحة جافة.'),
      b('Power the soil sensor only while reading to slow corrosion (extension).', 'شغّل مستشعر التربة فقط وقت القراءة لإبطاء التآكل (للمتقدمين).'),
      ...UNO_SAFETY,
    ],
    simulation: {
      tool: 'tinkercad',
      note: b('Use Blocks + Text view: build with blocks, then read the C++ that Tinkercad writes.', 'استخدم واجهة اللبنات + النص: ابنِ باللبنات ثم اقرأ كود C++ الذي يكتبه Tinkercad.'),
    },
    lessons: cycle({
      predict: b('Predict the sensor number for dry soil and for wet soil.', 'توقّع رقم المستشعر للتربة الجافة وللتربة الرطبة.'),
      simulate: b('Wire on a virtual breadboard; switch to Text view and find the "if" line.', 'وصّل على لوحة تجارب افتراضية؛ انتقل إلى واجهة النص وابحث عن سطر "if".'),
      build: b('Test dry soil, wet soil, shade and sunlight. Record the four sensor numbers.', 'اختبر تربة جافة ورطبة وظلاً وشمساً. سجّل أرقام المستشعر الأربعة.'),
      reflect: b('Explain what your plant needs and how the helper "knows".', 'وضّح ماذا يحتاج نباتك وكيف "يعرف" المساعد ذلك.'),
    }),
    differentiation: {
      support: b('Water alert only, blocks only.', 'تنبيه الماء فقط، باللبنات فقط.'),
      core: b('Water and light alerts; read the C++ text.', 'تنبيها الماء والضوء؛ قراءة نص C++.'),
      extension: b('Edit one threshold directly in the C++ text.', 'عدّل قيمة عتبة واحدة مباشرة في نص C++.'),
    },
    rubricId: 'pjbl-core-4',
    status: 'reviewed',
  },
  {
    id: 'g3-s2-magnetic-gate',
    grade: 3,
    semester: 2,
    sequenceNo: 6,
    title: b('Magnetic Material Sorter & Gate', 'البوابة المغناطيسية وفرز المواد'),
    drivingQuestion: b(
      'How can engineers build an automatic gate that only opens when a magnetic object arrives?',
      'كيف يبني المهندسون بوابة تلقائية لا تُفتح إلا عند وصول جسم مغناطيسي؟',
    ),
    objectives: [
      { framework: 'cambridge_0097', unit: b('Unit 5: Magnetism', 'الوحدة 5: المغناطيسية'), codes: ['5.1', '5.2', '5.3'] },
    ],
    twsStrands: ALL_TWS,
    stemConcepts: b(
      'Magnetic vs. non-magnetic materials; poles attract and repel; non-contact magnetic detection triggers a servo (0°–90°).',
      'المواد المغناطيسية وغير المغناطيسية؛ تجاذب الأقطاب وتنافرها؛ الكشف المغناطيسي دون تلامس يحرّك محركاً مؤازراً بين 0° و90°.',
    ),
    vocabulary: [b('magnet', 'مغناطيس'), b('attract', 'يجذب'), b('repel', 'يتنافر'), b('pole', 'قطب'), b('servo', 'محرك مؤازر')],
    tier: 'T3_breadboard_blocks_text',
    board: 'arduino_uno',
    software: ['Tinkercad Circuits (Blocks + Text)'],
    components: [
      { name: 'Arduino Uno', qtyPerTeam: 1 },
      { name: 'Half-size breadboard', qtyPerTeam: 1 },
      { name: 'Reed switch (or Hall sensor module)', qtyPerTeam: 1 },
      { name: 'SG90 micro servo', qtyPerTeam: 1 },
      { name: 'Bar magnet + test objects', qtyPerTeam: 1 },
    ],
    pinMap: [
      { pin: 'D2', connectsTo: 'Reed switch to GND (INPUT_PULLUP)', direction: 'in', signalVoltage: 5 },
      { pin: 'D9', connectsTo: 'SG90 signal (orange)', direction: 'out', signalVoltage: 5 },
      { pin: '5V / GND', connectsTo: 'SG90 red / brown', direction: 'power', signalVoltage: 5 },
    ],
    safetyChecks: [
      b('Glass reed switches break easily: do not bend their legs close to the glass.', 'مفاتيح القصب الزجاجية سهلة الكسر: لا تثنِ أطرافها قرب الزجاج.'),
      b('Keep fingers clear of the servo arm while it moves.', 'أبعد الأصابع عن ذراع المحرك أثناء حركته.'),
      ...UNO_SAFETY,
    ],
    simulation: {
      tool: 'tinkercad',
      note: b('Use a pushbutton in Tinkercad to stand in for the reed switch, then add the servo.', 'استخدم زراً ضاغطاً في Tinkercad بديلاً عن مفتاح القصب، ثم أضف المحرك المؤازر.'),
    },
    lessons: cycle({
      predict: b('Sort 8 objects into "will open the gate" and "will not" before testing.', 'صنّف 8 أجسام إلى "ستفتح البوابة" و"لن تفتحها" قبل الاختبار.'),
      simulate: b('Make the servo turn to 90° when the button is pressed, then back to 0°.', 'اجعل المحرك يدور إلى 90° عند الضغط على الزر، ثم يعود إلى 0°.'),
      build: b('Build the gate, test all 8 objects, and compare with your sorting.', 'ابنِ البوابة، اختبر الأجسام الثمانية، وقارن النتائج بتصنيفك.'),
      reflect: b('Explain which materials are magnetic and why the gate ignores the others.', 'وضّح أي المواد مغناطيسية ولماذا تتجاهل البوابة غيرها.'),
    }),
    differentiation: {
      support: b('Gate opens with an LED only, no servo.', 'البوابة "تُفتح" بإضاءة مصباح فقط دون محرك.'),
      core: b('Servo gate with reed switch.', 'بوابة بمحرك مؤازر ومفتاح قصب.'),
      extension: b('Count magnetic objects and show the count in the Serial Monitor.', 'عدّ الأجسام المغناطيسية واعرض العدد في Serial Monitor.'),
    },
    rubricId: 'pjbl-core-4',
    status: 'reviewed',
  },

  // ----------------------------- Grade 4 -----------------------------
  {
    id: 'g4-s1-energy-thermometer',
    grade: 4,
    semester: 1,
    sequenceNo: 7,
    title: b('Energy Transfer Alarm & Thermometer', 'منبّه انتقال الطاقة ومقياس الحرارة'),
    drivingQuestion: b(
      'How can we detect when electrical or motion energy is lost as unwanted heat in a system?',
      'كيف نكتشف متى تُفقد الطاقة الكهربائية أو الحركية على شكل حرارة غير مرغوب فيها داخل نظام ما؟',
    ),
    objectives: [
      { framework: 'cambridge_0097', unit: b('Unit 2: Energy', 'الوحدة 2: الطاقة'), codes: ['2.2', '2.3', '2.4', '2.5'] },
    ],
    twsStrands: ALL_TWS,
    stemConcepts: b(
      'Energy transfer as sound, light and heat; reading real-time numeric data in the Serial Plotter.',
      'انتقال الطاقة على شكل صوت وضوء وحرارة؛ قراءة البيانات الرقمية الفورية في Serial Plotter.',
    ),
    vocabulary: [b('energy', 'طاقة'), b('transfer', 'انتقال'), b('heat', 'حرارة'), b('temperature', 'درجة الحرارة'), b('graph', 'رسم بياني')],
    gulfContext: b('Why phone chargers and AC units get warm in Gulf summers.', 'لماذا تسخن شواحن الهواتف ووحدات التكييف في صيف الخليج.'),
    tier: 'T4_arduino_ide',
    board: 'arduino_uno',
    software: ['Arduino IDE', 'Tinkercad Circuits'],
    components: [
      { name: 'Arduino Uno', qtyPerTeam: 1 },
      { name: 'Breadboard', qtyPerTeam: 1 },
      { name: 'TMP36 temperature sensor (or DS18B20 + 4.7 kΩ)', qtyPerTeam: 1 },
      { name: 'Active buzzer', qtyPerTeam: 1 },
      { name: 'LED + 220 Ω resistor', qtyPerTeam: 5 },
    ],
    pinMap: [
      { pin: 'A0', connectsTo: 'TMP36 Vout', direction: 'in', signalVoltage: 5 },
      { pin: 'D3–D7', connectsTo: '5-LED bar graph, each via 220 Ω', direction: 'out', signalVoltage: 5 },
      { pin: 'D8', connectsTo: 'Active buzzer (over-temperature alarm)', direction: 'out', signalVoltage: 5 },
    ],
    safetyChecks: [
      b('Heat sources are warm hands, a warm drink cup or a running motor only: no flames or heaters.', 'مصادر الحرارة: اليدان الدافئتان أو كوب مشروب دافئ أو محرك يعمل فقط؛ لا لهب ولا سخانات.'),
      b('If the TMP36 gets hot to the touch, it is wired backwards: unplug at once.', 'إذا سخن TMP36 عند لمسه فهو موصول بالعكس: افصل الطاقة فوراً.'),
      ...UNO_SAFETY,
    ],
    simulation: {
      tool: 'tinkercad',
      note: b('Tinkercad includes the TMP36; check the °C conversion in the Serial Monitor.', 'يتضمن Tinkercad المستشعر TMP36؛ تحقق من التحويل إلى °C في Serial Monitor.'),
    },
    lessons: cycle({
      predict: b('Predict which gets warmer after 5 minutes: a running motor or a resting one.', 'توقّع أيهما يسخن أكثر بعد 5 دقائق: محرك يعمل أم محرك متوقف؟'),
      simulate: b('Write the sketch that converts the TMP36 reading to °C and lights the LED bar.', 'اكتب البرنامج الذي يحوّل قراءة TMP36 إلى °C ويضيء شريط المصابيح.'),
      build: b('Log temperature for 5 minutes near a running device; read the Serial Plotter graph.', 'سجّل الحرارة 5 دقائق قرب جهاز يعمل؛ واقرأ الرسم في Serial Plotter.'),
      reflect: b('Explain where the "lost" energy went, using the word transfer.', 'وضّح أين ذهبت الطاقة "المفقودة" مستخدماً كلمة انتقال.'),
    }),
    differentiation: {
      support: b('Given sketch; student only changes the alarm temperature.', 'برنامج جاهز؛ يغيّر الطالب درجة حرارة الإنذار فقط.'),
      core: b('Student writes the if/else alarm and LED bar.', 'يكتب الطالب شرط الإنذار وشريط المصابيح.'),
      extension: b('Use a for loop for the LED bar and compare two devices on one graph.', 'استخدم حلقة for لشريط المصابيح وقارن جهازين على رسم واحد.'),
    },
    rubricId: 'pjbl-core-4',
    status: 'reviewed',
  },
  {
    id: 'g4-s2-conductor-quake',
    grade: 4,
    semester: 2,
    sequenceNo: 8,
    title: b('Conductor Tester & Earthquake Shaker Alert', 'فاحص الموصلات ومنبّه الزلازل'),
    drivingQuestion: b(
      'Which everyday materials safely conduct electricity, and how can we build a switch that triggers during a tremor?',
      'أي المواد اليومية توصل الكهرباء بأمان، وكيف نبني مفتاحاً يعمل عند حدوث هزّة أرضية؟',
    ),
    objectives: [
      { framework: 'cambridge_0097', unit: b('Unit 6: Electricity', 'الوحدة 6: الكهرباء'), codes: ['6.1', '6.2', '6.3', '6.4'] },
      { framework: 'cambridge_0097', unit: b('Unit 4: Earth (earthquakes)', 'الوحدة 4: الأرض (الزلازل)'), codes: [] },
    ],
    twsStrands: ALL_TWS,
    stemConcepts: b(
      'Conductors (metals) vs. insulators (plastic, wood); open vs. closed circuits; switch logic.',
      'الموصلات (الفلزات) مقابل العوازل (البلاستيك والخشب)؛ الدائرة المفتوحة والمغلقة؛ منطق المفاتيح.',
    ),
    vocabulary: [b('conductor', 'موصل'), b('insulator', 'عازل'), b('open circuit', 'دائرة مفتوحة'), b('closed circuit', 'دائرة مغلقة'), b('vibration', 'اهتزاز')],
    gulfContext: b('Tremors felt in the region from the Zagros fault; early-warning systems.', 'الهزّات التي يشعر بها سكان المنطقة من صدع زاغروس؛ وأنظمة الإنذار المبكر.'),
    tier: 'T4_arduino_ide',
    board: 'arduino_uno',
    software: ['Arduino IDE', 'Tinkercad Circuits'],
    components: [
      { name: 'Arduino Uno', qtyPerTeam: 1 },
      { name: 'Breadboard', qtyPerTeam: 1 },
      { name: 'Alligator-clip test probes', qtyPerTeam: 2 },
      { name: 'SW-420 vibration sensor module', qtyPerTeam: 1 },
      { name: 'LED + 220 Ω resistor', qtyPerTeam: 1 },
      { name: 'Active buzzer', qtyPerTeam: 1 },
    ],
    pinMap: [
      { pin: 'D2', connectsTo: 'Probe A (INPUT_PULLUP); Probe B to GND', direction: 'in', signalVoltage: 5 },
      { pin: 'D3', connectsTo: 'SW-420 DO', direction: 'in', signalVoltage: 5 },
      { pin: 'D9', connectsTo: 'LED "conducts" via 220 Ω', direction: 'out', signalVoltage: 5 },
      { pin: 'D8', connectsTo: 'Active buzzer (tremor alert)', direction: 'out', signalVoltage: 5 },
    ],
    safetyChecks: [
      b('Probes test materials on the desk only. Never put probes into a wall socket or any other device.', 'تُستخدم المجسّات لاختبار المواد على الطاولة فقط. لا تضعها أبداً في مقبس الحائط أو أي جهاز آخر.'),
      ...UNO_SAFETY,
    ],
    simulation: {
      tool: 'tinkercad',
      note: b('Use a slide switch for "material" and a tilt sensor for "tremor" in Tinkercad.', 'استخدم مفتاحاً منزلقاً بدل "المادة" ومستشعر ميل بدل "الهزّة" في Tinkercad.'),
    },
    lessons: cycle({
      predict: b('Predict which of 10 materials will light the LED. Record in a table.', 'توقّع أي المواد العشر ستضيء المصباح. سجّل توقعك في جدول.'),
      simulate: b('Code: if the circuit is closed, light the LED; if vibration, sound the buzzer.', 'برمج: إذا أُغلقت الدائرة أضِئ المصباح؛ وإذا حدث اهتزاز شغّل الطنان.'),
      build: b('Test all 10 materials, then tap the desk to test the tremor alert.', 'اختبر المواد العشر، ثم انقر على الطاولة لاختبار منبّه الهزّة.'),
      reflect: b('Group materials into conductors and insulators and explain the pattern.', 'صنّف المواد إلى موصلات وعوازل ووضّح النمط.'),
    }),
    differentiation: {
      support: b('Conductor tester only.', 'فاحص الموصلات فقط.'),
      core: b('Conductor tester and tremor alert.', 'فاحص الموصلات ومنبّه الهزّة.'),
      extension: b('Count tremor pulses in 10 s to estimate shaking strength.', 'عدّ نبضات الاهتزاز خلال 10 ثوانٍ لتقدير شدة الهزّة.'),
    },
    rubricId: 'pjbl-core-4',
    status: 'reviewed',
  },

  // ----------------------------- Grade 5 -----------------------------
  {
    id: 'g5-s1-theremin',
    grade: 5,
    semester: 1,
    sequenceNo: 9,
    title: b('Digital Musical Instrument (Ultrasonic Theremin)', 'آلة موسيقية رقمية (ثيرمين بالموجات فوق الصوتية)'),
    drivingQuestion: b(
      'How can we change the pitch and volume of a sound without physically touching a musical instrument?',
      'كيف نغيّر حدّة الصوت وشدّته دون أن نلمس الآلة الموسيقية؟',
    ),
    objectives: [
      { framework: 'cambridge_0097', unit: b('Unit 2: Sound', 'الوحدة 2: الصوت'), codes: ['2.1', '2.2', '2.3'] },
    ],
    twsStrands: ALL_TWS,
    stemConcepts: b(
      'Pitch vs. frequency (tone()); volume vs. amplitude; distance measured with the speed of sound.',
      'حدّة الصوت والتردد عبر الدالة tone()؛ شدة الصوت والسعة؛ قياس المسافة باستخدام سرعة الصوت.',
    ),
    vocabulary: [b('vibration', 'اهتزاز'), b('pitch', 'حدّة الصوت'), b('frequency', 'تردد'), b('volume', 'شدة الصوت'), b('echo', 'صدى')],
    tier: 'T5_multisensor_logging',
    board: 'arduino_uno',
    software: ['Arduino IDE', 'Tinkercad Circuits'],
    components: [
      { name: 'Arduino Uno', qtyPerTeam: 1 },
      { name: 'Breadboard', qtyPerTeam: 1 },
      { name: 'HC-SR04 ultrasonic sensor', qtyPerTeam: 1 },
      { name: 'Passive buzzer', qtyPerTeam: 1 },
      { name: '10 kΩ potentiometer', qtyPerTeam: 1 },
    ],
    pinMap: [
      { pin: 'D9', connectsTo: 'HC-SR04 Trig', direction: 'out', signalVoltage: 5 },
      { pin: 'D10', connectsTo: 'HC-SR04 Echo', direction: 'in', signalVoltage: 5 },
      {
        pin: 'D8',
        connectsTo: 'Passive buzzer through the potentiometer (wired as a variable resistor)',
        direction: 'out',
        signalVoltage: 5,
        note: b(
          'tone() sets pitch only; the potentiometer in series sets volume.',
          'الدالة tone() تضبط الحدّة فقط؛ والمقاومة المتغيرة على التوالي تضبط الشدة.',
        ),
      },
    ],
    safetyChecks: [
      b('Keep buzzer volume low; agree a "quiet hands" signal to stop all sound.', 'أبقِ صوت الطنان منخفضاً؛ واتفقوا على إشارة يد لإيقاف كل الأصوات.'),
      ...UNO_SAFETY,
    ],
    simulation: {
      tool: 'tinkercad',
      note: b('Tinkercad has the HC-SR04 and a piezo: map distance to pitch with map().', 'يتضمن Tinkercad المستشعر HC-SR04 والطنان: حوّل المسافة إلى حدّة باستخدام map().'),
    },
    lessons: cycle({
      predict: b('Predict: will your hand moving closer make the note higher or lower?', 'توقّع: هل اقتراب يدك سيجعل النغمة أحدّ أم أغلظ؟'),
      simulate: b('Measure distance, then use map() to turn 5–50 cm into a pitch range.', 'قِس المسافة، ثم استخدم map() لتحويل 5–50 cm إلى مدى من الحدّة.'),
      build: b('Build the theremin, play a 3-note pattern, and record distance vs. pitch in a table.', 'ابنِ الثيرمين، اعزف نمطاً من 3 نغمات، وسجّل المسافة مقابل الحدّة في جدول.'),
      reflect: b('Explain the difference between pitch and volume using vibrations.', 'وضّح الفرق بين حدّة الصوت وشدته باستخدام مفهوم الاهتزاز.'),
    }),
    differentiation: {
      support: b('Fixed pitch steps (3 notes) instead of a smooth range.', 'درجات ثابتة (3 نغمات) بدلاً من مدى متصل.'),
      core: b('Smooth pitch with map() and volume knob.', 'حدّة متصلة باستخدام map() ومقبض للشدة.'),
      extension: b('Snap to a musical scale using an array of notes.', 'قرّب النغمة إلى سلّم موسيقي باستخدام مصفوفة نغمات.'),
    },
    rubricId: 'pjbl-core-4',
    status: 'reviewed',
  },
  {
    id: 'g5-s2-weather-pollution',
    grade: 5,
    semester: 2,
    sequenceNo: 10,
    title: b('Smart Weather & Air-Quality Watcher', 'مراقب الطقس وجودة الهواء الذكي'),
    drivingQuestion: b(
      'How can we measure local air temperature, humidity, light and air quality to predict evaporation and spot polluted air?',
      'كيف نقيس حرارة الهواء المحلي ورطوبته والضوء وجودة الهواء لنتنبأ بالتبخر ونكتشف الهواء الملوث؟',
    ),
    objectives: [
      { framework: 'cambridge_0097', unit: b('Unit 7: Seasons & Adaptation', 'الوحدة 7: الفصول والتكيّف'), codes: ['7.1', '7.4'] },
      { framework: 'cambridge_0097', unit: b('Unit 4: Water Cycle & Atmosphere', 'الوحدة 4: دورة الماء والغلاف الجوي'), codes: ['4.3', '4.4'] },
    ],
    twsStrands: ALL_TWS,
    stemConcepts: b(
      'Water-cycle variables; local climate monitoring; collecting and graphing data over a school week; a relative air-quality index.',
      'متغيرات دورة الماء؛ رصد المناخ المحلي؛ جمع البيانات وتمثيلها بيانياً على مدى أسبوع دراسي؛ مؤشر نسبي لجودة الهواء.',
    ),
    vocabulary: [b('evaporation', 'تبخر'), b('humidity', 'رطوبة'), b('pollution', 'تلوث'), b('climate', 'مناخ'), b('data', 'بيانات')],
    gulfContext: b('Dust storms (shamal), summer humidity on the coast, and evaporation from aflaj channels.', 'العواصف الترابية (الشمال)، ورطوبة الصيف على الساحل، والتبخر من قنوات الأفلاج.'),
    tier: 'T5_multisensor_logging',
    board: 'arduino_uno',
    software: ['Arduino IDE', 'Serial Plotter'],
    components: [
      { name: 'Arduino Uno', qtyPerTeam: 1 },
      { name: 'Breadboard', qtyPerTeam: 1 },
      { name: 'DHT22 sensor', qtyPerTeam: 1 },
      { name: 'Photoresistor (LDR) + 10 kΩ resistor', qtyPerTeam: 1 },
      { name: 'Rain sensor module', qtyPerTeam: 1 },
      { name: 'MQ-135 air-quality sensor module', qtyPerTeam: 1 },
      { name: '0.96" I2C OLED (or 16x2 I2C LCD)', qtyPerTeam: 1 },
    ],
    pinMap: [
      { pin: 'D2', connectsTo: 'DHT22 data', direction: 'in', signalVoltage: 5 },
      { pin: 'A0', connectsTo: 'LDR + 10 kΩ divider', direction: 'in', signalVoltage: 5 },
      { pin: 'A1', connectsTo: 'Rain sensor AO', direction: 'in', signalVoltage: 5 },
      {
        pin: 'A2',
        connectsTo: 'MQ-135 AO',
        direction: 'in',
        signalVoltage: 5,
        note: b(
          'Relative index only (not calibrated ppm). Needs a few minutes of warm-up.',
          'مؤشر نسبي فقط وليس قياساً معايراً بوحدة ppm. يحتاج بضع دقائق للإحماء.',
        ),
      },
      { pin: 'A4 / A5', connectsTo: 'OLED SDA / SCL', direction: 'bus', signalVoltage: 5 },
    ],
    safetyChecks: [
      b('The MQ-135 heater gets hot: mount it so no one touches it.', 'سخّان MQ-135 يسخن: ثبّته بحيث لا يلمسه أحد.'),
      b('Outdoor station sits under a shade, away from water taps.', 'توضع المحطة الخارجية تحت مظلة بعيداً عن صنابير الماء.'),
      ...UNO_SAFETY,
    ],
    simulation: {
      tool: 'tinkercad',
      note: b('Prototype the DHT/LDR logic and display in the simulator; the MQ-135 is tested on hardware.', 'جرّب منطق DHT/LDR والشاشة في المحاكي؛ ويُختبر MQ-135 على الجهاز الحقيقي.'),
    },
    lessons: cycle({
      predict: b('Predict which day of the week will have the most evaporation, and why.', 'توقّع أي يوم في الأسبوع سيشهد أكبر تبخر، ولماذا.'),
      simulate: b('Combine two sensors and print both values on one display line.', 'ادمج مستشعرين واطبع قيمتيهما على سطر واحد في الشاشة.'),
      build: b('Run the station for a school week; graph temperature, humidity and air quality.', 'شغّل المحطة أسبوعاً دراسياً؛ ومثّل الحرارة والرطوبة وجودة الهواء بيانياً.'),
      reflect: b('Use your graphs to explain one water-cycle link and one pollution event.', 'استخدم رسومك لتوضيح علاقة واحدة بدورة الماء وحدث تلوث واحد.'),
    }),
    differentiation: {
      support: b('DHT22 + display only.', 'DHT22 والشاشة فقط.'),
      core: b('All four sensors with daily readings.', 'المستشعرات الأربعة بقراءات يومية.'),
      extension: b('Log readings every 10 minutes and calculate daily averages.', 'سجّل القراءات كل 10 دقائق واحسب المتوسط اليومي.'),
    },
    rubricId: 'pjbl-core-4',
    status: 'reviewed',
  },

  // ----------------------------- Grade 6 -----------------------------
  {
    id: 'g6-s1-smart-soil',
    grade: 6,
    semester: 1,
    sequenceNo: 11,
    title: b('Wi-Fi Smart Soil & Compost Station', 'محطة التربة والسماد الذكية عبر Wi-Fi'),
    drivingQuestion: b(
      'How can farmers monitor soil moisture and temperature from their phones to choose the best soil for crops?',
      'كيف يراقب المزارعون رطوبة التربة وحرارتها من هواتفهم لاختيار أفضل تربة للمحاصيل؟',
    ),
    objectives: [
      { framework: 'cambridge_0097', unit: b('Unit 2: Material Properties', 'الوحدة 2: خصائص المواد'), codes: ['2.1', '2.3', '2.8'] },
      { framework: 'cambridge_0097', unit: b('Unit 3: Soil', 'الوحدة 3: التربة'), codes: ['3.3', '3.4'] },
    ],
    twsStrands: ALL_TWS,
    stemConcepts: b(
      '3.3V vs. 5V hardware safety; soil composition (clay, sand, organic matter) and water retention; IoT telemetry.',
      'سلامة الأجهزة بين 3.3V و5V؛ تركيب التربة (طين، رمل، مواد عضوية) واحتفاظها بالماء؛ إرسال البيانات عبر إنترنت الأشياء.',
    ),
    vocabulary: [b('soil', 'تربة'), b('clay', 'طين'), b('sand', 'رمل'), b('compost', 'سماد عضوي'), b('wireless network', 'الشبكة اللاسلكية'), b('dashboard', 'لوحة متابعة')],
    gulfContext: b('Date farms and greenhouse agriculture in Al Batinah, where water is scarce.', 'مزارع النخيل والزراعة المحمية في الباطنة حيث المياه شحيحة.'),
    tier: 'T6_esp32_iot',
    board: 'esp32_devkit',
    software: ['Wokwi', 'Arduino IDE (ESP32 core)', 'Blynk or Adafruit IO'],
    components: [
      { name: 'ESP32 DevKit', qtyPerTeam: 1 },
      { name: 'Breadboard', qtyPerTeam: 1 },
      { name: 'Capacitive soil moisture sensor v1.2', qtyPerTeam: 1 },
      { name: 'DS18B20 waterproof probe + 4.7 kΩ resistor', qtyPerTeam: 1 },
      { name: '0.96" SSD1306 I2C OLED', qtyPerTeam: 1 },
      { name: 'Soil samples: clay, sand, compost', qtyPerTeam: 3 },
    ],
    pinMap: [
      { pin: 'GPIO34', connectsTo: 'Capacitive soil sensor AOUT (sensor powered at 3.3V)', direction: 'in', signalVoltage: 3.3 },
      { pin: 'GPIO4', connectsTo: 'DS18B20 data (4.7 kΩ pull-up to 3.3V)', direction: 'in', signalVoltage: 3.3 },
      { pin: 'GPIO21 / GPIO22', connectsTo: 'OLED SDA / SCL (OLED powered at 3.3V)', direction: 'bus', signalVoltage: 3.3 },
      { pin: '3V3 / GND', connectsTo: 'Sensor and OLED power', direction: 'power', signalVoltage: 3.3 },
    ],
    safetyChecks: [...ESP32_SAFETY, b('Wash hands after handling soil and compost.', 'اغسل يديك بعد التعامل مع التربة والسماد.')],
    simulation: {
      tool: 'wokwi',
      note: b('Wokwi simulates ESP32 Wi-Fi: test the dashboard upload before touching hardware.', 'يحاكي Wokwi اتصال Wi-Fi في ESP32: اختبر الإرسال إلى لوحة المتابعة قبل لمس الجهاز.'),
    },
    lessons: cycle({
      predict: b('Rank clay, sand and compost by how long they will stay wet.', 'رتّب الطين والرمل والسماد حسب مدة احتفاظها بالرطوبة.'),
      simulate: b('In Wokwi, read a sensor on GPIO34 and send it to a cloud dashboard.', 'في Wokwi، اقرأ مستشعراً على GPIO34 وأرسل القيمة إلى لوحة متابعة سحابية.'),
      build: b('Water three soil samples equally and track moisture from your phone for 3 days.', 'اسقِ عيّنات التربة الثلاث بالتساوي وتابع رطوبتها من هاتفك 3 أيام.'),
      reflect: b('Recommend the best soil for a date farm and support it with your data.', 'أوصِ بأفضل تربة لمزرعة نخيل وادعم توصيتك ببياناتك.'),
    }),
    differentiation: {
      support: b('OLED display only, no cloud.', 'العرض على الشاشة فقط دون سحابة.'),
      core: b('Live phone dashboard with two sensors.', 'لوحة متابعة حية على الهاتف بمستشعرين.'),
      extension: b('Send a phone alert when soil drops below a threshold.', 'أرسل تنبيهاً إلى الهاتف عندما تنخفض رطوبة التربة عن حدّ معيّن.'),
    },
    rubricId: 'pjbl-core-4',
    status: 'reviewed',
  },
  {
    id: 'g6-s2-energy-dashboard',
    grade: 6,
    semester: 2,
    sequenceNo: 12,
    title: b('Smart Classroom Energy Dashboard', 'لوحة الطاقة الذكية للصف'),
    drivingQuestion: b(
      'How can we design a parallel lighting and buzzer system that we can monitor and switch off remotely over Wi-Fi?',
      'كيف نصمم نظام إضاءة وطنان على التوازي نراقبه ونطفئه عن بُعد عبر Wi-Fi؟',
    ),
    objectives: [
      { framework: 'cambridge_0097', unit: b('Unit 5: Forces & Electricity', 'الوحدة 5: القوى والكهرباء'), codes: ['5.6', '5.7'] },
      { framework: 'cambridge_0097', unit: b('Unit 6: Light', 'الوحدة 6: الضوء'), codes: ['6.1', '6.2'] },
    ],
    twsStrands: ALL_TWS,
    stemConcepts: b(
      'Circuit symbols and schematics; lamp brightness in series vs. parallel; hosting a local Wi-Fi web dashboard.',
      'رموز الدوائر والمخططات؛ سطوع المصابيح على التوالي مقابل التوازي؛ تشغيل لوحة تحكم ويب محلية عبر Wi-Fi.',
    ),
    vocabulary: [b('series', 'توالٍ'), b('parallel', 'توازٍ'), b('circuit symbol', 'رمز الدائرة'), b('relay', 'مُرحِّل'), b('web server', 'خادم ويب')],
    gulfContext: b('Classroom AC and lights left on after school: a large share of Gulf electricity use.', 'المكيّفات والإضاءة التي تبقى مشغّلة بعد الدوام: جزء كبير من استهلاك الكهرباء في الخليج.'),
    tier: 'T6_esp32_iot',
    board: 'esp32_devkit',
    software: ['Wokwi', 'Arduino IDE (ESP32 core)', 'ESP32 WebServer library'],
    components: [
      { name: 'ESP32 DevKit', qtyPerTeam: 1 },
      { name: 'Breadboard', qtyPerTeam: 1 },
      { name: 'LED + 220 Ω resistor', qtyPerTeam: 3 },
      { name: 'Active buzzer (3.3V type)', qtyPerTeam: 1 },
      { name: 'Photoresistor (LDR) + 10 kΩ resistor', qtyPerTeam: 1 },
      { name: '1-channel relay module, 3.3V-trigger compatible', qtyPerTeam: 1 },
      { name: '5V LED strip or lamp (low-voltage load)', qtyPerTeam: 1 },
    ],
    pinMap: [
      { pin: 'GPIO25 / 26 / 27', connectsTo: 'Three LEDs (parallel branch test) via 220 Ω', direction: 'out', signalVoltage: 3.3 },
      { pin: 'GPIO14', connectsTo: 'Active buzzer', direction: 'out', signalVoltage: 3.3 },
      { pin: 'GPIO34', connectsTo: 'LDR + 10 kΩ divider from 3.3V', direction: 'in', signalVoltage: 3.3 },
      {
        pin: 'GPIO23',
        connectsTo: 'Relay IN (relay VCC from VIN 5V); relay switches the 5V LED strip',
        direction: 'out',
        signalVoltage: 3.3,
        note: b('Low-voltage loads only. No mains (240V) wiring in class.', 'أحمال منخفضة الجهد فقط. لا توصيلات بكهرباء المنازل ذات الجهد 240V في الصف.'),
      },
    ],
    safetyChecks: [
      b('The relay switches only the 5V LED strip. Mains (240V) is never connected in class.', 'يتحكم المُرحِّل في شريط LED بجهد 5V فقط. لا تُوصل كهرباء المنازل ذات الجهد 240V في الصف أبداً.'),
      ...ESP32_SAFETY,
    ],
    simulation: {
      tool: 'wokwi',
      note: b('Wokwi runs the ESP32 web server; open the dashboard page in the simulator browser.', 'يشغّل Wokwi خادم الويب في ESP32؛ افتح صفحة لوحة التحكم في متصفح المحاكي.'),
    },
    lessons: cycle({
      predict: b('Predict: will three LEDs be brighter in series or in parallel? Draw both schematics.', 'توقّع: هل تكون المصابيح الثلاثة أسطع على التوالي أم على التوازي؟ ارسم المخططين.'),
      simulate: b('Host a web page on the ESP32 in Wokwi with ON/OFF buttons for each branch.', 'شغّل صفحة ويب على ESP32 في Wokwi بأزرار تشغيل/إيقاف لكل فرع.'),
      build: b('Build the parallel board, compare brightness with series, control it from a phone.', 'ابنِ لوحة التوازي، قارن السطوع بالتوالي، وتحكّم بها من الهاتف.'),
      reflect: b('Propose an energy rule for your classroom using your dashboard data.', 'اقترح قاعدة لتوفير الطاقة في صفك مستعيناً ببيانات لوحتك.'),
    }),
    differentiation: {
      support: b('Parallel LEDs with a physical switch per branch.', 'مصابيح على التوازي مع مفتاح لكل فرع.'),
      core: b('Wi-Fi web dashboard controlling each branch.', 'لوحة ويب عبر Wi-Fi تتحكم في كل فرع.'),
      extension: b('Auto-off when the LDR shows the room is bright enough.', 'إطفاء تلقائي عندما يُظهر المستشعر أن إضاءة الغرفة كافية.'),
    },
    rubricId: 'pjbl-core-4',
    status: 'reviewed',
  },
];

export function getProjectsForGrade(grade: number): CurriculumProject[] {
  return K12_PROJECTS.filter((p) => p.grade === grade).sort((a, b2) => a.semester - b2.semester);
}

export function getRubric(id: string): Rubric | undefined {
  return RUBRICS.find((r) => r.id === id);
}
