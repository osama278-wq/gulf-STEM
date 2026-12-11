/**
 * GCC Curriculum Standards Matrix mapping all 13 syllabus modules (ACADEMY_TRACKS)
 * and all 21 Gulf PBL blueprints (GULF_PROJECTS) to:
 * - Oman Ministry of Education (Grades 10–12 Physics & ICT)
 * - UAE Ministry of Education (Design & Technology / Computer Science)
 * - Saudi Ministry of Education (Digital Technology & Applied Physics)
 * - Arab Embedded Systems Competition Judging Rubrics
 */
import type { BilingualText, GccCurriculumTag, GccStandardCode, GulfProject } from '../types';

export const GCC_STANDARD_FRAMEWORKS: Record<
  GccStandardCode,
  { short: BilingualText; full: BilingualText }
> = {
  OMAN_MOE: {
    short: { en: 'Oman MoE', ar: 'منهج عُمان' },
    full: {
      en: 'Oman Ministry of Education (Grades 10–12 Physics & ICT)',
      ar: 'وزارة التربية والتعليم العُمانية (فيزياء وتقنية المعلومات 10–12)',
    },
  },
  UAE_MOE: {
    short: { en: 'UAE MoE', ar: 'منهج الإمارات' },
    full: {
      en: 'UAE Ministry of Education (Computer Science & STEM Engineering)',
      ar: 'وزارة التربية والتعليم الإماراتية (علوم الحاسوب وهندسة STEM)',
    },
  },
  SAUDI_MOE: {
    short: { en: 'Saudi MOE', ar: 'منهج السعودية' },
    full: {
      en: 'Saudi Ministry of Education (Digital Technology & Applied Physics)',
      ar: 'وزارة التعليم السعودية (التقنية الرقمية والفيزياء التطبيقية)',
    },
  },
  ARAB_EMBEDDED: {
    short: { en: 'Arab Embedded Comp.', ar: 'المسابقة العربية للأنظمة المدمجة' },
    full: {
      en: 'Arab Embedded Systems Competition Judging Rubric',
      ar: 'معايير تحكيم المسابقة العربية للأنظمة المدمجة',
    },
  },
};

export const GCC_STANDARD_LIST: GccStandardCode[] = [
  'OMAN_MOE',
  'UAE_MOE',
  'SAUDI_MOE',
  'ARAB_EMBEDDED',
];

const TAG_BANK = {
  OMAN_PHY_OHM: {
    framework: 'OMAN_MOE' as const,
    code: 'OM-PHY11-DC',
    label: { en: 'Oman MoE · G11 DC Circuits & Ohm’s Law', ar: 'منهج عُمان · فيزياء 11 الدوائر الكهربائية وقانون أوم' },
  },
  OMAN_PHY_WAVE: {
    framework: 'OMAN_MOE' as const,
    code: 'OM-PHY11-WAV',
    label: { en: 'Oman MoE · G11 Waves & Acoustics v(T)', ar: 'منهج عُمان · فيزياء 11 الموجات والصوتيات v(T)' },
  },
  OMAN_ICT_IOT: {
    framework: 'OMAN_MOE' as const,
    code: 'OM-ICT12-IOT',
    label: { en: 'Oman MoE · G12 ICT Sensors & Smart IoT', ar: 'منهج عُمان · تقنية المعلومات 12 إنترنت الأشياء' },
  },
  UAE_CS_CTRL: {
    framework: 'UAE_MOE' as const,
    code: 'UAE-CS10-CTRL',
    label: { en: 'UAE MoE · Embedded Control & PWM Logic', ar: 'منهج الإمارات · التحكم المدمج ومنطق PWM' },
  },
  UAE_CS_ROBOT: {
    framework: 'UAE_MOE' as const,
    code: 'UAE-DT11-ROB',
    label: { en: 'UAE MoE · Autonomous Robotics & Actuators', ar: 'منهج الإمارات · الروبوتات الذاتية والمشغلات' },
  },
  UAE_CS_IOT: {
    framework: 'UAE_MOE' as const,
    code: 'UAE-CS12-IOT',
    label: { en: 'UAE MoE · G12 Connected IoT & Security', ar: 'منهج الإمارات · إنترنت الأشياء والأمن السيبراني' },
  },
  SAUDI_DT_MCU: {
    framework: 'SAUDI_MOE' as const,
    code: 'KSA-DT1-MCU',
    label: { en: 'Saudi MOE · Digital Tech Microcontrollers', ar: 'منهج السعودية · التقنية الرقمية والمتحكمات الدقيقة' },
  },
  SAUDI_DT_IOT: {
    framework: 'SAUDI_MOE' as const,
    code: 'KSA-DT2-IOT',
    label: { en: 'Saudi MOE · Smart Systems & Sustainability', ar: 'منهج السعودية · الأنظمة الذكية والاستدامة' },
  },
  SAUDI_DT_AI: {
    framework: 'SAUDI_MOE' as const,
    code: 'KSA-DT3-AI',
    label: { en: 'Saudi MOE · Applied AI & Digital Twins', ar: 'منهج السعودية · الذكاء الاصطناعي والتوائم الرقمية' },
  },
  ARAB_HW_SAFETY: {
    framework: 'ARAB_EMBEDDED' as const,
    code: 'AESC-R1-SAFE',
    label: { en: 'Arab Embedded Rubric · Hardware & Rail Safety', ar: 'معيار المسابقة العربية · سلامة العتاد وخطوط التغذية' },
  },
  ARAB_FIRMWARE: {
    framework: 'ARAB_EMBEDDED' as const,
    code: 'AESC-R2-FW',
    label: { en: 'Arab Embedded Rubric · Non-Blocking Firmware', ar: 'معيار المسابقة العربية · برمجيات زمن حقيقي غير معطّلة' },
  },
  ARAB_CAPSTONE: {
    framework: 'ARAB_EMBEDDED' as const,
    code: 'AESC-R4-FIELD',
    label: { en: 'Arab Embedded Rubric · Field Validation & Impact', ar: 'معيار المسابقة العربية · التحقق الميداني والأثر المجتمعي' },
  },
} satisfies Record<string, GccCurriculumTag>;

