import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Atom,
  CheckCircle2,
  ChevronDown,
  CircuitBoard,
  Cpu,
  FlaskConical,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { ENCYCLOPEDIA_RULES, LAB_ENCYCLOPEDIA } from '../data/labEncyclopediaData';
import { SIGNATURE_PROJECTS } from '../data/signatureProjectsData';
import { checkDivider, classifyEsp32Pin, ESP32_EXPOSED_GPIOS } from '../lib/labSafety';
import { t } from '../lib/i18n';
import type { EncyclopediaCard, EncyclopediaRuleTag, Language } from '../types';
import { BidiText } from './BidiText';

type CardFace = 'physics' | 'pinout' | 'protection' | 'checklist';
type RuleFilter = 'ALL' | EncyclopediaRuleTag;

interface LabEncyclopediaViewProps {
  lang: Language;
  query: string;
  compact?: boolean;
}

const KIND_LABEL: Record<EncyclopediaCard['kind'], { en: string; ar: string }> = {
  board: { en: 'Microcontroller', ar: 'متحكم دقيق' },
  sensor: { en: 'Sensor', ar: 'مستشعر' },
  actuator: { en: 'Actuator', ar: 'مشغّل' },
  driver: { en: 'Power driver', ar: 'مشغّل قدرة' },
  safety: { en: 'Lab safety', ar: 'سلامة المختبر' },
};

const TAG_STYLE: Record<EncyclopediaRuleTag, string> = {
  '5V_TTL': 'border-sky-300 dark:border-sky-800 text-sky-800 dark:text-sky-300 bg-sky-50 dark:bg-sky-950/40',
  '3V3_ONLY': 'border-rose-300 dark:border-rose-800 text-rose-800 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/40',
  ADC1_WIFI: 'border-violet-300 dark:border-violet-800 text-violet-800 dark:text-violet-300 bg-violet-50 dark:bg-violet-950/40',
  ISOLATED_POWER: 'border-amber-300 dark:border-amber-800 text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40',
  LAB_SAFETY: 'border-orange-300 dark:border-orange-800 text-orange-800 dark:text-orange-300 bg-orange-50 dark:bg-orange-950/40',
};

const projectTitle = (id: string, lang: Language) => {
  const p = SIGNATURE_PROJECTS.find((x) => x.id === id);
  return p ? t(p.title, lang) : id;
};

