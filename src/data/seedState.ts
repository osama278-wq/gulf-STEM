import { MODIFY_STARTER_CODE } from '../lib/circuitSim';
import type { StudioState } from '../types';

export function createInitialStudioState(): StudioState {
  return {
    studentName: {
      en: 'Tariq Al-Mansoori',
      ar: 'طارق المنصوري',
    },
    grade: {
      en: 'Grade 11 · Applied Engineering Track',
      ar: 'الصف الحادي عشر · مسار الهندسة التطبيقية',
    },
    primm: {
      predictSubmitted: false,
      predictAnswers: {},
      predictScore: 0,
      predictAttempts: 0,
      predictFailedAttempts: 0,
      runCompleted: false,
      investigateVisitedIds: [],
      investigateCompleted: false,
      modifyCode: MODIFY_STARTER_CODE,
      modifyPassed: false,
      makeCompleted: false,
    },
    ctSkills: [
      {
        id: 'decomposition',
        name: { en: 'Problem Decomposition', ar: 'تفكيك المشكلات' },
        category: { en: 'Analysis', ar: 'التحليل' },
        mastery: 78,
      },
      {
        id: 'pattern_recognition',
        name: { en: 'Pattern Recognition', ar: 'التعرف على الأنماط' },
        category: { en: 'Analysis', ar: 'التحليل' },
        mastery: 72,
      },
      {
        id: 'abstraction',
        name: { en: 'System Abstraction', ar: 'التجريد الهندسي' },
        category: { en: 'Design', ar: 'التصميم' },
        mastery: 65,
      },
      {
        id: 'algorithmic_thinking',
        name: { en: 'Algorithmic Thinking', ar: 'التفكير الخوارزمي' },
        category: { en: 'Logic', ar: 'المنطق' },
        mastery: 80,
      },
      {
        id: 'modularity',
        name: { en: 'Modular Architecture', ar: 'البنية المعيارية' },
        category: { en: 'Design', ar: 'التصميم' },
        mastery: 58,
      },
      {
        id: 'debugging',
        name: { en: 'Systematic Debugging', ar: 'تصحيح الأخطاء المنهجي' },
        category: { en: 'Verification', ar: 'التحقق' },
        mastery: 70,
      },
      {
        id: 'simulation',
        name: { en: 'Simulation Modeling', ar: 'النمذجة والمحاكاة' },
        category: { en: 'Analysis', ar: 'التحليل' },
        mastery: 64,
      },
      {
        id: 'control_logic',
        name: { en: 'Feedback Control Logic', ar: 'منطق التحكم التغذوي' },
        category: { en: 'Logic', ar: 'المنطق' },
        mastery: 68,
      },
      {
        id: 'data_representation',
        name: { en: 'Signal & ADC Scaling', ar: 'تمثيل الإشارات و ADC' },
        category: { en: 'Data', ar: 'البيانات' },
        mastery: 62,
      },
      {
        id: 'hw_sw_interface',
        name: { en: 'Hardware–Software Interfacing', ar: 'ربط العتاد بالبرمجيات' },
        category: { en: 'Hardware', ar: 'العتاد' },
        mastery: 74,
      },
      {
        id: 'calibration',
        name: { en: 'Sensor Calibration', ar: 'معايرة المستشعرات' },
        category: { en: 'Verification', ar: 'التحقق' },
        mastery: 55,
      },
      {
        id: 'iterative_testing',
        name: { en: 'Iterative Testing & Rubrics', ar: 'الاختبار التكراري والتقييم' },
        category: { en: 'Verification', ar: 'التحقق' },
        mastery: 60,
      },
    ],
    badges: [
      {
        id: 'ohms_law_foundations',
        title: { en: 'Circuit Safety & Ohm’s Law', ar: 'سلامة الدوائر وقانون أوم' },
        criteria: {
          en: 'Verified current-limiting resistors and 5V/GND rails on breadboard circuits.',
          ar: 'التحقق من مقاومات تحديد التيار وخطوط 5V و GND على لوحة التجارب.',
        },
        level: 1,
        earned: true,
        earnedAt: '2026-11-18',
      },
      {
        id: 'adaptive_lighting_engineer',
        title: { en: 'Adaptive PWM Lighting Engineer', ar: 'مهندس الإضاءة الذكية بـ PWM' },
        criteria: {
          en: 'Complete all 5 PRIMM stages and submit a Lab Notebook for the Smart Light-Adaptive Lamp.',
          ar: 'إتمام مراحل PRIMM الخمس وحفظ دفتر مختبر هندسي لمشروع المصباح الذكي.',
        },
        level: 1,
        earned: false,
      },
      {
        id: 'serial_diagnostician',
        title: { en: 'Serial Telemetry Diagnostician', ar: 'محلل بيانات الاتصال التسلسلي' },
        criteria: {
          en: 'Pass the PRIMM Modify challenge with structured Serial Monitor telemetry.',
          ar: 'اجتياز تحدي التعديل مع طباعة بيانات تشخيصية منظمة عبر Serial Monitor.',
        },
        level: 1,
        earned: false,
      },
      {
        id: 'actuator_control',
        title: { en: 'Servo & Sensor Integrator', ar: 'مكامل المحركات والمستشعرات' },
        criteria: {
          en: 'Combine ultrasonic ranging and closed-loop actuator control in Level 2.',
          ar: 'دمج مستشعر الموجات فوق الصوتية مع التحكم المغلق بالمحركات في المستوى الثاني.',
        },
        level: 2,
        earned: false,
      },
      {
        id: 'esp32_3v3_architect',
        title: { en: '3.3V ESP32 & MQTT Architect', ar: 'مهندس ESP32 بجهد 3.3V و MQTT' },
        criteria: {
          en: 'Build a level-shifted ESP32 telemetry node publishing JSON payloads over Wi-Fi.',
          ar: 'بناء عقدة استشعار ESP32 متوافقة مع 3.3V لإرسال بيانات JSON عبر Wi-Fi.',
        },
        level: 3,
        earned: false,
      },
      {
        id: 'gulf_sustainability_capstone',
        title: { en: 'Gulf Sustainability Innovator', ar: 'مبتكر الاستدامة الخليجي' },
        criteria: {
          en: 'Deliver a full capstone prototype targeting Gulf water, solar, or cooling resilience.',
          ar: 'تقديم نموذج مشروع تخرج متكامل لخدمة استدامة المياه أو الطاقة أو التبريد في الخليج.',
        },
        level: 4,
        earned: false,
      },
      {
        id: 'verified_real_silicon',
        title: { en: 'Verified on Real Silicon', ar: 'موثّق على العتاد الحقيقي' },
        criteria: {
          en: 'Stream live WebSerial telemetry from a physical Arduino Uno or ESP32 crossing real sensor thresholds.',
          ar: 'بث قراءات WebSerial حية من لوحة Arduino Uno أو ESP32 فعلية تتجاوز عتبات المستشعر الحقيقية.',
        },
        level: 2,
        earned: false,
      },
    ],
    notebooks: [
      {
        id: 'nb-seed-1',
        lessonId: 'L1-01',
        title: 'LED Current-Limiting Resistor Verification (220Ω vs 1kΩ)',
        hypothesis:
          'Using a 220Ω resistor on a 5V Arduino Uno digital pin will limit a 2.0V LED to ~13.6 mA, well within the 20 mA safe continuous limit per GPIO pin.',
        observations:
          'Measured V_resistor = 2.98V across 220Ω yielding 13.5 mA. Swapping to 1kΩ dropped current to 3.0 mA and visibly dimmed the indicator.',
        reflection:
          'Always verify resistor color bands before energizing the 5V rail. Next step: replace static HIGH/LOW output with analogWrite() PWM dimming.',
        rubricScores: {
          circuit: 4,
          code: 3,
          testing: 4,
          reflection: 3,
        },
        totalScore: 14,
        maxScore: 16,
        createdAt: '2026-11-24T10:15:00.000Z',
      },
    ],
    bookmarkedProjectIds: ['proj-l4-solar-wiper', 'proj-l4-falaj-irrigation'],
    securityChecklistIds: ['owasp-1', 'owasp-4'],
    safetyAlerts: [],
    mentorTier3Count: 0,
    verifiedHardwareModules: [],
    wiringChecksPassed: [],
  };
}
