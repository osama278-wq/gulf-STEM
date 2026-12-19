export type Language = 'en' | 'ar';
export type Theme = 'light' | 'dark';
export type NavSection =
  | 'home'
  | 'tracks'
  | 'lab'
  | 'projects'
  | 'cv'
  | 'reference'
  | 'supervisor';
export type UserRole = 'guest' | 'student' | 'teacher';
export type GccStandardCode = 'OMAN_MOE' | 'UAE_MOE' | 'SAUDI_MOE' | 'ARAB_EMBEDDED';

export interface GccCurriculumTag {
  framework: GccStandardCode;
  code: string;
  label: BilingualText;
}
export type PrimmStage = 'predict' | 'run' | 'investigate' | 'modify' | 'make';
export type GradeBand = 'all' | 'foundation' | 'senior';
export type TrackGateStatus = 'unlocked' | 'recommended_next' | 'prerequisite_pending';

export interface BilingualText {
  en: string;
  ar: string;
}

export interface PredictQuestion {
  id: string;
  prompt: BilingualText;
  codeHint?: string;
  options: {
    id: string;
    label: BilingualText;
  }[];
  correctOptionId: string;
  explanation: BilingualText;
}

export interface CodeHotspot {
  id: string;
  lineStart: number;
  lineEnd: number;
  title: BilingualText;
  concept: BilingualText;
  explanation: BilingualText;
  formula?: string;
  pinRefs?: string[];
}

export interface ModifyChallengeRule {
  id: string;
  label: BilingualText;
  passed: boolean;
  detail: BilingualText;
}

export interface ModifyValidationResult {
  passed: boolean;
  rules: ModifyChallengeRule[];
  parsedThreshold: number;
  parsedMinPwm: number;
  parsedMaxPwm: number;
  usesNightlightFloor: boolean;
  usesSerialPrint: boolean;
}

export interface CircuitMetrics {
  lightPercent: number;
  luxEstimate: number;
  ldrResistanceOhm: number;
  dividerVoltage: number;
  adcValue: number;
  pwmValue: number;
  dutyCyclePercent: number;
  ledCurrentMa: number;
  lampState: 'OFF' | 'DIM' | 'BRIGHT' | 'NIGHTLIGHT';
  serialLine: string;
}

export interface RubricCriterion {
  id: string;
  title: BilingualText;
  levels: {
    level: 1 | 2 | 3 | 4;
    label: BilingualText;
    descriptor: BilingualText;
  }[];
}

export interface TeacherNotebookReview {
  teacherName: string;
  feedbackEn: string;
  feedbackAr: string;
  confirmedScores: Record<string, 1 | 2 | 3 | 4>;
  confirmedTotal: number;
  reviewedAt: string;
}

export interface NotebookEntry {
  id: string;
  lessonId: string;
  title: string;
  hypothesis: string;
  observations: string;
  reflection: string;
  rubricScores: Record<string, 1 | 2 | 3 | 4>;
  totalScore: number;
  maxScore: number;
  createdAt: string;
  teacherReview?: TeacherNotebookReview;
}

export interface CtSkill {
  id: string;
  name: BilingualText;
  category: BilingualText;
  mastery: number; // 0-100
}

export interface CompetenceBadge {
  id: string;
  title: BilingualText;
  criteria: BilingualText;
  level: 1 | 2 | 3 | 4;
  earned: boolean;
  earnedAt?: string;
}

export interface RoadmapLesson {
  id: string;
  code: string;
  title: BilingualText;
  hardware: string;
  durationMin: number;
  status: 'interactive' | 'upcoming' | 'completed';
  skills: string[];
}

export interface RoadmapLevel {
  level: 1 | 2 | 3 | 4;
  title: BilingualText;
  subtitle: BilingualText;
  voltageSpec: string;
  platform: string;
  shortPlatform: string;
  description: BilingualText;
  lessons: RoadmapLesson[];
}

export type ProjectCategory =
  | 'all'
  | 'water'
  | 'solar'
  | 'agriculture'
  | 'cooling'
  | 'robotics';

export interface WiringRow {
  componentPin: string;
  boardPin: string;
  railOrSignal: string;
  note: BilingualText;
}

export interface ProjectRubricLevel {
  level: 1 | 2 | 3 | 4;
  label: BilingualText;
  criteria: BilingualText;
}

export interface GulfProject {
  id: string;
  category: Exclude<ProjectCategory, 'all'>;
  level: 1 | 2 | 3 | 4;
  title: BilingualText;
  gulfContext: BilingualText;
  gulfProblem: BilingualText;
  summary: BilingualText;
  platform: string;
  voltage: string;
  durationHours: number;
  imageUrl?: string;
  schematicBadge?: string;
  bom: string[];
  wiringTable: WiringRow[];
  starterCode: string;
  realityChecks: BilingualText[];
  rubric: ProjectRubricLevel[];
  linkedLessonId?: string;
  /** Osama Al-Sharif Signature Series (Grades 10–12) */
  signature?: boolean;
  gradeBand?: string;
  /** Accessible in the K-12 Foundation Pathway (Grades 6–9 · Ages 11–14) as well as Senior */
  foundationAccessible?: boolean;
  award?: BilingualText;
  /** Opens a dedicated full interactive module instead of the generic brief */
  fullModuleId?: 'flagship-irrigation';
  /** Physics / maths principle shown in the brief */
  physicsFocus?: { title: BilingualText; formula: string; explanation: BilingualText };
  /** Second-language companion code (e.g. Python pyserial telemetry node) */
  companionCode?: { language: 'python' | 'cpp'; title: BilingualText; code: string; filename?: string };
  /** GCC Ministry of Education & Arab Embedded Systems Competition alignment tags */
  gccStandards?: GccCurriculumTag[];
}