export const LabEncyclopediaView: React.FC<LabEncyclopediaViewProps> = ({ lang, query, compact = false }) => {
  const [ruleFilter, setRuleFilter] = useState<RuleFilter>('ALL');
  const [openId, setOpenId] = useState<string | null>(LAB_ENCYCLOPEDIA[0]?.id ?? null);
  const [faces, setFaces] = useState<Record<string, CardFace>>({});
  const [checks, setChecks] = useState<Record<string, boolean>>({});

  const q = query.trim().toLowerCase();

  const cards = useMemo(
    () =>
      LAB_ENCYCLOPEDIA.filter((c) => {
        if (ruleFilter !== 'ALL' && !c.ruleTags.includes(ruleFilter)) return false;
        if (!q) return true;
        return [
          c.name.en,
          c.name.ar,
          c.partCode,
          c.logicVoltage,
          c.summary.en,
          c.summary.ar,
          c.physics.title.en,
          c.physics.title.ar,
          c.physics.formula ?? '',
          c.commonMistake.en,
          c.commonMistake.ar,
          ...c.pinout.map((p) => `${p.pin} ${p.role.en} ${p.role.ar}`),
          ...c.protection.map((p) => `${p.en} ${p.ar}`),
        ]
          .join(' ')
          .toLowerCase()
          .includes(q);
      }),
    [q, ruleFilter],
  );

  return (
    <div className="space-y-6">
      {/* Golden rules */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-3">
        {(Object.keys(ENCYCLOPEDIA_RULES) as EncyclopediaRuleTag[]).map((tag) => (
          <button
            key={tag}
            type="button"
            onClick={() => setRuleFilter((f) => (f === tag ? 'ALL' : tag))}
            aria-pressed={ruleFilter === tag}
            className={`text-start rounded-lg border p-3 space-y-1 transition-shadow ${TAG_STYLE[tag]} ${
              ruleFilter === tag ? 'ring-2 ring-offset-1 ring-teal-500 dark:ring-offset-slate-950' : ''
            }`}
          >
            <p className="text-xs font-bold">{t(ENCYCLOPEDIA_RULES[tag].label, lang)}</p>
            <p className="text-[11.5px] leading-relaxed opacity-90">
              <BidiText text={t(ENCYCLOPEDIA_RULES[tag].rule, lang)} lang={lang} />
            </p>
          </button>
        ))}
      </section>

      {/* Interactive checkers */}
      <section className={`grid grid-cols-1 ${compact ? '' : 'lg:grid-cols-2'} gap-4`}>
        <DividerChecker lang={lang} />
        <PinChecker lang={lang} />
      </section>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={lang === 'ar' ? 'تصفية حسب القاعدة' : 'Filter by rule'}>
          {(['ALL', ...Object.keys(ENCYCLOPEDIA_RULES)] as RuleFilter[]).map((tag) => {
            const active = ruleFilter === tag;
            return (
              <button
                key={tag}
                type="button"
                aria-pressed={active}
                onClick={() => setRuleFilter(tag)}
                className={`px-3 py-1.5 rounded-md border text-xs font-medium whitespace-nowrap transition-colors ${
                  active
                    ? 'border-teal-600 dark:border-teal-400 bg-teal-50 dark:bg-teal-950/50 text-teal-800 dark:text-teal-300'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:border-slate-400'
                }`}
              >
                {tag === 'ALL'
                  ? lang === 'ar'
                    ? `الكل (${LAB_ENCYCLOPEDIA.length})`
                    : `All ${LAB_ENCYCLOPEDIA.length} cards`
                  : t(ENCYCLOPEDIA_RULES[tag].label, lang)}
              </button>
            );
          })}
        </div>
        <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
          {cards.length} / {LAB_ENCYCLOPEDIA.length}
        </span>
      </div>

      {cards.length === 0 && (
        <p className="text-sm text-slate-500 dark:text-slate-400 text-center py-8">
          {lang === 'ar' ? 'لا توجد بطاقات مطابقة.' : 'No cards match this search or rule.'}
        </p>
      )}

      <div className={`grid grid-cols-1 ${compact ? '' : 'md:grid-cols-2'} gap-5 items-start`}>
        {cards.map((card) => {
          const isOpen = openId === card.id;
          const face = faces[card.id] ?? 'physics';
          const done = card.safetyChecklist.filter((_, i) => checks[`${card.id}-${i}`]).length;
          const pct = Math.round((done / card.safetyChecklist.length) * 100);
          const Icon = card.kind === 'board' ? Cpu : card.kind === 'safety' ? FlaskConical : card.kind === 'driver' ? Zap : CircuitBoard;

          return (
            <article
              key={card.id}
              className={`rounded-xl border bg-white dark:bg-slate-900 overflow-hidden transition-colors ${
                isOpen ? 'border-teal-500/70 dark:border-teal-500/60 shadow-sm' : 'border-slate-200 dark:border-slate-800'
              }`}
            >
              <button
                type="button"
                onClick={() => setOpenId(isOpen ? null : card.id)}
                aria-expanded={isOpen}
                className="w-full text-start p-5 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <span className="w-9 h-9 rounded-lg bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 flex items-center justify-center shrink-0">
                      <Icon className="w-4.5 h-4.5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">{t(KIND_LABEL[card.kind], lang)}</p>
                      <h3 className="text-base font-bold text-slate-900 dark:text-white leading-snug">
                        <BidiText text={t(card.name, lang)} lang={lang} plain />
                      </h3>
                      <p dir="ltr" className="text-[11px] font-mono text-slate-500 dark:text-slate-400 text-start">
                        {card.partCode}
                      </p>
                    </div>
                  </div>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 shrink-0 mt-1 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                    aria-hidden="true"
                  />
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <span dir="ltr" className="text-[10.5px] font-mono px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300">
                    {card.logicVoltage}
                  </span>
                  {card.ruleTags.map((tag) => (
                    <span key={tag} className={`text-[10.5px] px-2 py-0.5 rounded border ${TAG_STYLE[tag]}`}>
                      {t(ENCYCLOPEDIA_RULES[tag].label, lang)}
                    </span>
                  ))}
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  <BidiText text={t(card.summary, lang)} lang={lang} />
                </p>
              </button>

              {isOpen && (
                <div className="px-5 pb-5 space-y-4 border-t border-slate-100 dark:border-slate-800 pt-4">
                  <div role="tablist" className="flex flex-wrap gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 w-fit">
                    {(
                      [
                        { id: 'physics', icon: Atom, en: 'Physics', ar: 'الفيزياء' },
                        { id: 'pinout', icon: Cpu, en: 'Pinout', ar: 'المنافذ' },
                        { id: 'protection', icon: ShieldCheck, en: 'Protection', ar: 'الحماية' },
                        { id: 'checklist', icon: CheckCircle2, en: `Checklist ${pct}%`, ar: `قائمة الفحص ${pct}%` },
                      ] as const
                    ).map(({ id, icon: TabIcon, en, ar }) => (
                      <button
                        key={id}
                        type="button"
                        role="tab"
                        aria-selected={face === id}
                        onClick={() => setFaces((f) => ({ ...f, [card.id]: id }))}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium ${
                          face === id
                            ? 'bg-white dark:bg-slate-800 text-teal-700 dark:text-teal-300 shadow-sm'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        <TabIcon className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{lang === 'ar' ? ar : en}</span>
                      </button>
                    ))}
                  </div>

                  {face === 'physics' && (
                    <div className="space-y-2.5">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">{t(card.physics.title, lang)}</p>
                      {card.physics.formula && (
                        <p dir="ltr" className="font-mono text-xs text-teal-800 dark:text-teal-300 bg-teal-50/70 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-900 rounded-md px-3 py-2 text-start">
                          {card.physics.formula}
                        </p>
                      )}
                      <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        <BidiText text={t(card.physics.explanation, lang)} lang={lang} />
                      </p>
                      {card.codeSnippet && (
                        <pre dir="ltr" className="text-xs font-mono bg-slate-950 text-teal-200 rounded-md p-3 overflow-x-auto text-start">
                          <code>{card.codeSnippet}</code>
                        </pre>
                      )}
                    </div>
                  )}

                  {face === 'pinout' && (
                    <div className="space-y-2">
                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600 dark:text-slate-400">
                        <span>
                          {lang === 'ar' ? 'المنطق: ' : 'Logic: '}
                          <span dir="ltr" className="font-mono text-slate-900 dark:text-slate-100">{card.logicVoltage}</span>
                        </span>
                        <span>
                          {lang === 'ar' ? 'التغذية: ' : 'Supply: '}
                          <span dir="ltr" className="font-mono text-slate-900 dark:text-slate-100">{card.supplyVoltage}</span>
                        </span>
                      </div>
                      <table className="w-full text-xs border-collapse">
                        <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                          {card.pinout.map((p) => (
                            <tr key={p.pin} className="align-top">
                              <td dir="ltr" className="py-2 pe-3 font-mono font-semibold text-teal-700 dark:text-teal-400 whitespace-nowrap text-start">
                                {p.pin}
                              </td>
                              <td className="py-2 text-slate-700 dark:text-slate-300 leading-relaxed">
                                <BidiText text={t(p.role, lang)} lang={lang} />
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {face === 'protection' && (
                    <div className="space-y-3">
                      <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300 list-disc ps-5">
                        {card.protection.map((p, i) => (
                          <li key={i} className="leading-relaxed">
                            <BidiText text={t(p, lang)} lang={lang} />
                          </li>
                        ))}
                      </ul>
                      <div className="flex items-start gap-2 text-xs text-rose-900 dark:text-rose-200 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/60 rounded-md p-3">
                        <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                        <p className="leading-relaxed">
                          <span className="font-semibold">{lang === 'ar' ? 'الخطأ الشائع: ' : 'Common mistake: '}</span>
                          <BidiText text={t(card.commonMistake, lang)} lang={lang} />
                        </p>
                      </div>
                    </div>
                  )}

                  {face === 'checklist' && (
                    <div className="space-y-2">
                      <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                        <div className="h-full bg-emerald-500 transition-all" style={{ width: `${pct}%` }} />
                      </div>
                      {card.safetyChecklist.map((item, i) => {
                        const key = `${card.id}-${i}`;
                        return (
                          <label key={key} className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={Boolean(checks[key])}
                              onChange={(e) => setChecks((c) => ({ ...c, [key]: e.target.checked }))}
                              className="mt-1 accent-emerald-600"
                            />
                            <span className="leading-relaxed">
                              <BidiText text={t(item, lang)} lang={lang} />
                            </span>
                          </label>
                        );
                      })}
                      {pct === 100 && (
                        <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                          {lang === 'ar' ? '✓ جاهز للتشغيل — اطلب توقيع المعلم.' : '✓ Ready to power on — ask your teacher to sign off.'}
                        </p>
                      )}
                    </div>
                  )}

                  {card.usedInProjectIds.length > 0 && (
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-semibold">{lang === 'ar' ? 'يُستخدم في: ' : 'Used in: '}</span>
                      {card.usedInProjectIds.map((id, i) => (
                        <span key={id}>
                          {i > 0 && ' · '}
                          {projectTitle(id, lang)}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */

const DividerChecker: React.FC<{ lang: Language }> = ({ lang }) => {
  const [vin, setVin] = useState(5);
  const [r1, setR1] = useState(1000);
  const [r2, setR2] = useState(2000);
  const res = checkDivider(vin, r1, r2);

  const verdict = {
    SAFE: { cls: 'text-emerald-700 dark:text-emerald-400', en: 'SAFE for ESP32 and reads as HIGH', ar: 'آمن على ESP32 ويُقرأ HIGH' },
    TOO_HIGH: { cls: 'text-rose-700 dark:text-rose-400', en: 'DANGER: above 3.3V — will stress the GPIO', ar: 'خطر: أعلى من 3.3V — سيُجهد المنفذ' },
    TOO_LOW_FOR_HIGH: { cls: 'text-amber-700 dark:text-amber-400', en: 'Safe but below ≈ 2.5V — may not read HIGH', ar: 'آمن لكن أقل من ≈ 2.5V — قد لا يُقرأ HIGH' },
    INVALID: { cls: 'text-slate-500', en: 'Enter positive values', ar: 'أدخل قيماً موجبة' },
  }[res.verdict];

  const num = (label: string, value: number, set: (n: number) => void, unit: string, step: number) => (
    <label className="block space-y-1">
      <span className="text-[11px] text-slate-500 dark:text-slate-400">{label}</span>
      <div className="flex items-center gap-1" dir="ltr">
        <input
          type="number"
          min={0}
          step={step}
          value={value}
          onChange={(e) => set(Number(e.target.value))}
          className="w-full h-8 px-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-mono text-slate-900 dark:text-slate-100"
        />
        <span className="text-xs font-mono text-slate-500">{unit}</span>
      </div>
    </label>
  );

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
      <h3 className="text-sm font-bold text-slate-900 dark:text-white">
        {lang === 'ar' ? 'فاحص مقسم الجهد 5V ← 3.3V' : '5V → 3.3V Divider Checker'}
      </h3>
      <p dir="ltr" className="text-[11px] font-mono text-slate-500 dark:text-slate-400 text-start">
        Vin ─ R1 ─┬─ Vout → GPIO · R2 ─ GND · Vout = Vin·R2/(R1+R2)
      </p>
      <div className="grid grid-cols-3 gap-2">
        {num('Vin', vin, setVin, 'V', 0.1)}
        {num('R1', r1, setR1, 'Ω', 100)}
        {num('R2', r2, setR2, 'Ω', 100)}
      </div>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p dir="ltr" className="font-mono text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
          {res.vout.toFixed(2)} V
        </p>
        <p dir="ltr" className="font-mono text-xs text-slate-500">I = {res.currentMa.toFixed(2)} mA</p>
      </div>
      <p className={`text-xs font-semibold ${verdict.cls}`}>{lang === 'ar' ? verdict.ar : verdict.en}</p>
      <div className="flex flex-wrap gap-1.5">
        {[
          [1000, 2000],
          [10000, 20000],
          [2200, 3300],
          [1000, 10000],
        ].map(([a, b]) => (
          <button
            key={`${a}-${b}`}
            type="button"
            onClick={() => {
              setVin(5);
              setR1(a);
              setR2(b);
            }}
            dir="ltr"
            className="text-[11px] font-mono px-2 py-1 rounded border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-teal-500"
          >
            {a >= 1000 ? `${a / 1000}k` : a}/{b >= 1000 ? `${b / 1000}k` : b}
          </button>
        ))}
      </div>
    </div>
  );
};

const PinChecker: React.FC<{ lang: Language }> = ({ lang }) => {
  const [gpio, setGpio] = useState(34);
  const info = classifyEsp32Pin(gpio);

  const row = (ok: boolean | null, en: string, ar: string) => (
    <li className="flex items-start gap-2 text-xs">
      <span
        className={`mt-0.5 w-2 h-2 rounded-full shrink-0 ${
          ok === null ? 'bg-slate-400' : ok ? 'bg-emerald-500' : 'bg-rose-500'
        }`}
        aria-hidden="true"
      />
      <span className="text-slate-700 dark:text-slate-300">
        <BidiText text={lang === 'ar' ? ar : en} lang={lang} />
      </span>
    </li>
  );

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
      <h3 className="text-sm font-bold text-slate-900 dark:text-white">
        {lang === 'ar' ? 'فاحص منافذ ESP32 (قاعدة ADC1 مقابل ADC2)' : 'ESP32 Pin Checker (ADC1 vs ADC2 rule)'}
      </h3>
      <div className="flex flex-wrap gap-1" dir="ltr">
        {ESP32_EXPOSED_GPIOS.map((g) => {
          const c = classifyEsp32Pin(g);
          const tone = c.flash
            ? 'border-slate-300 dark:border-slate-700 text-slate-400 line-through'
            : c.adc === 'ADC1'
            ? 'border-emerald-400 text-emerald-700 dark:text-emerald-300'
            : c.adc === 'ADC2'
            ? 'border-violet-400 text-violet-700 dark:text-violet-300'
            : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300';
          return (
            <button
              key={g}
              type="button"
              onClick={() => setGpio(g)}
              aria-pressed={gpio === g}
              className={`w-9 h-7 rounded border text-[11px] font-mono ${tone} ${
                gpio === g ? 'bg-teal-600 !text-white border-teal-600' : 'bg-white dark:bg-slate-900'
              }`}
            >
              {g}
            </button>
          );
        })}
      </div>
      <p className="text-[11px] text-slate-500 dark:text-slate-400">
        <span className="text-emerald-600 dark:text-emerald-400">■</span> ADC1 ·{' '}
        <span className="text-violet-600 dark:text-violet-400">■</span> ADC2 · <span className="line-through">flash</span>
      </p>
      <p dir="ltr" className="font-mono text-lg font-bold text-slate-900 dark:text-white text-start">
        GPIO{gpio}
        {info.adc ? ` · ${info.adc}` : ''}
      </p>
      <ul className="space-y-1.5">
        {row(
          info.analogWithWifi === 'OK' ? true : info.analogWithWifi === 'BLOCKED' ? false : null,
          info.analogWithWifi === 'OK'
            ? 'analogRead() works with Wi-Fi ON (ADC1)'
            : info.analogWithWifi === 'BLOCKED'
            ? 'ADC2: analogRead() fails while Wi-Fi is ON — move the sensor to GPIO32–39'
            : 'No ADC on this pin — digital use only',
          info.analogWithWifi === 'OK'
            ? 'analogRead() يعمل مع تشغيل Wi-Fi (ADC1)'
            : info.analogWithWifi === 'BLOCKED'
            ? 'ADC2: تفشل analogRead() أثناء عمل Wi-Fi — انقل المجس إلى GPIO32–39'
            : 'لا يوجد ADC في هذا المنفذ — استخدام رقمي فقط',
        )}
        {row(
          info.outputOk,
          info.outputOk ? 'Can drive outputs (LED, relay IN, TRIG)' : info.inputOnly ? 'Input-only: cannot drive outputs, no internal pull-ups' : 'Do not use as an output',
          info.outputOk ? 'يمكنه تشغيل المخارج (LED، مرحّل، TRIG)' : info.inputOnly ? 'إدخال فقط: لا يشغّل مخارج ولا مقاومات سحب داخلية' : 'لا تستخدمه كمخرج',
        )}
        {info.strapping && row(false, 'Strapping pin: external pull-ups/loads can stop the ESP32 booting', 'منفذ إقلاع: السحب أو الأحمال الخارجية قد تمنع إقلاع ESP32')}
        {info.flash && row(false, 'Connected to internal SPI flash — never use', 'متصل بالذاكرة الداخلية — لا تستخدمه أبداً')}
        {info.uart0 && row(false, 'UART0 TX/RX — used by USB upload and Serial Monitor', 'UART0 — يستخدمه الرفع عبر USB والشاشة التسلسلية')}
        {row(null, 'Max 3.3V on this pin — divide any 5V signal first', 'الحد الأقصى 3.3V على هذا المنفذ — قسّم أي إشارة 5V أولاً')}
      </ul>
    </div>
  );
};
