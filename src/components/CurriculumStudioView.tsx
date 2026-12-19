import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpenCheck,
  CheckCircle2,
  ClipboardList,
  Cpu,
  GraduationCap,
  Layers,
  MonitorPlay,
  Printer,
  ShieldCheck,
} from 'lucide-react';
import {
  K12_PROJECTS,
  PJBL_STEPS,
  TWS_STRANDS,
  getProjectsForGrade,
  getRubric,
  gradeBandFor,
} from '../data/k12Curriculum';
import type { CurriculumProject } from '../data/k12CurriculumTypes';
import {
  buildBillOfMaterials,
  buildCoverageMap,
  checkProject,
  totalLessonMinutes,
} from '../lib/curriculumChecks';
import { t } from '../lib/i18n';
import type { Language, NavSection } from '../types';
import { BidiText } from './BidiText';

interface CurriculumStudioViewProps {
  lang: Language;
  onNavigate: (nav: NavSection) => void;
}

const GRADE_TABS = [0, 1, 2, 3, 4, 5, 6, 7, 10];

const L = {
  kicker: { en: 'K-12 STEM & PjBL · Arduino and ESP32', ar: 'STEM والتعلم بالمشاريع من الروضة حتى الصف 12 · Arduino وESP32' },
  title: { en: 'Curriculum Studio', ar: 'استوديو المناهج' },
  subtitle: {
    en: 'Plan, align and deliver a standards-mapped physical-computing curriculum for Gulf schools. Every project follows the same four-step PjBL cycle and is simulated before it is built.',
    ar: 'خطّط لمنهج حوسبة مادية مرتبط بالمعايير لمدارس الخليج، ووائمه ونفّذه. يتبع كل مشروع دورة التعلم بالمشاريع ذات الخطوات الأربع، ويُحاكى قبل بنائه.',
  },
  gradeLabel: (g: number) =>
    g === 0
      ? { en: 'KG', ar: 'الروضة' }
      : g === 7
        ? { en: 'G7–9', ar: 'الصفوف 7–9' }
        : g === 10
          ? { en: 'G10–12', ar: 'الصفوف 10–12' }
          : { en: `Grade ${g}`, ar: `الصف ${g}` },
  semester: (s: number) => ({ en: `Semester ${s}`, ar: `الفصل ${s === 1 ? 'الأول' : 'الثاني'}` }),
  proposed: { en: 'Proposed band', ar: 'مرحلة مقترحة' },
  proposedBody: {
    en: 'This band is planned. Projects will be added here and mapped to the matching curriculum framework.',
    ar: 'هذه المرحلة قيد التخطيط. ستُضاف المشاريع هنا وتُربط بإطار المنهج المناسب.',
  },
  existingBody: {
    en: 'Grades 10–12 use the existing capstone modules (Falaj, HVAC, Solar Wiper, Rover, Smart Irrigation, ESP32 MQTT).',
    ar: 'تستخدم الصفوف 10–12 الوحدات الختامية الحالية: الفلج، والتكييف، وماسحة الألواح، والمركبة، والري الذكي، وESP32 MQTT.',
  },
  openProjects: { en: 'Open capstone projects', ar: 'افتح المشاريع الختامية' },
  drivingQuestion: { en: 'Driving question', ar: 'السؤال المحوري' },
  objectives: { en: 'Curriculum objectives', ar: 'أهداف المنهج' },
  concepts: { en: 'Core STEM & computing concepts', ar: 'مفاهيم STEM والبرمجة الأساسية' },
  vocabulary: { en: 'Key vocabulary', ar: 'المفردات الأساسية' },
  gulf: { en: 'Gulf context', ar: 'السياق الخليجي' },
  hardware: { en: 'Hardware, wiring & safety', ar: 'الأجهزة والتوصيل والسلامة' },
  components: { en: 'Components per team', ar: 'القطع لكل فريق' },
  pin: { en: 'Pin', ar: 'المنفذ' },
  connects: { en: 'Connects to', ar: 'يتصل بـ' },
  safety: { en: 'Safety checklist', ar: 'قائمة السلامة' },
  sim: { en: 'Simulate first', ar: 'المحاكاة أولاً' },
  lessons: { en: 'Lesson sequence (PjBL cycle)', ar: 'تسلسل الحصص (دورة التعلم بالمشاريع)' },
  teacher: { en: 'Teacher', ar: 'المعلم' },
  student: { en: 'Students', ar: 'الطلاب' },
  minutes: { en: 'min', ar: 'دقيقة' },
  diff: { en: 'Differentiation', ar: 'التمايز' },
  support: { en: 'Support', ar: 'دعم' },
  core: { en: 'Core', ar: 'أساسي' },
  extension: { en: 'Extension', ar: 'إثراء' },
  rubric: { en: 'Assessment rubric', ar: 'سلم التقدير' },
  checksOk: { en: 'All tier and safety checks pass', ar: 'اجتازت جميع فحوص المستوى والسلامة' },
  print: { en: 'Print teacher pack', ar: 'طباعة حزمة المعلم' },
  coverage: { en: 'Coverage map', ar: 'خريطة التغطية' },
  unit: { en: 'Unit', ar: 'الوحدة' },
  codes: { en: 'Objective codes', ar: 'رموز الأهداف' },
  taughtBy: { en: 'Taught by', ar: 'يُدرَّس في' },
  linkOnly: { en: 'cross-curricular link', ar: 'ربط بين المواد' },
  bom: { en: 'Bill of materials', ar: 'قائمة المواد' },
  teams: { en: 'Teams per class', ar: 'عدد الفرق في الصف' },
  total: { en: 'Total', ar: 'الإجمالي' },
  bomNote: {
    en: 'Kits are reused across both semesters, so each part is counted at its highest per-team need.',
    ar: 'تُستخدم الأطقم في الفصلين، لذا تُحسب كل قطعة بأعلى احتياج للفريق الواحد.',
  },
  tws: { en: 'Thinking and Working Scientifically', ar: 'التفكير والعمل بأسلوب علمي' },
};

