import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  FlaskConical,
  CheckCircle2,
  Cpu,
  Search,
  ShieldCheck,
  Wrench,
  X,
} from 'lucide-react';
import {
  GLOSSARY_ENTRIES,
  OWASP_IOT_CHECKLIST,
  REFERENCE_COMPONENTS,
  TROUBLESHOOTING_MATRIX,
} from '../data/curriculum';
import { t, UI_STRINGS } from '../lib/i18n';
import type { Language, VoltageRuleTag } from '../types';
import { BidiText } from './BidiText';
import { LabEncyclopediaView } from './LabEncyclopediaView';

type RefTab = 'encyclopedia' | 'components' | 'glossary' | 'troubleshooting' | 'security';
type RuleFilter = 'ALL' | VoltageRuleTag;
type DiagDomainFilter = 'all' | 'hardware' | 'code' | 'esp32';

interface ReferenceContentProps {
  lang: Language;
  compact?: boolean;
  initialTab?: RefTab;
  securityChecklistIds: string[];
  onToggleSecurityItem: (itemId: string) => void;
}

const RULE_LABELS: Record<
  RuleFilter,
  { en: string; ar: string }
> = {
  ALL: { en: 'All 12 Components', ar: 'جميع المكونات (12)' },
  '3V3_ONLY': { en: '3.3V Max (ESP32 Rule)', ar: 'حد 3.3V لـ ESP32' },
  ADC1_WIFI: { en: 'ADC1 vs ADC2 Wi-Fi', ar: 'تعارض ADC2 مع Wi-Fi' },
  EXT_POWER_GND: { en: 'External Power + Shared GND', ar: 'طاقة خارجية + GND مشترك' },
  '5V_TTL': { en: '5V Arduino Logic', ar: 'منطق 5V لـ Arduino' },
};

