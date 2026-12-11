import React, { useMemo, useState } from 'react';
import { AlertTriangle, Cable, CheckCircle2, ShieldAlert, Zap } from 'lucide-react';
import { t } from '../lib/i18n';
import {
  evaluateWiringSelections,
  WIRING_CHALLENGES,
  type WiringLabId,
} from '../lib/wiringCheck';
import type { BilingualText, EncyclopediaRuleTag, Language } from '../types';
import { BidiText } from './BidiText';

interface WiringChallengePanelProps {
  lang: Language;
  moduleId: WiringLabId;
  alreadyPassed?: boolean;
  onPassed?: (moduleId: string) => void;
  onSafetyAlert?: (
    ruleTag: EncyclopediaRuleTag,
    labModule: string,
    summary: BilingualText,
  ) => void;
}

export const WiringChallengePanel: React.FC<WiringChallengePanelProps> = ({
  lang,
  moduleId,
  alreadyPassed = false,
  onPassed,
  onSafetyAlert,
}) => {
  const challenge = WIRING_CHALLENGES[moduleId];
  const [expanded, setExpanded] = useState(false);
  const [selections, setSelections] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState(false);

  const evaluation = useMemo(
    () => evaluateWiringSelections(moduleId, selections),
    [moduleId, selections],
  );

  const handleCheckWiring = () => {
    setChecked(true);
    if (evaluation.passed) {
      onPassed?.(moduleId);
    } else if (evaluation.violations.length > 0 && onSafetyAlert) {
      const first = evaluation.violations[0];
      onSafetyAlert(first.ruleTag, moduleId, first.feedback);
    }
  };

  return (
    <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
      <div className="px-4 py-3 flex flex-wrap items-center justify-between gap-2 bg-slate-50/80 dark:bg-slate-950/70">
        <div className="flex items-center gap-2 min-w-0">
          <Cable className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0" aria-hidden="true" />
          <div className="min-w-0">
            <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate">
              <BidiText text={t(challenge.title, lang)} lang={lang} />
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {lang === 'ar'
                ? 'اختياري قبل التشغيل: وصّل خطوط الطاقة والمقاومات واكتشف أخطاء السلامة قبل توصيل الكهرباء.'
                : 'Optional Pre-Run Challenge: wire power, GND, resistors, and signal pins to catch safety faults before power-on.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {(alreadyPassed || (checked && evaluation.passed)) && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 text-[11px] font-bold">
              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{lang === 'ar' ? 'توصيل آمن ✓' : 'Wiring Verified'}</span>
            </span>
          )}
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-teal-600 text-xs font-semibold text-slate-800 dark:text-slate-200"
          >
            {expanded
              ? lang === 'ar'
                ? 'إخفاء تحدي التوصيل'
                : 'Hide Wire Check'
              : lang === 'ar'
              ? 'تحدي توصيل اللوحة'
              : 'Wire the Circuit'}
          </button>
        </div>
      </div>

      {expanded && (
        <div className="p-4 space-y-4 border-t border-slate-200 dark:border-slate-800">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {challenge.slots.map((slot) => (
              <fieldset
                key={slot.id}
                className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950 p-3 space-y-2"
              >
                <legend className="text-xs font-bold text-slate-900 dark:text-white px-1">
                  <BidiText text={t(slot.componentLabel, lang)} lang={lang} />
                </legend>
                <div className="space-y-1.5">
                  {slot.options.map((opt) => {
                    const selected = selections[slot.id] === opt.id;
                    return (
                      <label
                        key={opt.id}
                        className={`flex items-start gap-2 p-2 rounded-md border text-xs cursor-pointer transition-colors ${
                          selected
                            ? 'border-teal-600 dark:border-teal-400 bg-teal-50/70 dark:bg-teal-950/40 text-slate-900 dark:text-white'
                            : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        <input
                          type="radio"
                          name={`wire-${moduleId}-${slot.id}`}
                          value={opt.id}
                          checked={selected}
                          onChange={() => {
                            setSelections((prev) => ({ ...prev, [slot.id]: opt.id }));
                            setChecked(false);
                          }}
                          className="mt-0.5 accent-teal-600 shrink-0"
                        />
                        <span className="leading-snug">
                          <BidiText text={t(opt.label, lang)} lang={lang} />
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              disabled={!evaluation.allSelected}
              onClick={handleCheckWiring}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 dark:bg-teal-500 dark:text-slate-950 text-white text-xs font-bold disabled:opacity-50"
            >
              <Zap className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                {lang === 'ar'
                  ? 'فحص التوصيل قبل توصيل الطاقة'
                  : 'Run Pre-Power Safety Check'}
              </span>
            </button>
            <span dir="ltr" className="font-mono text-xs text-slate-500 tabular-nums">
              {Object.keys(selections).length}/{challenge.slots.length}{' '}
              {lang === 'ar' ? 'توصيلات محددة' : 'connections wired'}
            </span>
          </div>

          {checked && evaluation.passed && (
            <div
              role="status"
              className="rounded-lg border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 p-3 flex items-start gap-2 text-xs text-emerald-900 dark:text-emerald-200"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <p>
                {lang === 'ar'
                  ? 'اجتازت الدائرة فحص قواعد السلامة الكهربائية الخمس بنجاح! يمكنك التشغيل الآن بأمان.'
                  : 'Circuit passed all Golden Electrical Safety checks! Safe to energize and run the simulator.'}
              </p>
            </div>
          )}

          {checked && evaluation.violations.length > 0 && (
            <div role="alert" className="space-y-2">
              {evaluation.violations.map((v) => (
                <div
                  key={v.slotId}
                  className="rounded-lg border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 p-3 flex items-start gap-2 text-xs text-rose-900 dark:text-rose-200"
                >
                  <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" aria-hidden="true" />
                  <div>
                    <span dir="ltr" className="font-mono font-bold me-1.5">
                      [{v.ruleTag}]
                    </span>
                    <BidiText text={t(v.feedback, lang)} lang={lang} />
                  </div>
                </div>
              ))}
            </div>
          )}

          {!evaluation.allSelected && checked && (
            <p className="text-xs text-amber-700 dark:text-amber-300 inline-flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                {lang === 'ar'
                  ? 'اختر توصيلاً لكل خانة أولاً.'
                  : 'Select a connection for every slot first.'}
              </span>
            </p>
          )}
        </div>
      )}
    </section>
  );
};