const Section: React.FC<{ icon: React.ReactNode; title: string; children: React.ReactNode }> = ({
  icon,
  title,
  children,
}) => (
  <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3 break-inside-avoid">
    <h3 className="flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-white">
      <span className="text-teal-600 dark:text-teal-400" aria-hidden="true">
        {icon}
      </span>
      {title}
    </h3>
    {children}
  </section>
);

export const CurriculumStudioView: React.FC<CurriculumStudioViewProps> = ({ lang, onNavigate }) => {
  const [grade, setGrade] = useState(1);
  const [teams, setTeams] = useState(6);
  const gradeProjects = useMemo(() => getProjectsForGrade(grade), [grade]);
  const [selectedId, setSelectedId] = useState<string>(K12_PROJECTS[0].id);
  const selected: CurriculumProject | undefined =
    gradeProjects.find((p) => p.id === selectedId) ?? gradeProjects[0];
  const band = gradeBandFor(grade);
  const coverage = useMemo(() => buildCoverageMap(gradeProjects), [gradeProjects]);
  const bom = useMemo(() => buildBillOfMaterials(gradeProjects, teams), [gradeProjects, teams]);
  const issues = selected ? checkProject(selected) : [];
  const rubric = selected ? getRubric(selected.rubricId) : undefined;
  const tx = (text: { en: string; ar: string }) => t(text, lang);
  const projectTitle = (id: string) => {
    const p = K12_PROJECTS.find((x) => x.id === id);
    return p ? `${p.sequenceNo}. ${tx(p.title)}` : id;
  };

  const selectGrade = (g: number) => {
    setGrade(g);
    const first = getProjectsForGrade(g)[0];
    if (first) setSelectedId(first.id);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10 space-y-8">
      <header className="space-y-2 max-w-3xl print:hidden">
        <p className="text-xs font-semibold uppercase tracking-wide text-teal-700 dark:text-teal-400">{tx(L.kicker)}</p>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">{tx(L.title)}</h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">{tx(L.subtitle)}</p>
      </header>

      {/* Grade selector */}
      <nav aria-label={tx(L.title)} className="flex flex-wrap gap-2 print:hidden">
        {GRADE_TABS.map((g) => {
          const active = grade === g || (g === 7 && grade >= 7 && grade <= 9) || (g === 10 && grade >= 10);
          return (
            <button
              key={g}
              type="button"
              onClick={() => selectGrade(g)}
              aria-pressed={active}
              className={`rounded-full px-4 py-1.5 text-sm font-medium border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 ${
                active
                  ? 'bg-teal-700 border-teal-700 text-white'
                  : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-teal-600'
              }`}
            >
              {tx(L.gradeLabel(g))}
            </button>
          );
        })}
      </nav>

      {/* Grade band summary */}
      {band && (
        <div className="rounded-2xl border border-teal-200 dark:border-teal-900 bg-teal-50/70 dark:bg-teal-950/40 p-5 flex flex-col sm:flex-row sm:items-start gap-4 print:hidden">
          <Layers className="w-6 h-6 text-teal-700 dark:text-teal-400 shrink-0" aria-hidden="true" />
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-semibold text-slate-900 dark:text-white">{tx(band.title)}</h2>
              <span className="rounded-full bg-white dark:bg-slate-900 border border-teal-300 dark:border-teal-800 px-2 py-0.5 text-[11px] font-mono text-teal-800 dark:text-teal-300">
                {band.tier}
              </span>
              {band.source === 'proposed' && (
                <span className="rounded-full border border-dashed border-amber-500 px-2 py-0.5 text-[11px] text-amber-700 dark:text-amber-300">
                  {tx(L.proposed)}
                </span>
              )}
            </div>
            <p className="text-sm text-slate-700 dark:text-slate-300">
              <BidiText text={tx(band.hardwareApproach)} lang={lang} />
            </p>
          </div>
        </div>
      )}

      {gradeProjects.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center space-y-3">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {band?.source === 'existing_app' ? tx(L.existingBody) : tx(L.proposedBody)}
          </p>
          {band?.source === 'existing_app' && (
            <button
              type="button"
              onClick={() => onNavigate('projects')}
              className="rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-sm font-medium px-4 py-2"
            >
              {tx(L.openProjects)}
            </button>
          )}
        </div>
      ) : (
        <>
          {/* Year plan: two semesters */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 print:hidden">
            {gradeProjects.map((p) => {
              const active = selected?.id === p.id;
              const pIssues = checkProject(p);
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelectedId(p.id)}
                  aria-pressed={active}
                  className={`text-start rounded-2xl border p-5 space-y-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 ${
                    active
                      ? 'border-teal-600 bg-white dark:bg-slate-900 ring-2 ring-teal-600/30'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-teal-400'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-amber-700 dark:text-amber-400">
                      {tx(L.semester(p.semester))} · #{p.sequenceNo}
                    </span>
                    {pIssues.length === 0 ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" aria-label={tx(L.checksOk)} />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-amber-600" aria-hidden="true" />
                    )}
                  </div>
                  <p className="font-semibold text-slate-900 dark:text-white">{tx(p.title)}</p>
                  <p className="text-sm text-slate-600 dark:text-slate-300 italic">
                    <BidiText text={tx(p.drivingQuestion)} lang={lang} />
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {p.objectives.map((o) => tx(o.unit)).join(' · ')}
                  </p>
                </button>
              );
            })}
          </div>

          {selected && (
            <article className="space-y-5" aria-labelledby="studio-project-title">
              <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-teal-700 dark:text-teal-400">
                    {tx(L.gradeLabel(selected.grade))} · {tx(L.semester(selected.semester))} ·{' '}
                    {totalLessonMinutes(selected)} {tx(L.minutes)}
                  </p>
                  <h2 id="studio-project-title" className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                    {tx(selected.title)}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-2 self-start rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:border-teal-600 print:hidden"
                >
                  <Printer className="w-4 h-4" aria-hidden="true" />
                  {tx(L.print)}
                </button>
              </div>

              <div
                role="status"
                className={`rounded-xl px-4 py-3 text-sm flex items-start gap-2 ${
                  issues.length === 0
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300'
                    : 'bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200'
                }`}
              >
                {issues.length === 0 ? (
                  <>
                    <ShieldCheck className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
                    {tx(L.checksOk)}
                  </>
                ) : (
                  <ul className="space-y-1">
                    {issues.map((issue, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
                        <BidiText text={tx(issue.message)} lang={lang} />
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <Section icon={<BookOpenCheck className="w-5 h-5" />} title={tx(L.drivingQuestion)}>
                  <p className="text-slate-800 dark:text-slate-100 font-medium">
                    <BidiText text={tx(selected.drivingQuestion)} lang={lang} />
                  </p>
                  <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 pt-2">{tx(L.objectives)}</h4>
                  <ul className="text-sm text-slate-700 dark:text-slate-300 space-y-1">
                    {selected.objectives.map((o, i) => (
                      <li key={i}>
                        <span className="font-medium">{tx(o.unit)}</span>{' '}
                        <span className="font-mono text-xs" dir="ltr">
                          {o.codes.length ? `(${o.codes.join(', ')})` : `(${tx(L.linkOnly)})`}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 pt-2">{tx(L.concepts)}</h4>
                  <p className="text-sm text-slate-700 dark:text-slate-300">
                    <BidiText text={tx(selected.stemConcepts)} lang={lang} />
                  </p>
                  <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 pt-2">{tx(L.vocabulary)}</h4>
                  <div className="flex flex-wrap gap-1.5">
                    {selected.vocabulary.map((v, i) => (
                      <span
                        key={i}
                        className="rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 text-xs text-slate-700 dark:text-slate-200"
                      >
                        {v.en} · {v.ar}
                      </span>
                    ))}
                  </div>
                  {selected.gulfContext && (
                    <>
                      <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 pt-2">{tx(L.gulf)}</h4>
                      <p className="text-sm text-slate-700 dark:text-slate-300">
                        <BidiText text={tx(selected.gulfContext)} lang={lang} />
                      </p>
                    </>
                  )}
                </Section>

                <Section icon={<Cpu className="w-5 h-5" />} title={tx(L.hardware)}>
                  <p className="text-xs text-slate-500 dark:text-slate-400" dir="ltr">
                    {selected.board === 'esp32_devkit' ? 'ESP32 DevKit · 3.3V' : 'Arduino Uno · 5V'} ·{' '}
                    {selected.software.join(' · ')}
                  </p>
                  <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300">{tx(L.components)}</h4>
                  <ul className="text-sm text-slate-700 dark:text-slate-300 list-disc ps-5" dir="ltr">
                    {selected.components.map((c) => (
                      <li key={c.name}>
                        {c.qtyPerTeam} × {c.name}
                      </li>
                    ))}
                  </ul>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm" dir="ltr">
                      <thead>
                        <tr className="text-start text-xs text-slate-500 dark:text-slate-400">
                          <th className="text-start py-1 pe-3">{tx(L.pin)}</th>
                          <th className="text-start py-1">{tx(L.connects)}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {selected.pinMap.map((p) => (
                          <tr key={p.pin} className="border-t border-slate-100 dark:border-slate-800 align-top">
                            <td className="py-1.5 pe-3 font-mono text-xs whitespace-nowrap text-teal-800 dark:text-teal-300">
                              {p.pin}
                            </td>
                            <td className="py-1.5 text-slate-700 dark:text-slate-300">
                              {p.connectsTo}
                              {p.note && (
                                <span className="block text-xs text-amber-700 dark:text-amber-300" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
                                  {tx(p.note)}
                                </span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300">{tx(L.safety)}</h4>
                  <ul className="text-sm text-slate-700 dark:text-slate-300 space-y-1">
                    {selected.safetyChecks.map((s, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <ShieldCheck className="w-4 h-4 mt-0.5 shrink-0 text-emerald-600" aria-hidden="true" />
                        <BidiText text={tx(s)} lang={lang} />
                      </li>
                    ))}
                  </ul>
                  <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    <MonitorPlay className="w-4 h-4" aria-hidden="true" />
                    {tx(L.sim)}
                  </h4>
                  <p className="text-sm text-slate-700 dark:text-slate-300">
                    <BidiText text={tx(selected.simulation.note)} lang={lang} />
                  </p>
                </Section>
              </div>

              <Section icon={<ClipboardList className="w-5 h-5" />} title={tx(L.lessons)}>
                <ol className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
                  {selected.lessons.map((lesson, i) => {
                    const meta = PJBL_STEPS.find((s) => s.step === lesson.step);
                    return (
                      <li key={lesson.step} className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-2">
                        <p className="text-xs font-semibold text-amber-700 dark:text-amber-400">
                          {i + 1}. {meta ? tx(meta.name) : lesson.step} · {lesson.minutes} {tx(L.minutes)}
                        </p>
                        <p className="text-sm text-slate-800 dark:text-slate-100">
                          <span className="font-semibold">{tx(L.student)}: </span>
                          <BidiText text={tx(lesson.studentTask)} lang={lang} />
                        </p>
                        <p className="text-xs text-slate-600 dark:text-slate-400">
                          <span className="font-semibold">{tx(L.teacher)}: </span>
                          <BidiText text={tx(lesson.teacherNotes)} lang={lang} />
                        </p>
                        {meta && (
                          <p className="text-[11px] text-teal-700 dark:text-teal-400">
                            {tx(L.tws)}: {meta.tws.map((s) => tx(TWS_STRANDS[s])).join(', ')}
                          </p>
                        )}
                      </li>
                    );
                  })}
                </ol>
              </Section>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <Section icon={<GraduationCap className="w-5 h-5" />} title={tx(L.diff)}>
                  <dl className="text-sm space-y-2">
                    {(['support', 'core', 'extension'] as const).map((k) => (
                      <div key={k}>
                        <dt className="font-semibold text-slate-800 dark:text-slate-100">{tx(L[k])}</dt>
                        <dd className="text-slate-700 dark:text-slate-300">
                          <BidiText text={tx(selected.differentiation[k])} lang={lang} />
                        </dd>
                      </div>
                    ))}
                  </dl>
                </Section>
                {rubric && (
                  <Section icon={<CheckCircle2 className="w-5 h-5" />} title={`${tx(L.rubric)}: ${tx(rubric.name)}`}>
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs">
                        <tbody>
                          {rubric.criteria.map((c) => (
                            <tr key={c.id} className="border-t border-slate-100 dark:border-slate-800">
                              <th scope="row" className="text-start py-1.5 pe-2 font-semibold text-slate-800 dark:text-slate-100">
                                {tx(c.name)}
                              </th>
                              {c.levels.map((lv, i) => (
                                <td key={i} className="py-1.5 px-1 text-slate-600 dark:text-slate-400">
                                  {i + 1}. {tx(lv)}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </Section>
                )}
              </div>
            </article>
          )}

          {/* Coverage map + bill of materials for the grade */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 print:hidden">
            <Section icon={<BookOpenCheck className="w-5 h-5" />} title={`${tx(L.coverage)} · ${tx(L.gradeLabel(grade))}`}>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-xs text-slate-500 dark:text-slate-400">
                      <th className="text-start py-1 pe-2">{tx(L.unit)}</th>
                      <th className="text-start py-1 pe-2">{tx(L.codes)}</th>
                      <th className="text-start py-1">{tx(L.taughtBy)}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {coverage.map((row) => (
                      <tr key={row.unit.en} className="border-t border-slate-100 dark:border-slate-800 align-top">
                        <td className="py-1.5 pe-2 text-slate-800 dark:text-slate-100">{tx(row.unit)}</td>
                        <td className="py-1.5 pe-2 font-mono text-xs" dir="ltr">
                          {row.codes.length ? row.codes.join(', ') : '—'}
                        </td>
                        <td className="py-1.5 text-slate-600 dark:text-slate-300">
                          {row.projectIds.map(projectTitle).join(', ')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Section>

            <Section icon={<Cpu className="w-5 h-5" />} title={`${tx(L.bom)} · ${tx(L.gradeLabel(grade))}`}>
              <label className="flex items-center gap-3 text-sm text-slate-700 dark:text-slate-300">
                {tx(L.teams)}
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={teams}
                  onChange={(e) => setTeams(Math.min(20, Math.max(1, Number(e.target.value) || 1)))}
                  className="w-20 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1"
                />
              </label>
              <div className="overflow-x-auto">
                <table className="w-full text-sm" dir="ltr">
                  <tbody>
                    {bom.map((line) => (
                      <tr key={line.name} className="border-t border-slate-100 dark:border-slate-800">
                        <td className="py-1.5 pe-2 text-slate-700 dark:text-slate-300">{line.name}</td>
                        <td className="py-1.5 text-end font-mono text-xs text-slate-500">
                          {line.qtyPerTeam} × {teams}
                        </td>
                        <td className="py-1.5 ps-3 text-end font-semibold text-slate-900 dark:text-white">{line.total}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">{tx(L.bomNote)}</p>
            </Section>
          </div>
        </>
      )}
    </div>
  );
};