export const ReferenceContent: React.FC<ReferenceContentProps> = ({
  lang,
  compact = false,
  initialTab = 'encyclopedia',
  securityChecklistIds,
  onToggleSecurityItem,
}) => {
  const [activeTab, setActiveTab] = useState<RefTab>(initialTab);
  const [query, setQuery] = useState('');
  const [ruleFilter, setRuleFilter] = useState<RuleFilter>('ALL');
  const [diagDomain, setDiagDomain] = useState<DiagDomainFilter>('all');

  const q = query.trim().toLowerCase();

  const filteredComponents = useMemo(() => {
    return REFERENCE_COMPONENTS.filter((c) => {
      const ruleOk =
        ruleFilter === 'ALL' || c.voltageRuleTags.includes(ruleFilter);
      if (!ruleOk) return false;
      if (!q) return true;
      return [
        c.name.en,
        c.name.ar,
        c.partCode,
        c.operatingVoltage,
        c.summary.en,
        c.summary.ar,
        c.caution.en,
        c.caution.ar,
        ...c.pins,
      ]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [q, ruleFilter]);

  const filteredGlossary = useMemo(() => {
    if (!q) return GLOSSARY_ENTRIES;
    return GLOSSARY_ENTRIES.filter((g) =>
      [g.termEn, g.termAr, g.symbol ?? '', g.definition.en, g.definition.ar]
        .join(' ')
        .toLowerCase()
        .includes(q),
    );
  }, [q]);

  const filteredTroubleshooting = useMemo(() => {
    return TROUBLESHOOTING_MATRIX.filter((row) => {
      const domainOk = diagDomain === 'all' || row.domain === diagDomain;
      if (!domainOk) return false;
      if (!q) return true;
      return [
        row.symptom.en,
        row.symptom.ar,
        row.cause.en,
        row.cause.ar,
        row.fix.en,
        row.fix.ar,
        row.pinOrToken,
      ]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [q, diagDomain]);

  const checkedCount = OWASP_IOT_CHECKLIST.filter((i) =>
    securityChecklistIds.includes(i.id),
  ).length;
  const securityPct = Math.round(
    (checkedCount / OWASP_IOT_CHECKLIST.length) * 100,
  );

  return (
    <div className="space-y-6">
      {/* Primary Reference Tabs & Search */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label={t(UI_STRINGS.reference.title, lang)}
          className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
        >
          {(
            [
              { id: 'encyclopedia', icon: FlaskConical },
              { id: 'components', icon: Cpu },
              { id: 'troubleshooting', icon: Wrench },
              { id: 'security', icon: ShieldCheck },
              { id: 'glossary', icon: BookOpen },
            ] as const
          ).map(({ id, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs sm:text-sm font-medium whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-white dark:bg-slate-800 text-teal-700 dark:text-teal-300 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{t(UI_STRINGS.reference.tabs[id], lang)}</span>
              </button>
            );
          })}
        </div>

        {activeTab !== 'security' && (
          <div className="relative w-full lg:w-80">
            <Search
              className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t(UI_STRINGS.reference.searchPlaceholder, lang)}
              aria-label={t(UI_STRINGS.reference.searchPlaceholder, lang)}
              className="w-full h-9 ps-9 pe-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-teal-600 dark:focus:border-teal-400"
            />
          </div>
        )}
      </div>

      {/* Tab 0: Interactive Component & Lab Safety Encyclopedia (Signature Series) */}
      {activeTab === 'encyclopedia' && (
        <LabEncyclopediaView lang={lang} query={query} compact={compact} />
      )}

      {/* Tab 1: Quick component specs (12 Components + 3 Golden Voltage Rules) */}
      {activeTab === 'components' && (
        <div className="space-y-5">
          {/* 3 Golden Electrical Safety Rules Strip */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 rounded-xl border border-amber-300/80 dark:border-amber-800/70 bg-amber-50/60 dark:bg-amber-950/25 p-4 text-xs">
            <div className="space-y-1">
              <p className="font-bold text-amber-950 dark:text-amber-300">
                {lang === 'ar'
                  ? '1. قاعدة 5V مقابل 3.3V القصوى في ESP32'
                  : '1. 5V vs. 3.3V Max on ESP32'}
              </p>
              <p className="text-amber-900/90 dark:text-amber-200/80 leading-relaxed">
                <BidiText
                  text={
                    lang === 'ar'
                      ? 'Arduino Uno يعمل بـ 5V بينما ESP32 يتحمل 3.3V كحد أقصى؛ استخدم مقسم 1kΩ/2kΩ لمخرج HC-SR04 ECHO.'
                      : 'Arduino Uno uses 5V TTL, while ESP32 GPIOs are strictly 3.3V max. Divide 5V outputs (like HC-SR04 ECHO) via 1kΩ/2kΩ.'
                  }
                  lang={lang}
                />
              </p>
            </div>
            <div className="space-y-1">
              <p className="font-bold text-amber-950 dark:text-amber-300">
                {lang === 'ar'
                  ? '2. تعارض ADC2 مع Wi-Fi في ESP32'
                  : '2. ADC1 vs. ADC2 Wi-Fi Conflict'}
              </p>
              <p className="text-amber-900/90 dark:text-amber-200/80 leading-relaxed">
                <BidiText
                  text={
                    lang === 'ar'
                      ? 'منافذ ADC2 تتوقف أثناء عمل Wi-Fi؛ وصّل مجسات التربة و LDR دائماً بمنافذ ADC1 (GPIO32–GPIO39).'
                      : 'ESP32 ADC2 is disabled while Wi-Fi is active. Always wire analog sensors (soil, LDR, battery) to ADC1 (GPIO32–GPIO39).'
                  }
                  lang={lang}
                />
              </p>
            </div>
            <div className="space-y-1">
              <p className="font-bold text-amber-950 dark:text-amber-300">
                {lang === 'ar'
                  ? '3. طاقة خارجية للمحركات + GND مشترك'
                  : '3. External Motor Power + Shared GND'}
              </p>
              <p className="text-amber-900/90 dark:text-amber-200/80 leading-relaxed">
                <BidiText
                  text={
                    lang === 'ar'
                      ? 'لا تغذِّ SG90 أو L298N من منافذ اللوحة؛ استخدم بطارية/محولاً خارجياً مع ربط خط GND مشترك دائماً.'
                      : 'Never power SG90 servos or L298N motors from MCU pins. Use an external battery/supply and share a common GND rail.'
                  }
                  lang={lang}
                />
              </p>
            </div>
          </div>

          {/* Safety Rule Interactive Filter Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div
              role="group"
              aria-label={lang === 'ar' ? 'تصفية قواعد السلامة' : 'Filter by voltage safety rule'}
              className="flex flex-wrap items-center gap-1.5"
            >
              {(
                ['ALL', '3V3_ONLY', 'ADC1_WIFI', 'EXT_POWER_GND', '5V_TTL'] as const
              ).map((tag) => {
                const active = ruleFilter === tag;
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setRuleFilter(tag)}
                    aria-pressed={active}
                    className={`px-3 py-1.5 rounded-md border text-xs font-medium whitespace-nowrap transition-colors ${
                      active
                        ? 'border-teal-600 dark:border-teal-400 bg-teal-50 dark:bg-teal-950/50 text-teal-800 dark:text-teal-300'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:border-slate-400'
                    }`}
                  >
                    {t(RULE_LABELS[tag], lang)}
                  </button>
                );
              })}
            </div>
            <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {filteredComponents.length} / {REFERENCE_COMPONENTS.length}
            </span>
          </div>

          <div
            className={`grid grid-cols-1 ${
              compact ? '' : 'md:grid-cols-2'
            } gap-5`}
          >
            {filteredComponents.map((comp) => (
              <article
                key={comp.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span>{t(comp.category, lang)}</span>
                    <span
                      dir="ltr"
                      className="font-mono font-semibold text-teal-700 dark:text-teal-400"
                    >
                      {comp.operatingVoltage}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    <BidiText text={t(comp.name, lang)} lang={lang} plain />
                  </h3>
                  <p
                    dir="ltr"
                    className="text-xs font-mono text-slate-500 dark:text-slate-400 text-start"
                  >
                    {comp.partCode}
                  </p>
                </div>

                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  <BidiText text={t(comp.summary, lang)} lang={lang} />
                </p>

                <div className="space-y-1.5">
                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {lang === 'ar' ? 'المنافذ الرئيسية' : 'Key Pinout'}
                  </p>
                  <div
                    dir="ltr"
                    className="text-xs font-mono text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-md px-3 py-2 text-start leading-relaxed"
                  >
                    {comp.pins.join('  ·  ')}
                  </div>
                </div>

                <pre
                  dir="ltr"
                  className="text-xs font-mono bg-slate-950 text-teal-200 rounded-md p-3 overflow-x-auto text-start"
                >
                  <code>{comp.codeSnippet}</code>
                </pre>

                <div className="flex items-start gap-2 text-xs text-amber-900 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 rounded-md p-3">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <p className="leading-relaxed">
                    <BidiText text={t(comp.caution, lang)} lang={lang} />
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* Tab 2: Searchable Symptom-to-Fix Diagnostic Tool */}
      {activeTab === 'troubleshooting' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              role="group"
              aria-label={lang === 'ar' ? 'تصفية نوع العطل' : 'Filter diagnostic domain'}
              className="flex flex-wrap items-center gap-1.5"
            >
              {(
                [
                  { id: 'all', label: UI_STRINGS.reference.domainAll },
                  { id: 'esp32', label: UI_STRINGS.reference.domainEsp32 },
                  { id: 'hardware', label: UI_STRINGS.reference.domainHardware },
                  { id: 'code', label: UI_STRINGS.reference.domainCode },
                ] as const
              ).map(({ id, label }) => {
                const active = diagDomain === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setDiagDomain(id)}
                    aria-pressed={active}
                    className={`px-3 py-1.5 rounded-md border text-xs font-medium whitespace-nowrap transition-colors ${
                      active
                        ? 'border-teal-600 dark:border-teal-400 bg-teal-50 dark:bg-teal-950/50 text-teal-800 dark:text-teal-300'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:border-slate-400'
                    }`}
                  >
                    {t(label, lang)}
                  </button>
                );
              })}
            </div>
            <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {filteredTroubleshooting.length}{' '}
              {lang === 'ar' ? 'حالة تشخيص' : 'diagnostic cases'}
            </span>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-start border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 text-xs font-semibold text-slate-600 dark:text-slate-300">
                    <th className="py-3 px-4 text-start">
                      {t(UI_STRINGS.reference.symptom, lang)}
                    </th>
                    <th className="py-3 px-4 text-start">
                      {t(UI_STRINGS.reference.cause, lang)}
                    </th>
                    <th className="py-3 px-4 text-start">
                      {t(UI_STRINGS.reference.fix, lang)}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
                  {filteredTroubleshooting.map((row) => (
                    <tr key={row.id} className="align-top">
                      <td className="py-3.5 px-4 space-y-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                          <span className="font-semibold text-amber-700 dark:text-amber-400">
                            {row.domain === 'esp32'
                              ? t(UI_STRINGS.reference.domainEsp32, lang)
                              : row.domain === 'hardware'
                              ? t(UI_STRINGS.reference.domainHardware, lang)
                              : t(UI_STRINGS.reference.domainCode, lang)}
                          </span>
                          <span aria-hidden="true">·</span>
                          <code
                            dir="ltr"
                            className="font-mono text-teal-700 dark:text-teal-400"
                          >
                            {row.pinOrToken}
                          </code>
                        </div>
                        <p className="font-medium text-slate-900 dark:text-white leading-snug">
                          <BidiText text={t(row.symptom, lang)} lang={lang} />
                        </p>
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300 leading-relaxed">
                        <BidiText text={t(row.cause, lang)} lang={lang} />
                      </td>
                      <td className="py-3.5 px-4 text-slate-800 dark:text-slate-100 leading-relaxed">
                        <BidiText text={t(row.fix, lang)} lang={lang} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Pre-Deployment OWASP IoT Security Checklist (Levels 3-4) */}
      {activeTab === 'security' && (
        <div className="space-y-5">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {lang === 'ar'
                    ? 'قائمة التحقق الأمني قبل النشر (مشاريع المستويين 3 و 4)'
                    : 'Pre-Deployment OWASP IoT Security Audit (Levels 3–4)'}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                  {lang === 'ar'
                    ? 'تحقق من كل بند قبل ربط عقد ESP32 بشبكة المدرسة أو نشرها ميدانياً؛ تُحفظ حالة القائمة تلقائياً.'
                    : 'Verify every safeguard before connecting ESP32 nodes to school Wi-Fi or deploying field prototypes. Progress persists automatically.'}
                </p>
              </div>
              <div className="text-start sm:text-end shrink-0">
                <p
                  dir="ltr"
                  className="text-xl font-bold text-teal-700 dark:text-teal-400 font-mono tabular-nums"
                >
                  {checkedCount} / {OWASP_IOT_CHECKLIST.length} ({securityPct}%)
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {checkedCount === OWASP_IOT_CHECKLIST.length
                    ? lang === 'ar'
                      ? 'جاهز للنشر الآمن'
                      : 'Deployment Ready'
                    : lang === 'ar'
                    ? 'قيد المراجعة الأمنية'
                    : 'Audit In Progress'}
                </p>
              </div>
            </div>

            <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-teal-600 dark:bg-teal-400 transition-all duration-300"
                style={{ width: `${securityPct}%` }}
              />
            </div>
          </div>

          <div className="space-y-3">
            {OWASP_IOT_CHECKLIST.map((item) => {
              const checked = securityChecklistIds.includes(item.id);
              return (
                <label
                  key={item.id}
                  className={`flex items-start gap-3.5 p-4 rounded-xl border cursor-pointer transition-colors ${
                    checked
                      ? 'border-teal-500/50 dark:border-teal-500/40 bg-teal-50/40 dark:bg-teal-950/25'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => onToggleSecurityItem(item.id)}
                    className="mt-1 w-4 h-4 accent-teal-600 shrink-0"
                  />
                  <div className="space-y-1 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <code
                        dir="ltr"
                        className="font-mono font-semibold text-teal-700 dark:text-teal-400"
                      >
                        {item.owaspRef}
                      </code>
                      <span aria-hidden="true">·</span>
                      <span>{t(item.category, lang)}</span>
                      <span aria-hidden="true">·</span>
                      <span dir="ltr" className="font-mono">
                        {item.appliesTo}
                      </span>
                      {checked && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400">
                            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                            {lang === 'ar' ? 'تم التحقق' : 'Verified'}
                          </span>
                        </>
                      )}
                    </div>
                    <p className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                      <BidiText text={t(item.title, lang)} lang={lang} plain />
                    </p>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      <BidiText text={t(item.detail, lang)} lang={lang} />
                    </p>
                  </div>
                </label>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab 4: Bilingual Technical Glossary */}
      {activeTab === 'glossary' && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 divide-y divide-slate-200 dark:divide-slate-800">
          {filteredGlossary.map((entry) => (
            <div key={entry.id} className="p-4 sm:p-5 space-y-2">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div className="flex flex-wrap items-baseline gap-2.5">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {lang === 'ar' ? entry.termAr : entry.termEn}
                  </h3>
                  <span className="text-sm text-slate-500 dark:text-slate-400">
                    <bdi dir={lang === 'ar' ? 'ltr' : 'rtl'}>
                      {lang === 'ar' ? entry.termEn : entry.termAr}
                    </bdi>
                  </span>
                </div>
                {entry.symbol && (
                  <code
                    dir="ltr"
                    className="text-xs font-mono text-teal-700 dark:text-teal-400"
                  >
                    {entry.symbol}
                  </code>
                )}
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                <BidiText text={t(entry.definition, lang)} lang={lang} />
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

interface ReferencePageProps {
  lang: Language;
  securityChecklistIds: string[];
  onToggleSecurityItem: (itemId: string) => void;
}

export const ReferencePageView: React.FC<ReferencePageProps> = ({
  lang,
  securityChecklistIds,
  onToggleSecurityItem,
}) => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10 space-y-8">
      <div className="space-y-2 max-w-3xl">
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
          {t(UI_STRINGS.reference.title, lang)}
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          <BidiText text={t(UI_STRINGS.reference.subtitle, lang)} lang={lang} />
        </p>
      </div>
      <ReferenceContent
        lang={lang}
        securityChecklistIds={securityChecklistIds}
        onToggleSecurityItem={onToggleSecurityItem}
      />
    </div>
  );
};

interface ReferenceDrawerProps {
  lang: Language;
  open: boolean;
  onClose: () => void;
  securityChecklistIds: string[];
  onToggleSecurityItem: (itemId: string) => void;
}

export const ReferenceDrawer: React.FC<ReferenceDrawerProps> = ({
  lang,
  open,
  onClose,
  securityChecklistIds,
  onToggleSecurityItem,
}) => {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="ref-drawer-title"
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/50 backdrop-blur-xs"
    >
      <div className="w-full max-w-2xl h-full bg-white dark:bg-slate-950 border-s border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
          <h2
            id="ref-drawer-title"
            className="text-lg font-bold text-slate-900 dark:text-white"
          >
            {t(UI_STRINGS.reference.title, lang)}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t(UI_STRINGS.projects.close, lang)}
            className="p-2 rounded-md text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-5">
          <ReferenceContent
            lang={lang}
            compact
            securityChecklistIds={securityChecklistIds}
            onToggleSecurityItem={onToggleSecurityItem}
          />
        </div>
      </div>
    </div>
  );
};
