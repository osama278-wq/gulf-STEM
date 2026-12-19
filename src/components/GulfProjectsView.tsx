import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Atom,
  Award,
  Bookmark,
  Check,
  Code2,
  Copy,
  Cpu,
  Download,
  Play,
  ShieldAlert,
  Sparkles,
  Terminal,
  Trophy,
  Usb,
  Wrench,
  X,
} from 'lucide-react';
import { FLAGSHIP_PROJECT, GULF_PROJECTS } from '../data/curriculum';
import { FLAGSHIP_IRRIGATION_META } from '../data/flagshipIrrigationModule';
import {
  GCC_STANDARD_FRAMEWORKS,
  GCC_STANDARD_LIST,
  getProjectGccStandards,
} from '../data/gccStandards';
import type { LabModuleId } from '../lib/diagnosticQuiz';
import { t, UI_STRINGS } from '../lib/i18n';
import type {
  GccStandardCode,
  GradeBand,
  GulfProject,
  Language,
  MentorContext,
  ProjectCategory,
} from '../types';
import { BidiText } from './BidiText';
import { FlagshipIrrigationModuleView } from './FlagshipIrrigationModuleView';
import { HardwareBridgePanel } from './HardwareBridgePanel';

interface GulfProjectsViewProps {
  lang: Language;
  bookmarkedIds: string[];
  onToggleBookmark: (projectId: string) => void;
  onLaunchLab: (moduleId?: LabModuleId) => void;
  onOpenMentor: (ctx: MentorContext) => void;
}

const CATEGORIES: ProjectCategory[] = [
  'all',
  'water',
  'solar',
  'agriculture',
  'cooling',
  'robotics',
];

const LEVEL_OPTIONS: Array<'all' | 1 | 2 | 3 | 4> = ['all', 1, 2, 3, 4];

type BriefTab = 'overview' | 'code' | 'hardware' | 'rubric';
type Scope = 'all' | 'signature';
type LabModule = LabModuleId;

const isEsp32Platform = (project: GulfProject) =>
  project.platform.toLowerCase().includes('esp32');

function slugFile(project: GulfProject): string {
  return project.id.replace(/[^a-z0-9-]/gi, '_');
}