/* ---------- Lab & Component Safety Encyclopedia (interactive cards) ---------- */

export type EncyclopediaRuleTag =
  | '5V_TTL'
  | '3V3_ONLY'
  | 'ADC1_WIFI'
  | 'ISOLATED_POWER'
  | 'LAB_SAFETY';

export type EncyclopediaKind = 'board' | 'sensor' | 'actuator' | 'driver' | 'safety';

export interface EncyclopediaCard {
  id: string;
  kind: EncyclopediaKind;
  name: BilingualText;
  partCode: string;
  logicVoltage: string;
  supplyVoltage: string;
  ruleTags: EncyclopediaRuleTag[];
  summary: BilingualText;
  physics: { title: BilingualText; formula?: string; explanation: BilingualText };
  pinout: { pin: string; role: BilingualText }[];
  protection: BilingualText[];
  safetyChecklist: BilingualText[];
  commonMistake: BilingualText;
  codeSnippet?: string;
  usedInProjectIds: string[];
}

export type VoltageRuleTag = '5V_TTL' | '3V3_ONLY' | 'ADC1_WIFI' | 'EXT_POWER_GND';

export interface ReferenceComponent {
  id: string;
  name: BilingualText;
  partCode: string;
  category: BilingualText;
  operatingVoltage: string;
  voltageRuleTags: VoltageRuleTag[];
  pins: string[];
  summary: BilingualText;
  caution: BilingualText;
  codeSnippet: string;
}

export interface GlossaryEntry {
  id: string;
  termEn: string;
  termAr: string;
  symbol?: string;
  definition: BilingualText;
}

export interface TroubleshootingRow {
  id: string;
  domain: 'hardware' | 'code' | 'esp32';
  symptom: BilingualText;
  cause: BilingualText;
  fix: BilingualText;
  pinOrToken: string;
}

export interface OwaspChecklistItem {
  id: string;
  owaspRef: string;
  category: BilingualText;
  title: BilingualText;
  detail: BilingualText;
  appliesTo: 'Level 3' | 'Level 4' | 'Level 3–4';
}

export interface SafetyAlertEvent {
  id: string;
  ruleTag: EncyclopediaRuleTag;
  labModule: string;
  summary: BilingualText;
  createdAt: string;
}

export interface AuthSession {
  token: string;
  userId: string;
  displayName: string;
  role: 'student' | 'teacher';
  cohortId: string;
  cohortCode: string;
  cohortName: BilingualText;
}

export interface CohortSettings {
  assignedModule: string;
  assignedProjectId: string | null;
  strictPredictGate: boolean;
}

export interface CohortStudentSummary {
  userId: string;
  displayName: string;
  role: 'student' | 'teacher';
  lastSeenAt: string;
  updatedAt: string;
  currentStage: PrimmStage | 'completed';
  predictSubmitted: boolean;
  predictScore: number;
  predictAttempts: number;
  predictFailedAttempts: number;
  stuckAtPredict: boolean;
  xp: number;
  avgCtMastery: number;
  safetyAlerts: SafetyAlertEvent[];
  mentorTier3Count: number;
  verifiedHardwareModules: string[];
  notebooks: NotebookEntry[];
}

export interface PrimmProgress {
  predictSubmitted: boolean;
  predictAnswers: Record<string, string>;
  predictScore: number;
  predictAttempts?: number;
  predictFailedAttempts?: number;
  runCompleted: boolean;
  investigateVisitedIds: string[];
  investigateCompleted: boolean;
  modifyCode: string;
  modifyPassed: boolean;
  modifyUsedSolutionShortcut?: boolean;
  modifyFailedAttempts?: number;
  makeCompleted: boolean;
}

export interface ModulePrimmRecord {
  predictSubmitted: boolean;
  predictScore: number;
  modifyPassed: boolean;
  modifyUsedSolutionShortcut?: boolean;
  makeCompleted: boolean;
}

export interface StudioState {
  studentName: BilingualText;
  grade: BilingualText;
  primm: PrimmProgress;
  trackPrimm?: {
    rover?: ModulePrimmRecord;
    esp32?: ModulePrimmRecord;
  };
  ctSkills: CtSkill[];
  badges: CompetenceBadge[];
  notebooks: NotebookEntry[];
  bookmarkedProjectIds: string[];
  securityChecklistIds: string[];
  safetyAlerts?: SafetyAlertEvent[];
  mentorTier3Count?: number;
  verifiedHardwareModules?: string[];
  wiringChecksPassed?: string[];
}

export type MentorTier = 1 | 2 | 3;

export interface MentorContext {
  id: string;
  title: BilingualText;
  platform: string;
  voltage: string;
  wiringSummary: string;
  defaultCode: string;
  quickSymptoms: BilingualText[];
}

export interface MentorTier1Response {
  tier: 1;
  model: string;
  detectedTopic: string;
  rootCauseDiagnosis: string;
  safetyAlert?: string;
}

export interface MentorTier2Response {
  tier: 2;
  model: string;
  focusPinOrLine: string;
  guidingQuestion: string;
}

export interface MentorTier3Response {
  tier: 3;
  model: string;
  minimalSnippet: string;
  snippetExplanation: string;
}

export type MentorApiResponse =
  | MentorTier1Response
  | MentorTier2Response
  | MentorTier3Response;