/** Explicit alignment tags for all 13 syllabus modules across Tracks 1–4. */
export const MODULE_GCC_STANDARDS: Record<string, GccCurriculumTag[]> = {
  'T1-M1': [TAG_BANK.OMAN_PHY_OHM, TAG_BANK.SAUDI_DT_MCU, TAG_BANK.ARAB_HW_SAFETY],
  'T1-M2': [TAG_BANK.OMAN_PHY_OHM, TAG_BANK.UAE_CS_CTRL, TAG_BANK.SAUDI_DT_MCU],
  'T1-M3': [TAG_BANK.UAE_CS_CTRL, TAG_BANK.SAUDI_DT_MCU, TAG_BANK.ARAB_FIRMWARE],
  'T2-M1': [TAG_BANK.OMAN_PHY_OHM, TAG_BANK.UAE_CS_ROBOT, TAG_BANK.ARAB_HW_SAFETY],
  'T2-M2': [TAG_BANK.OMAN_PHY_WAVE, TAG_BANK.UAE_CS_ROBOT, TAG_BANK.SAUDI_DT_MCU],
  'T2-M3': [TAG_BANK.UAE_CS_ROBOT, TAG_BANK.SAUDI_DT_IOT, TAG_BANK.ARAB_FIRMWARE],
  'T3-M1': [TAG_BANK.OMAN_ICT_IOT, TAG_BANK.UAE_CS_IOT, TAG_BANK.ARAB_HW_SAFETY],
  'T3-M2': [TAG_BANK.OMAN_ICT_IOT, TAG_BANK.UAE_CS_IOT, TAG_BANK.SAUDI_DT_IOT],
  'T3-M3': [TAG_BANK.OMAN_ICT_IOT, TAG_BANK.SAUDI_DT_IOT, TAG_BANK.ARAB_FIRMWARE],
  'T4-M1': [TAG_BANK.OMAN_PHY_WAVE, TAG_BANK.OMAN_ICT_IOT, TAG_BANK.ARAB_CAPSTONE],
  'T4-M2': [TAG_BANK.OMAN_PHY_OHM, TAG_BANK.UAE_CS_ROBOT, TAG_BANK.SAUDI_DT_IOT, TAG_BANK.ARAB_CAPSTONE],
  'T4-M3': [TAG_BANK.UAE_CS_IOT, TAG_BANK.SAUDI_DT_AI, TAG_BANK.ARAB_CAPSTONE],
  'T4-M4': [TAG_BANK.OMAN_ICT_IOT, TAG_BANK.SAUDI_DT_AI, TAG_BANK.ARAB_CAPSTONE],
};

/** Returns structured GCC standards tags for any of the 13 syllabus modules. */
export function getModuleGccStandards(moduleId: string): GccCurriculumTag[] {
  return MODULE_GCC_STANDARDS[moduleId] ?? [TAG_BANK.OMAN_PHY_OHM, TAG_BANK.ARAB_HW_SAFETY];
}

/**
 * Returns deterministic, curriculum-aligned GCC standards tags for all 21 Gulf PBL blueprints
 * based on mastery level, domain category, and competition/signature metadata.
 */
export function getProjectGccStandards(project: GulfProject): GccCurriculumTag[] {
  if (project.gccStandards && project.gccStandards.length > 0) {
    return project.gccStandards;
  }
  const tags: GccCurriculumTag[] = [];
  if (project.level === 1) {
    tags.push(TAG_BANK.OMAN_PHY_OHM, TAG_BANK.UAE_CS_CTRL, TAG_BANK.SAUDI_DT_MCU);
  } else if (project.level === 2) {
    tags.push(
      project.category === 'robotics' ? TAG_BANK.UAE_CS_ROBOT : TAG_BANK.OMAN_PHY_WAVE,
      TAG_BANK.SAUDI_DT_MCU,
      TAG_BANK.ARAB_HW_SAFETY,
    );
  } else if (project.level === 3) {
    tags.push(TAG_BANK.OMAN_ICT_IOT, TAG_BANK.UAE_CS_IOT, TAG_BANK.SAUDI_DT_IOT);
  } else {
    tags.push(TAG_BANK.OMAN_ICT_IOT, TAG_BANK.UAE_CS_IOT, TAG_BANK.SAUDI_DT_IOT, TAG_BANK.ARAB_CAPSTONE);
  }

  if (project.category === 'water' || project.category === 'agriculture') {
    if (!tags.some((t) => t.framework === 'OMAN_MOE')) tags.push(TAG_BANK.OMAN_ICT_IOT);
  }
  if (project.signature || project.award) {
    if (!tags.some((t) => t.framework === 'ARAB_EMBEDDED')) {
      tags.push(TAG_BANK.ARAB_CAPSTONE);
    }
  }
  return tags;
}