function downloadSource(filename: string, text: string) {
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function companionFilename(project: GulfProject): string {
  if (!project.companionCode) return '';
  return (
    project.companionCode.filename ??
    `${slugFile(project)}.${project.companionCode.language === 'python' ? 'py' : 'ino'}`
  );
}

function labModuleFor(lessonId?: string): LabModule {
  switch (lessonId) {
    case 'L4-01':
      return 'falaj';
    case 'L4-02':
      return 'solar';
    case 'L4-03':
      return 'hvac';
    case 'L4-04':
      return 'wadi';
    default:
      return 'lamp';
  }
}

function buildProjectMentorContext(project: GulfProject): MentorContext {
  const isEsp32 = isEsp32Platform(project);
  const wiringSummary = project.wiringTable
    .map((r) => `${r.componentPin} -> ${r.boardPin} (${r.railOrSignal})`)
    .join('; ');

  return {
    id: `project-${project.id}`,
    title: project.title,
    platform: project.platform,
    voltage: project.voltage,
    wiringSummary,
    defaultCode: project.starterCode,
    quickSymptoms: isEsp32
      ? [
          {
            en: 'ESP32 reboots with "Brownout detector was triggered" when Wi-Fi or actuator turns on',
            ar: 'يعيد ESP32 التشغيل برسالة Brownout detector عند تفعيل Wi-Fi أو المشغّل',
          },
          {
            en: 'analogRead() drops to 0 as soon as WiFi.begin() connects (ADC2 conflict)',
            ar: 'قراءة analogRead() تصبح 0 فور اتصال WiFi.begin() بسبب تعارض ADC2',
          },
          {
            en: 'Wired 5V HC-SR04 ECHO directly to ESP32 GPIO without 1kΩ/2kΩ divider',
            ar: 'وصلت مخرج ECHO بجهد 5V مباشرة إلى منفذ ESP32 بدون مقسم 1kΩ/2kΩ',
          },
        ]
      : [
          {
            en: 'Pushbutton ignores presses because delay() is blocking loop()',
            ar: 'الزر لا يستجيب للضغط لأن دالة delay() تجمد حلقة loop()',
          },
          {
            en: 'DHT22 prints NaN or motor twitches because external supply GND is not shared',
            ar: 'يطبع DHT22 القيمة NaN أو يرتجف المحرك لعدم ربط خط GND المشترك',
          },
          {
            en: 'Sensor reading floats randomly without INPUT_PULLUP or 10kΩ resistor',
            ar: 'تتذبذب قراءة المجس عشوائياً لعدم استخدام INPUT_PULLUP أو مقاومة 10kΩ',
          },
        ],
  };
}

export const GulfProjectsView: React.FC<GulfProjectsViewProps> = ({
  lang,
  bookmarkedIds,
  onToggleBookmark,
  onLaunchLab,
  onOpenMentor,
}) => {
  const [selectedLevel, setSelectedLevel] = useState<'all' | 1 | 2 | 3 | 4>('all');
  const [selectedCategory, setSelectedCategory] = useState<ProjectCategory>('all');
  const [selectedStandard, setSelectedStandard] = useState<'all' | GccStandardCode>('all');
  const [gradeBand, setGradeBand] = useState<GradeBand>('all');
  const [activeProject, setActiveProject] = useState<GulfProject | null>(null);
  const [briefTab, setBriefTab] = useState<BriefTab>('overview');
  const [copiedCode, setCopiedCode] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [scope, setScope] = useState<Scope>('all');
  const [flagshipOpen, setFlagshipOpen] = useState(false);
  const signatureCount = useMemo(() => GULF_PROJECTS.filter((p) => p.signature).length, []);

  const filteredProjects = useMemo(() => {
    return GULF_PROJECTS.filter((p) => {
      const scopeOk = scope === 'all' || p.signature;
      const isFoundation = p.foundationAccessible ?? p.level <= 2;
      const bandOk =
        gradeBand === 'all' || (gradeBand === 'foundation' ? isFoundation : !isFoundation);
      const levelOk = selectedLevel === 'all' || p.level === selectedLevel;
      const catOk = selectedCategory === 'all' || p.category === selectedCategory;
      const stdOk =
        selectedStandard === 'all' ||
        getProjectGccStandards(p).some((tag) => tag.framework === selectedStandard);
      return scopeOk && bandOk && levelOk && catOk && stdOk;
    });
  }, [scope, gradeBand, selectedLevel, selectedCategory, selectedStandard]);

  const handleOpenBrief = (project: GulfProject) => {
    setActiveProject(project);
    setBriefTab('overview');
    setCopiedCode(false);
  };

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      setCopiedCode(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10 space-y-8">
      {/* Header & Multi-Axis Filters */}
      <div className="space-y-5">
        <div className="space-y-2 max-w-3xl">
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            {t(UI_STRINGS.projects.title, lang)}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            <BidiText text={t(UI_STRINGS.projects.subtitle, lang)} lang={lang} />
          </p>
        </div>

        {/* Flagship Featured Banner */}
        <section
          aria-labelledby="flagship-banner-title"
          className="relative overflow-hidden rounded-2xl border border-amber-300/70 dark:border-amber-800/60 bg-slate-950 text-white"
        >
          {FLAGSHIP_PROJECT.imageUrl && !failedImages[FLAGSHIP_PROJECT.id] && (
            <img
              src={FLAGSHIP_PROJECT.imageUrl}
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              onError={() => setFailedImages((prev) => ({ ...prev, [FLAGSHIP_PROJECT.id]: true }))}
              className="absolute inset-0 w-full h-full object-cover opacity-35"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/85 to-teal-950/40 rtl:bg-gradient-to-l" aria-hidden="true" />
          <div className="relative p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-5 gap-6 items-center">
            <div className="lg:col-span-3 space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400 text-slate-950 px-3 py-1 text-xs font-bold">
                  <Trophy className="w-3.5 h-3.5" aria-hidden="true" />
                  {t(FLAGSHIP_IRRIGATION_META.award, lang)}
                </span>
                <span className="inline-flex items-center rounded-full border border-teal-400/60 text-teal-200 px-2.5 py-0.5 text-xs font-medium">
                  {lang === 'ar' ? 'المشروع الرئيسي · الصفوف 10–12' : 'Flagship · Grades 10–12'}
                </span>
              </div>
              <h2 id="flagship-banner-title" className="text-2xl sm:text-3xl font-bold leading-tight">
                {t(FLAGSHIP_IRRIGATION_META.title, lang)}
              </h2>
              <p className="text-sm sm:text-base text-slate-200 leading-relaxed max-w-2xl">
                <BidiText text={t(FLAGSHIP_IRRIGATION_META.tagline, lang)} lang={lang} />
              </p>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setFlagshipOpen(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-sm font-bold"
                >
                  <Play className="w-4 h-4" aria-hidden="true" />
                  {lang === 'ar' ? 'افتح الوحدة التفاعلية الكاملة' : 'Open Full Interactive Module'}
                </button>
                <button
                  type="button"
                  onClick={() => handleOpenBrief(FLAGSHIP_PROJECT)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-white/30 hover:border-white/60 text-white text-sm font-semibold"
                >
                  <Cpu className="w-4 h-4" aria-hidden="true" />
                  {t(UI_STRINGS.projects.inspectBrief, lang)}
                </button>
              </div>
            </div>
            <dl className="lg:col-span-2 grid grid-cols-2 gap-2.5">
              {FLAGSHIP_IRRIGATION_META.highlights.map((h) => (
                <div key={h.value} className="rounded-lg bg-white/5 border border-white/10 backdrop-blur-sm p-3">
                  <dt className="text-[11px] text-slate-300">{t(h.label, lang)}</dt>
                  <dd dir="ltr" className="font-mono text-sm sm:text-base font-bold text-teal-300 text-start">
                    {h.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <div className="space-y-3 border-b border-slate-200 dark:border-slate-800 pb-4">
          {/* Collection scope & K-12 Pathway Grade-Band selector */}
          <div className="flex flex-wrap items-center gap-3">
            <div
              role="group"
              aria-label={lang === 'ar' ? 'نطاق المجموعة' : 'Collection scope'}
              className="flex flex-wrap items-center gap-1.5 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-fit"
            >
              {(
                [
                  { id: 'all', en: `All Projects (${GULF_PROJECTS.length})`, ar: `جميع المشاريع (${GULF_PROJECTS.length})` },
                  { id: 'signature', en: `Signature Series · Grades 10–12 (${signatureCount})`, ar: `السلسلة المميزة · الصفوف 10–12 (${signatureCount})` },
                ] as const
              ).map((opt) => {
                const active = scope === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setScope(opt.id)}
                    aria-pressed={active}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs sm:text-sm font-medium whitespace-nowrap transition-colors ${
                      active
                        ? 'bg-white dark:bg-slate-800 text-amber-700 dark:text-amber-300 shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {opt.id === 'signature' && <Award className="w-3.5 h-3.5" aria-hidden="true" />}
                    {lang === 'ar' ? opt.ar : opt.en}
                  </button>
                );
              })}
            </div>

            <div
              role="group"
              aria-label={lang === 'ar' ? 'تصفية حسب المرحلة الدراسية K-12' : 'Filter by K-12 Pathway Grade Band'}
              className="flex flex-wrap items-center gap-1.5 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-fit"
            >
              {(
                [
                  { id: 'all', en: 'All Bands', ar: 'جميع المراحل' },
                  {
                    id: 'foundation',
                    en: 'Foundation (Grades 6–9 · Ages 11–14)',
                    ar: 'التأسيسي (الصفوف 6–9 · 11–14 سنة)',
                  },
                  {
                    id: 'senior',
                    en: 'Senior Engineering (Grades 10–12 · Ages 15–18)',
                    ar: 'الهندسة المتقدمة (الصفوف 10–12 · 15–18 سنة)',
                  },
                ] as const
              ).map((band) => {
                const active = gradeBand === band.id;
                return (
                  <button
                    key={band.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setGradeBand(band.id)}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                      active
                        ? 'bg-white dark:bg-slate-800 text-teal-700 dark:text-teal-300 shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {lang === 'ar' ? band.ar : band.en}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Level 1-4 Segmented Filter */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              role="group"
              aria-label={lang === 'ar' ? 'تصفية حسب المستوى' : 'Filter by mastery level'}
              className="flex flex-wrap items-center gap-1.5 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
            >
              {LEVEL_OPTIONS.map((lvl) => {
                const active = selectedLevel === lvl;
                const label =
                  lvl === 'all'
                    ? t(UI_STRINGS.projects.allLevels, lang)
                    : lang === 'ar'
                    ? `المستوى ${lvl}`
                    : `Level ${lvl}`;
                return (
                  <button
                    key={String(lvl)}
                    type="button"
                    onClick={() => setSelectedLevel(lvl)}
                    aria-pressed={active}
                    className={`px-3 py-1.5 rounded-md text-xs sm:text-sm font-medium whitespace-nowrap transition-colors ${
                      active
                        ? 'bg-white dark:bg-slate-800 text-teal-700 dark:text-teal-300 shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {filteredProjects.length}{' '}
              {lang === 'ar' ? 'مشروعاً هندسياً' : 'engineering blueprints'}
            </p>
          </div>

          {/* Domain Track Filter */}
          <div
            role="group"
            aria-label={lang === 'ar' ? 'تصفية مسارات المشاريع' : 'Filter project tracks'}
            className="flex flex-wrap items-center gap-1.5 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-fit"
          >
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  aria-pressed={active}
                  className={`px-3 py-1.5 rounded-md text-xs sm:text-sm font-medium whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-white dark:bg-slate-800 text-teal-700 dark:text-teal-300 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {t(UI_STRINGS.projects.categories[cat], lang)}
                </button>
              );
            })}
          </div>
          {/* GCC Curriculum Standards Filter Pills */}
          <div
            role="group"
            aria-label={lang === 'ar' ? 'تصفية حسب المعايير التعليمية الخليجية' : 'Filter by GCC curriculum standards'}
            className="flex flex-wrap items-center gap-1.5 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-fit"
          >
            <button
              type="button"
              onClick={() => setSelectedStandard('all')}
              aria-pressed={selectedStandard === 'all'}
              className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                selectedStandard === 'all'
                  ? 'bg-white dark:bg-slate-800 text-teal-700 dark:text-teal-300 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {lang === 'ar' ? 'جميع المعايير الخليجية' : 'All GCC Standards'}
            </button>
            {GCC_STANDARD_LIST.map((fw) => (
              <button
                key={fw}
                type="button"
                onClick={() => setSelectedStandard(fw)}
                aria-pressed={selectedStandard === fw}
                className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                  selectedStandard === fw
                    ? 'bg-white dark:bg-slate-800 text-teal-700 dark:text-teal-300 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {t(GCC_STANDARD_FRAMEWORKS[fw].short, lang)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Empty Filter State */}
      {filteredProjects.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center space-y-3">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {lang === 'ar'
              ? 'لا توجد مشاريع مطابقة لهذا التحديد. جرّب عرض جميع المستويات أو جميع المسارات.'
              : 'No blueprints match this Level + Track combination. Try resetting one filter.'}
          </p>
          <button
            type="button"
            onClick={() => {
              setScope('all');
              setGradeBand('all');
              setSelectedLevel('all');
              setSelectedCategory('all');
              setSelectedStandard('all');
            }}
            className="px-4 py-2 rounded-lg bg-teal-700 text-white text-xs font-semibold hover:bg-teal-800"
          >
            {lang === 'ar'
              ? `عرض جميع المشاريع (${GULF_PROJECTS.length})`
              : `Show All ${GULF_PROJECTS.length} Projects`}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.map((project) => {
            const isSaved = bookmarkedIds.includes(project.id);
            const imgBroken = !project.imageUrl || failedImages[project.id];

            return (
              <article
                key={project.id}
                className={`rounded-xl border bg-white dark:bg-slate-900 overflow-hidden flex flex-col justify-between ${
                  project.signature
                    ? 'border-amber-300/80 dark:border-amber-800/70'
                    : 'border-slate-200 dark:border-slate-800'
                }`}
              >
                <div>
                  {/* Editorial Photo OR Architectural Hardware Blueprint Visual */}
                  <div className="aspect-[16/10] w-full bg-slate-900 relative overflow-hidden border-b border-slate-200 dark:border-slate-800">
                    {project.signature && (
                      <span className="absolute top-2.5 start-2.5 z-10 inline-flex items-center gap-1 rounded-full bg-amber-400 text-slate-950 px-2.5 py-0.5 text-[11px] font-bold shadow">
                        {project.award ? (
                          <Trophy className="w-3 h-3" aria-hidden="true" />
                        ) : (
                          <Award className="w-3 h-3" aria-hidden="true" />
                        )}
                        {project.award
                          ? lang === 'ar'
                            ? 'فائز بجائزة'
                            : 'Award-winning'
                          : lang === 'ar'
                          ? 'السلسلة المميزة'
                          : 'Signature'}
                      </span>
                    )}
                    {!imgBroken ? (
                      <img
                        src={project.imageUrl}
                        alt={t(project.title, lang)}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [project.id]: true }))
                        }
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div
                        dir="ltr"
                        className="w-full h-full workbench-grid bg-slate-950 p-4 flex flex-col justify-between text-slate-200"
                      >
                        <div className="flex items-center justify-between text-[11px] font-mono">
                          <span className="text-teal-400 font-semibold">
                            LEVEL {project.level} BLUEPRINT
                          </span>
                          <span className="text-amber-300">{project.voltage}</span>
                        </div>
                        <svg
                          viewBox="0 0 300 96"
                          className="w-full h-24"
                          aria-hidden="true"
                        >
                          <rect
                            x="14"
                            y="16"
                            width="90"
                            height="64"
                            rx="6"
                            fill="#0f172a"
                            stroke={isEsp32Platform(project) ? '#2dd4bf' : '#14b8a6'}
                            strokeWidth="1.6"
                          />
                          <text
                            x="59"
                            y="45"
                            textAnchor="middle"
                            fill="#2dd4bf"
                            fontSize="10"
                            fontWeight="700"
                            fontFamily="IBM Plex Mono"
                          >
                            {isEsp32Platform(project) ? 'ESP32 3.3V' : 'UNO 5V'}
                          </text>
                          <text
                            x="59"
                            y="61"
                            textAnchor="middle"
                            fill="#64748b"
                            fontSize="8"
                            fontFamily="IBM Plex Mono"
                          >
                            {project.wiringTable.length} PIN MAPS
                          </text>
                          <path d="M104 36 H166" stroke="#2dd4bf" strokeWidth="1.6" />
                          <path d="M104 60 H166" stroke="#f59e0b" strokeWidth="1.6" />
                          <rect
                            x="166"
                            y="22"
                            width="118"
                            height="26"
                            rx="4"
                            fill="#1e293b"
                            stroke="#334155"
                          />
                          <text
                            x="225"
                            y="39"
                            textAnchor="middle"
                            fill="#e2e8f0"
                            fontSize="8.5"
                            fontFamily="IBM Plex Mono"
                          >
                            {project.wiringTable[0]?.boardPin.slice(0, 18) ?? 'GPIO / ADC'}
                          </text>
                          <rect
                            x="166"
                            y="52"
                            width="118"
                            height="26"
                            rx="4"
                            fill="#1e293b"
                            stroke="#f59e0b"
                            strokeOpacity="0.6"
                          />
                          <text
                            x="225"
                            y="69"
                            textAnchor="middle"
                            fill="#fde68a"
                            fontSize="8.5"
                            fontFamily="IBM Plex Mono"
                          >
                            {project.bom.length} BOM · 4-LVL RUBRIC
                          </text>
                        </svg>
                        <div className="text-[11px] font-mono text-slate-400 truncate">
                          {project.schematicBadge ?? project.platform}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Card Copy: Unboxed Metadata + Clean Title */}
                  <div className="p-5 space-y-2.5">
                    <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-semibold text-teal-700 dark:text-teal-400 tabular-nums">
                        {lang === 'ar'
                          ? `المستوى ${project.level}`
                          : `Level ${project.level}`}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {t(UI_STRINGS.projects.categories[project.category], lang)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span dir="ltr" className="font-mono">
                        {project.platform.split(' · ')[0]}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {project.durationHours}
                        {lang === 'ar' ? ' س' : 'h'}
                      </span>
                      <span aria-hidden="true">·</span>
                      {(project.foundationAccessible ?? project.level <= 2) ? (
                        <span className="font-semibold text-teal-700 dark:text-teal-400">
                          {lang === 'ar' ? 'تأسيسي · الصفوف 6–9+' : 'Foundation · Grades 6–9+'}
                        </span>
                      ) : (
                        <span className="font-semibold text-amber-700 dark:text-amber-400">
                          {lang === 'ar' ? 'الصفوف 10–12' : project.gradeBand ?? 'Grades 10–12'}
                        </span>
                      )}
                    </div>

                    <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-snug">
                      <BidiText text={t(project.title, lang)} lang={lang} plain />
                    </h2>

                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3">
                      <BidiText text={t(project.summary, lang)} lang={lang} />
                    </p>

                    <div className="flex flex-wrap items-center gap-1 pt-1">
                      {getProjectGccStandards(project)
                        .slice(0, 3)
                        .map((std) => (
                          <span
                            key={`${project.id}-${std.code}`}
                            className="inline-flex items-center px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10.5px] font-medium text-slate-600 dark:text-slate-300"
                          >
                            {t(GCC_STANDARD_FRAMEWORKS[std.framework].short, lang)}
                          </span>
                        ))}
                    </div>
                  </div>
                </div>

                {/* Card Actions */}
                <div className="px-5 py-3.5 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <button
                      type="button"
                      onClick={() => handleOpenBrief(project)}
                      className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-teal-700 dark:text-teal-400 hover:underline whitespace-nowrap"
                    >
                      <Cpu className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{t(UI_STRINGS.projects.inspectBrief, lang)}</span>
                    </button>

                    {project.fullModuleId === 'flagship-irrigation' && (
                      <button
                        type="button"
                        onClick={() => setFlagshipOpen(true)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 dark:text-amber-400 hover:underline whitespace-nowrap"
                      >
                        <Play className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{lang === 'ar' ? 'الوحدة الكاملة' : 'Full Module'}</span>
                      </button>
                    )}

                    {project.linkedLessonId && (
                      <button
                        type="button"
                        onClick={() => onLaunchLab(labModuleFor(project.linkedLessonId))}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 dark:text-amber-400 hover:underline whitespace-nowrap"
                      >
                        <Play className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{lang === 'ar' ? 'المختبر' : 'Lab'}</span>
                      </button>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => onToggleBookmark(project.id)}
                    aria-label={`${isSaved ? 'Remove bookmark for' : 'Save'} ${project.title.en}`}
                    aria-pressed={isSaved}
                    className={`inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1.5 rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                      isSaved
                        ? 'border-amber-500/50 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-slate-400 dark:hover:border-slate-500'
                    }`}
                  >
                    {isSaved ? (
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    <span>
                      {isSaved
                        ? t(UI_STRINGS.projects.bookmarked, lang)
                        : t(UI_STRINGS.projects.bookmark, lang)}
                    </span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Rich Tabbed Project Engineering Brief Dialog */}
      {activeProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-brief-title"
          className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="w-full max-w-4xl max-h-[90vh] flex flex-col rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden">
            {/* Dialog Header */}
            <div className="p-5 sm:p-6 border-b border-slate-200 dark:border-slate-800 space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-semibold text-teal-700 dark:text-teal-400">
                      {lang === 'ar'
                        ? `المستوى ${activeProject.level}`
                        : `Level ${activeProject.level}`}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{t(activeProject.gulfContext, lang)}</span>
                  </div>
                  <h2
                    id="project-brief-title"
                    className="text-xl font-bold text-slate-900 dark:text-white"
                  >
                    <BidiText text={t(activeProject.title, lang)} lang={lang} plain />
                  </h2>
                  <p
                    dir="ltr"
                    className="text-xs font-mono text-slate-500 dark:text-slate-400 text-start"
                  >
                    {activeProject.platform} · {activeProject.voltage}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveProject(null)}
                  aria-label={t(UI_STRINGS.projects.close, lang)}
                  className="p-2 rounded-md text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>

              {/* Brief Section Tabs */}
              <div
                role="tablist"
                aria-label="Project Engineering Brief Sections"
                className="flex flex-wrap items-center gap-1.5 p-1 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 w-fit"
              >
                {(
                  [
                    {
                      id: 'overview',
                      icon: Wrench,
                      label:
                        lang === 'ar'
                          ? 'المشكلة والتوصيل'
                          : 'Problem & Pinout',
                    },
                    {
                      id: 'code',
                      icon: Code2,
                      label:
                        lang === 'ar'
                          ? 'شيفرة C++ والتحذيرات'
                          : 'Starter C++ & Checks',
                    },
                    {
                      id: 'hardware',
                      icon: Usb,
                      label:
                        lang === 'ar'
                          ? 'العتاد الحقيقي'
                          : 'Run on Hardware',
                    },
                    {
                      id: 'rubric',
                      icon: ShieldAlert,
                      label:
                        lang === 'ar'
                          ? 'سلم التقييم'
                          : '4-Level Rubric',
                    },
                  ] as const
                ).map(({ id, icon: Icon, label }) => {
                  const active = briefTab === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setBriefTab(id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs sm:text-sm font-medium whitespace-nowrap transition-colors ${
                        active
                          ? 'bg-white dark:bg-slate-800 text-teal-700 dark:text-teal-300 shadow-sm'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Dialog Scrollable Body */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
              {briefTab === 'overview' && (
                <>
                  {/* Gulf Real-World Problem */}
                  <section className="space-y-2">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      {t(UI_STRINGS.projects.gulfProblem, lang)}
                    </h3>
                    <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                      <BidiText text={t(activeProject.gulfProblem, lang)} lang={lang} />
                    </p>
                  </section>

                  {activeProject.physicsFocus && (
                    <section className="rounded-lg border border-teal-200 dark:border-teal-900 bg-teal-50/60 dark:bg-teal-950/30 p-4 space-y-2">
                      <div className="flex items-center gap-2 text-teal-900 dark:text-teal-300">
                        <Atom className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <h3 className="text-sm font-bold">
                          {lang === 'ar' ? 'المحور الفيزيائي: ' : 'Physics Focus: '}
                          {t(activeProject.physicsFocus.title, lang)}
                        </h3>
                      </div>
                      <p
                        dir="ltr"
                        className="font-mono text-xs text-teal-900 dark:text-teal-200 bg-white/70 dark:bg-slate-950 border border-teal-200 dark:border-teal-900 rounded-md px-3 py-2 text-start"
                      >
                        {activeProject.physicsFocus.formula}
                      </p>
                      <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                        <BidiText text={t(activeProject.physicsFocus.explanation, lang)} lang={lang} />
                      </p>
                    </section>
                  )}

                  {/* Required Components (BOM) */}
                  <section className="space-y-2">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      {t(UI_STRINGS.projects.bom, lang)}
                    </h3>
                    <ul
                      dir="ltr"
                      className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 font-mono text-xs text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-4 text-start"
                    >
                      {activeProject.bom.map((item) => (
                        <li key={item}>• {item}</li>
                      ))}
                    </ul>
                  </section>

                  {/* Safe Pinout Wiring Table */}
                  <section className="space-y-2.5">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      {t(UI_STRINGS.projects.wiring, lang)}
                    </h3>
                    <div className="rounded-lg border border-slate-200 dark:border-slate-800 overflow-x-auto">
                      <table className="w-full text-start border-collapse text-xs sm:text-sm">
                        <thead>
                          <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300">
                            <th className="py-2.5 px-3 text-start font-semibold">
                              {lang === 'ar' ? 'طرف المكون' : 'Component Pin'}
                            </th>
                            <th className="py-2.5 px-3 text-start font-semibold">
                              {lang === 'ar' ? 'منفذ اللوحة' : 'Board Pin'}
                            </th>
                            <th className="py-2.5 px-3 text-start font-semibold">
                              {lang === 'ar' ? 'الجهد / الإشارة' : 'Rail / Signal'}
                            </th>
                            <th className="py-2.5 px-3 text-start font-semibold">
                              {lang === 'ar' ? 'ملاحظة السلامة' : 'Safety Note'}
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                          {activeProject.wiringTable.map((row, idx) => (
                            <tr key={idx} className="align-top">
                              <td
                                dir="ltr"
                                className="py-2.5 px-3 font-mono text-xs text-slate-900 dark:text-slate-100 text-start"
                              >
                                {row.componentPin}
                              </td>
                              <td
                                dir="ltr"
                                className="py-2.5 px-3 font-mono text-xs font-semibold text-teal-700 dark:text-teal-400 text-start"
                              >
                                {row.boardPin}
                              </td>
                              <td
                                dir="ltr"
                                className="py-2.5 px-3 font-mono text-xs text-slate-600 dark:text-slate-300 text-start"
                              >
                                {row.railOrSignal}
                              </td>
                              <td className="py-2.5 px-3 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                                <BidiText text={t(row.note, lang)} lang={lang} />
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </section>
                </>
              )}

              {briefTab === 'code' && (
                <>
                  {/* Starter C++ Code (Strictly LTR) */}
                  <section className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                        {t(UI_STRINGS.projects.starterCode, lang)}
                      </h3>
                      <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => downloadSource(`${slugFile(activeProject)}.ino`, activeProject.starterCode)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-teal-600"
                      >
                        <Download className="w-3.5 h-3.5" aria-hidden="true" />
                        <span dir="ltr">.ino</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCopyCode(activeProject.starterCode)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-teal-600"
                      >
                        {copiedCode ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                        <span>
                          {copiedCode
                            ? t(UI_STRINGS.projects.copied, lang)
                            : t(UI_STRINGS.projects.copyCode, lang)}
                        </span>
                      </button>
                      </div>
                    </div>
                    <pre
                      dir="ltr"
                      className="rounded-lg bg-slate-950 border border-slate-800 p-4 text-xs font-mono text-slate-100 overflow-x-auto leading-6 text-start"
                    >
                      <code>{activeProject.starterCode}</code>
                    </pre>
                  </section>

                  {activeProject.companionCode && (
                    <section className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-900 dark:text-white">
                          <Terminal className="w-4 h-4 text-violet-600 dark:text-violet-400" aria-hidden="true" />
                          {t(activeProject.companionCode.title, lang)}
                        </h3>
                        <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            downloadSource(companionFilename(activeProject), activeProject.companionCode!.code)
                          }
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-teal-600"
                        >
                          <Download className="w-3.5 h-3.5" aria-hidden="true" />
                          <span dir="ltr">{companionFilename(activeProject)}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCopyCode(activeProject.companionCode!.code)}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-teal-600"
                        >
                          <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{t(UI_STRINGS.projects.copyCode, lang)}</span>
                        </button>
                        </div>
                      </div>
                      <pre
                        dir="ltr"
                        className="rounded-lg bg-slate-950 border border-violet-900/60 p-4 text-xs font-mono text-slate-100 overflow-x-auto leading-6 text-start max-h-[50vh]"
                      >
                        <code>{activeProject.companionCode.code}</code>
                      </pre>
                    </section>
                  )}

                  {/* Hardware Reality Check Warnings */}
                  <section className="rounded-lg border border-amber-300 dark:border-amber-800/70 bg-amber-50/75 dark:bg-amber-950/30 p-4 space-y-3">
                    <div className="flex items-center gap-2 text-amber-900 dark:text-amber-300">
                      <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <h3 className="text-sm font-bold">
                        {t(UI_STRINGS.projects.realityChecks, lang)}
                      </h3>
                    </div>
                    <ul className="space-y-2 text-sm text-amber-950 dark:text-amber-200/90 list-disc ps-5">
                      {activeProject.realityChecks.map((check, idx) => (
                        <li key={idx} className="leading-relaxed">
                          <BidiText text={t(check, lang)} lang={lang} />
                        </li>
                      ))}
                    </ul>
                  </section>

                  {/* Physical Hardware Bridge right below starter code */}
                  <HardwareBridgePanel
                    lang={lang}
                    projectId={activeProject.id}
                    titleEn={activeProject.title.en}
                    platform={activeProject.platform}
                    voltage={activeProject.voltage}
                    code={activeProject.starterCode}
                    wiringTable={activeProject.wiringTable}
                  />
                </>
              )}

              {briefTab === 'hardware' && (
                <div className="space-y-5">
                  <HardwareBridgePanel
                    lang={lang}
                    projectId={activeProject.id}
                    titleEn={activeProject.title.en}
                    platform={activeProject.platform}
                    voltage={activeProject.voltage}
                    code={activeProject.starterCode}
                    wiringTable={activeProject.wiringTable}
                  />

                  <section className="rounded-lg border border-amber-300 dark:border-amber-800/70 bg-amber-50/75 dark:bg-amber-950/30 p-4 space-y-2.5">
                    <div className="flex items-center gap-2 text-amber-900 dark:text-amber-300">
                      <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <h3 className="text-sm font-bold">
                        {lang === 'ar'
                          ? 'فحص السلامة قبل التوصيل بـ USB'
                          : 'Pre-Flash Wiring Safety Checklist'}
                      </h3>
                    </div>
                    <ul className="space-y-1.5 text-xs sm:text-sm text-amber-950 dark:text-amber-200/90 list-disc ps-5">
                      {activeProject.realityChecks.map((check, idx) => (
                        <li key={idx} className="leading-relaxed">
                          <BidiText text={t(check, lang)} lang={lang} />
                        </li>
                      ))}
                    </ul>
                  </section>
                </div>
              )}

              {briefTab === 'rubric' && (
                <section className="space-y-4">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {t(UI_STRINGS.projects.rubric, lang)}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {activeProject.rubric.map((lvl) => (
                      <div
                        key={lvl.level}
                        className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950 p-4 space-y-2"
                      >
                        <p className="text-xs font-bold text-teal-700 dark:text-teal-400">
                          {t(lvl.label, lang)}
                        </p>
                        <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                          <BidiText text={t(lvl.criteria, lang)} lang={lang} />
                        </p>
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </div>

            {/* Dialog Footer */}
            <div className="px-5 sm:px-6 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950 flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {activeProject.wiringTable.length}{' '}
                {lang === 'ar' ? 'نقاط توصيل موثّقة' : 'verified wiring connections'} ·{' '}
                {activeProject.realityChecks.length}{' '}
                {lang === 'ar' ? 'تحذيرات عتادية' : 'reality checks'}
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    onOpenMentor(buildProjectMentorContext(activeProject))
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 dark:bg-teal-500 dark:hover:bg-teal-400 text-white dark:text-slate-950 text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors"
                >
                  <Sparkles className="w-4 h-4" aria-hidden="true" />
                  <span>
                    {lang === 'ar'
                      ? 'اسأل م. أسامة'
                      : 'Ask Eng. Osama'}
                  </span>
                </button>
                {activeProject.fullModuleId === 'flagship-irrigation' && (
                  <button
                    type="button"
                    onClick={() => {
                      setActiveProject(null);
                      setFlagshipOpen(true);
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs sm:text-sm font-semibold whitespace-nowrap"
                  >
                    <Trophy className="w-4 h-4" aria-hidden="true" />
                    <span>{lang === 'ar' ? 'الوحدة التفاعلية الكاملة' : 'Full Interactive Module'}</span>
                  </button>
                )}
                {activeProject.linkedLessonId && (
                  <button
                    type="button"
                    onClick={() => {
                      const mod = labModuleFor(activeProject.linkedLessonId);
                      setActiveProject(null);
                      onLaunchLab(mod);
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-teal-600 dark:border-teal-400 text-teal-700 dark:text-teal-300 hover:bg-teal-50 dark:hover:bg-teal-950/40 text-xs sm:text-sm font-semibold whitespace-nowrap"
                  >
                    <Play className="w-4 h-4" aria-hidden="true" />
                    <span>{t(UI_STRINGS.path.launchLesson, lang)}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setActiveProject(null)}
                  className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  {t(UI_STRINGS.projects.close, lang)}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <FlagshipIrrigationModuleView
        lang={lang}
        open={flagshipOpen}
        onClose={() => setFlagshipOpen(false)}
        onOpenMentor={(ctx) => {
          setFlagshipOpen(false);
          onOpenMentor(ctx);
        }}
      />
    </div>
  );
};
