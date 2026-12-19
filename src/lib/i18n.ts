import type { BilingualText, Language } from '../types';

export function t(text: BilingualText, lang: Language): string {
  return lang === 'ar' ? text.ar : text.en;
}

export const UI_STRINGS = {
  brand: {
    en: 'Arab Gulf STEM Lab',
    ar: 'مختبر STEM للخليج العربي',
  },
  shortBrand: {
    en: 'Arab Gulf STEM Lab',
    ar: 'مختبر STEM الخليجي',
  },
  nav: {
    home: { en: 'Home & Mentor', ar: 'الرئيسية وعن المدرب' },
    studio: { en: 'Curriculum Studio', ar: 'استوديو المناهج' },
    tracks: { en: 'Learning Tracks', ar: 'المسارات التعليمية' },
    lab: { en: 'PRIMM Lab', ar: 'المختبر التفاعلي' },
    projects: { en: 'Gulf Projects', ar: 'مشاريع الخليج' },
    cv: { en: 'Mentor CV & Portfolio', ar: 'السيرة الذاتية والإنجازات' },
    reference: { en: 'Reference', ar: 'الموسوعة والدعم' },
    supervisor: { en: 'Supervisor', ar: 'لوحة المشرف' },
  },
  header: {
    switchLang: { en: 'العربية', ar: 'English' },
    lightMode: { en: 'Switch to light theme', ar: 'التبديل إلى الوضع الفاتح' },
    darkMode: { en: 'Switch to dark theme', ar: 'التبديل إلى الوضع الداكن' },
    openReference: { en: 'Quick Reference', ar: 'الموسوعة السريعة' },
    menu: { en: 'Toggle navigation menu', ar: 'فتح قائمة التنقل' },
  },
  path: {
    kicker: {
      en: 'Grades 10–12 · Self-Directed Hardware & IoT Mastery',
      ar: 'الصفوف 10–12 · إتقان ذاتي للإلكترونيات والروبوتات وإنترنت الأشياء',
    },
    headline: {
      en: 'Master embedded engineering from 5V Arduino circuits to Gulf IoT capstones',
      ar: 'أتقن هندسة الأنظمة المدمجة من دوائر Arduino 5V إلى مشاريع إنترنت الأشياء الخليجية',
    },
    subtitle: {
      en: 'Learn independently with our structured PRIMM workbench, live virtual schematics, and bilingual technical documentation.',
      ar: 'تعلّم ذاتياً دون الحاجة لمعلم عبر مختبر PRIMM التفاعلي، والمحاكاة الحية للدوائر، والموسوعة التقنية ثنائية اللغة.',
    },
    ctaPrimary: {
      en: 'Open Level 1 Interactive Lab',
      ar: 'افتح المختبر التفاعلي للمستوى الأول',
    },
    ctaSecondary: {
      en: 'Explore Gulf Projects',
      ar: 'استكشف مشاريع الخليج',
    },
    roadmapTitle: {
      en: 'Four-Level Mastery Roadmap',
      ar: 'خريطة الإتقان ذات المستويات الأربعة',
    },
    activeLab: { en: 'Interactive Lab Ready', ar: 'مختبر تفاعلي جاهز' },
    completed: { en: 'Completed', ar: 'مكتمل' },
    upcoming: { en: 'Planned Module', ar: 'وحدة قادمة' },
    launchLesson: { en: 'Launch PRIMM Lab', ar: 'ابدأ مختبر PRIMM' },
    studioProgress: { en: 'Studio Mastery Overview', ar: 'ملخص تقدمك الهندسي' },
    primmStagesDone: { en: 'PRIMM Stages', ar: 'مراحل PRIMM' },
    badgesEarned: { en: 'Competence Badges', ar: 'شارات الكفاءة' },
    notebooksSaved: { en: 'Lab Notebooks', ar: 'دفاتر المختبر' },
    avgCtMastery: { en: 'CT Skill Average', ar: 'متوسط التفكير الحاسوبي' },
  },
  lab: {
    lessonCode: { en: 'Level 1 · Lesson L1.2', ar: 'المستوى 1 · الدرس L1.2' },
    lessonTitle: {
      en: 'Smart Light-Adaptive Lamp',
      ar: 'مصباح ذكي متكيف مع الإضاءة',
    },
    hardwareLine: {
      en: 'Arduino Uno · LDR + 10kΩ Divider · PWM LED (~D9)',
      ar: 'Arduino Uno · مقسم LDR + 10kΩ · مصباح PWM (~D9)',
    },
    stages: {
      predict: { en: '1. Predict', ar: '1. توقّع' },
      run: { en: '2. Run', ar: '2. شغّل' },
      investigate: { en: '3. Investigate', ar: '3. استكشف' },
      modify: { en: '4. Modify', ar: '4. عدّل' },
      make: { en: '5. Make', ar: '5. اصنع' },
    },
    lockedHint: {
      en: 'Submit your Predict quiz first to unlock the live simulator.',
      ar: 'أجب عن اختبار التوقّع أولاً لفتح المحاكي التفاعلي وبقية المراحل.',
    },
    submitPredict: { en: 'Submit Predictions & Unlock Lab', ar: 'تأكيد التوقعات وفتح المختبر' },
    predictAllRequired: {
      en: 'Select an answer for all 3 questions before submitting.',
      ar: 'يرجى اختيار إجابة لجميع الأسئلة الثلاثة قبل التأكيد.',
    },
    predictResult: {
      en: 'Predictions Recorded',
      ar: 'تم تسجيل توقعاتك',
    },
    continueToRun: { en: 'Proceed to Run Simulator', ar: 'الانتقال إلى مرحلة التشغيل' },
    continueToInvestigate: { en: 'Mark Run Observed & Investigate', ar: 'تأكيد الملاحظة والانتقال للاستكشاف' },
    continueToModify: { en: 'Proceed to Modify Challenge', ar: 'الانتقال إلى تحدي التعديل' },
    continueToMake: { en: 'Proceed to Make & Rubric', ar: 'الانتقال إلى التوثيق والتقييم' },
    runGuideTitle: {
      en: 'Operate the Virtual Circuit',
      ar: 'تشغيل الدائرة الافتراضية ومراقبة الإشارات',
    },
    runGuideBody: {
      en: 'Drag the ambient light slider from pitch darkness (0%) to bright Gulf daylight (100%). Observe how the LDR voltage divider shifts A0 and how hardware PWM on ~D9 dims the LED.',
      ar: 'حرّك منزلق الإضاءة المحيطة من الظلام التام (0%) إلى ضوء النهار الساطع (100%). راقب كيف يغيّر مقسم الجهد قراءة A0 وكيف تعتم إشارة PWM على ~D9 المصباح.',
    },
    lightSliderLabel: { en: 'Ambient Room Light', ar: 'شدة الإضاءة المحيطة' },
    serialMonitor: { en: 'Serial Monitor (9600 baud)', ar: 'شاشة الاتصال التسلسلي (9600 baud)' },
    clearSerial: { en: 'Clear Log', ar: 'مسح السجل' },
    pauseSim: { en: 'Pause', ar: 'إيقاف مؤقت' },
    resumeSim: { en: 'Resume', ar: 'استئناف' },
    investigateTitle: {
      en: 'Annotated Code Hotspots',
      ar: 'استكشاف الشيفرة عبر النقاط التفاعلية',
    },
    investigateBody: {
      en: 'Click any highlighted block in the C++ sketch to inspect its electrical physics, pin mapping, and control logic.',
      ar: 'انقر على أي مقطع مميز في شيفرة C++ لاستكشاف الفيزياء الكهربائية وربط المنافذ ومنطق التحكم.',
    },
    modifyTitle: {
      en: 'C++ Engineering Challenge: Corridor Nightlight',
      ar: 'تحدي التعديل بلغة C++: وضع الإضاءة الليلية للممرات',
    },
    modifyBody: {
      en: 'Update the sketch so school corridors activate dimming earlier (DARK_THRESHOLD 550–700), maintain a low safety glow (MIN_PWM 25–60) even in bright light, and print "MODE=" in Serial Monitor.',
      ar: 'عدّل الشيفرة بحيث يبدأ تعتيم الممرات أبكر (DARK_THRESHOLD بين 550 و 700)، ويبقي إضاءة أمان خافتة (MIN_PWM بين 25 و 60)، ويطبع وسم "MODE=" في شاشة الاتصال التسلسلي.',
    },
    runAndVerify: { en: 'Run & Verify Code', ar: 'تشغيل والتحقق من الشيفرة' },
    resetStarter: { en: 'Reset Code', ar: 'إعادة الشيفرة' },
    applyHint: { en: 'Insert Solution Pattern', ar: 'إدراج نمط الحل المرجعي' },
    makeTitle: {
      en: 'Digital Engineering Lab Notebook & Self-Assessment',
      ar: 'دفتر المختبر الهندسي الرقمي والتقييم الذاتي',
    },
    makeBody: {
      en: 'Document your engineering hypothesis, empirical Serial Monitor readings, and reflection, then score your work on the 4-level rubric to earn your competence badge.',
      ar: 'وثّق فرضيتك الهندسية وقراءات Serial Monitor وتأملك، ثم قيّم عملك وفق سلم التقييم رباعي المستويات للحصول على شارة الكفاءة.',
    },
    notebookTitleLabel: { en: 'Experiment Title', ar: 'عنوان التجربة الهندسية' },
    hypothesisLabel: { en: 'Engineering Hypothesis', ar: 'الفرضية الهندسية' },
    observationsLabel: { en: 'Measured Observations (ADC, Voltage, PWM)', ar: 'الملاحظات والقياسات الفعلية (ADC، الجهد، PWM)' },
    reflectionLabel: { en: 'Reflection & Next Iteration', ar: 'التأمل الهندسي والتطوير القادم' },
    rubricHeading: { en: '4-Level Self-Assessment Rubric', ar: 'سلم التقييم الذاتي رباعي المستويات' },
    saveNotebook: { en: 'Save Lab Notebook to Portfolio', ar: 'حفظ دفتر المختبر في ملفي' },
    savedSuccess: {
      en: 'Lab Notebook saved and Adaptive PWM Lighting Engineer badge unlocked.',
      ar: 'تم حفظ دفتر المختبر ومنحك شارة مهندس الإضاءة الذكية بـ PWM.',
    },
    resetLesson: { en: 'Reset Lesson', ar: 'إعادة الدرس' },
  },
  projects: {
    title: { en: 'Gulf PBL Project Studio', ar: 'استوديو مشاريع الخليج التطبيقية' },
    subtitle: {
      en: 'Osama Al-Sharif’s Signature Series for Grades 10–12 plus real-world hardware and IoT blueprints across Levels 1–4 — safe pinout tables, C++ and Python code, physics focus, hardware reality checks, and 4-level rubrics.',
      ar: 'سلسلة مشاريع أسامة الشريف المميزة للصفوف 10–12 إضافة إلى مخططات هندسية للعتاد وإنترنت الأشياء عبر المستويات 1–4 — جداول توصيل آمنة وشيفرات C++ و Python ومحور فيزيائي وتحذيرات عتادية وسلم تقييم رباعي.',
    },
    allLevels: { en: 'All Levels', ar: 'جميع المستويات' },
    categories: {
      all: { en: 'All Tracks', ar: 'جميع المسارات' },
      water: { en: 'Water', ar: 'المياه' },
      solar: { en: 'Solar Energy', ar: 'الطاقة الشمسية' },
      agriculture: { en: 'Smart Agriculture', ar: 'الزراعة الذكية' },
      cooling: { en: 'Smart Cooling', ar: 'التبريد الذكي' },
      robotics: { en: 'Robotics', ar: 'الروبوتات' },
    },
    inspectBrief: { en: 'Open Engineering Brief', ar: 'فتح الملف الهندسي' },
    bookmark: { en: 'Save', ar: 'حفظ' },
    bookmarked: { en: 'Saved', ar: 'محفوظ' },
    gulfProblem: { en: 'Gulf Real-World Problem', ar: 'التحدي الواقعي في الخليج' },
    bom: { en: 'Required Components', ar: 'المكونات المطلوبة (BOM)' },
    wiring: { en: 'Safe Pinout Wiring Table', ar: 'جدول التوصيل الآمن للمنافذ' },
    starterCode: { en: 'Starter C++ Code', ar: 'شيفرة البداية بلغة C++' },
    realityChecks: { en: 'Hardware Reality Check Warnings', ar: 'تحذيرات الواقع العتادي والسلامة' },
    rubric: { en: '4-Level Engineering Rubric', ar: 'سلم التقييم الهندسي رباعي المستويات' },
    copyCode: { en: 'Copy Code', ar: 'نسخ الشيفرة' },
    copied: { en: 'Copied', ar: 'تم النسخ' },
    close: { en: 'Close', ar: 'إغلاق' },
  },
  reference: {
    title: { en: 'Component Encyclopedia, Diagnostics & IoT Security', ar: 'موسوعة المكونات وتشخيص الأعطال وأمن إنترنت الأشياء' },
    subtitle: {
      en: 'Safe 5V vs. 3.3V hardware encyclopedia, bilingual glossary, symptom-to-fix diagnostic tool, and pre-deployment OWASP IoT security checklist.',
      ar: 'موسوعة المكونات وقواعد الجهد 5V مقابل 3.3V، المعجم الثنائي، أداة تشخيص الأعطال، وقائمة فحص أمان OWASP IoT قبل النشر.',
    },
    tabs: {
      encyclopedia: { en: 'Lab & Component Encyclopedia', ar: 'موسوعة المكونات وسلامة المختبر' },
      components: { en: 'Quick Specs (12 Parts)', ar: 'المواصفات السريعة (12 مكوناً)' },
      glossary: { en: 'Bilingual Glossary', ar: 'المعجم الثنائي' },
      troubleshooting: { en: 'Diagnostic Tool', ar: 'تشخيص الأعطال' },
      security: { en: 'OWASP IoT Checklist', ar: 'قائمة أمن OWASP IoT' },
    },
    searchPlaceholder: {
      en: 'Search pins, parts, or symptoms (ADC2, NaN)...',
      ar: 'ابحث في المنافذ والمكونات والأعطال (ADC2, NaN)...',
    },
    symptom: { en: 'Symptom', ar: 'الأعراض' },
    cause: { en: 'Root Cause', ar: 'السبب الجذري' },
    fix: { en: 'Verified Fix', ar: 'الحل الهندسي' },
    domainAll: { en: 'All Diagnostics', ar: 'جميع الأعطال' },
    domainHardware: { en: 'Hardware', ar: 'عتاد' },
    domainCode: { en: 'Code', ar: 'برمجة' },
    domainEsp32: { en: 'ESP32 / IoT', ar: 'ESP32 وإنترنت الأشياء' },
  },
  portfolio: {
    title: { en: 'Student Engineering Portfolio', ar: 'ملف الطالب والإنجازات الهندسية' },
    subtitle: {
      en: 'Track mastery across 12 Computational Thinking skills, earned competence badges, and documented Engineering Lab Notebooks.',
      ar: 'تتبّع إتقانك في 12 مهارة للتفكير الحاسوبي، وشارات الكفاءة المكتسبة، ودفاتر المختبر الهندسي المحفوظة.',
    },
    ctHeading: {
      en: '12 Computational Thinking Skills',
      ar: 'مهارات التفكير الحاسوبي الـ 12',
    },
    badgesHeading: {
      en: 'Earned Competence Badges',
      ar: 'شارات الكفاءة الهندسية',
    },
    notebooksHeading: {
      en: 'Saved Engineering Lab Notebooks',
      ar: 'دفاتر المختبر الهندسي المحفوظة',
    },
    earned: { en: 'Earned', ar: 'مكتسبة' },
    locked: { en: 'In Progress', ar: 'قيد الإنجاز' },
    deleteNotebook: { en: 'Delete entry', ar: 'حذف الدفتر' },
    emptyNotebooks: {
      en: 'No notebooks saved yet. Complete the Make stage in the Interactive Lab to record your first engineering experiment.',
      ar: 'لا توجد دفاتر محفوظة بعد. أكمل مرحلة "اصنع" في المختبر التفاعلي لتوثيق أول تجربة هندسية لك.',
    },
  },
};
