import React, { useMemo, useState } from 'react';
import { Languages, ListChecks } from 'lucide-react';
import { ERROR_TRANSLATOR_EXAMPLES, translateError } from '../lib/errorTranslator';
import { t } from '../lib/i18n';
import type { Language } from '../types';
import { BidiText } from './BidiText';

const CATEGORY_LABEL = {
  syntax: { en: 'Compiler', ar: 'المترجم' },
  upload: { en: 'Upload', ar: 'الرفع' },
  runtime: { en: 'Runtime', ar: 'التشغيل' },
  wiring: { en: 'Wiring', ar: 'التوصيل' },
} as const;

export const ErrorTranslatorPanel: React.FC<{ lang: Language }> = ({ lang }) => {
  const [message, setMessage] = useState('');
  const results = useMemo(() => (message.trim() ? translateError(message) : []), [message]);

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-violet-200 dark:border-violet-900/70 bg-violet-50/60 dark:bg-violet-950/30 px-4 py-3 text-xs text-violet-950 dark:text-violet-200 leading-relaxed">
        <BidiText
          text={
            lang === 'ar'
              ? 'الصق رسالة الخطأ كما هي من Arduino IDE أو الشاشة التسلسلية، وسيترجمها م. أسامة إلى شرح واضح بالعربية والإنجليزية مع خطوات الإصلاح. يعمل دون اتصال بالإنترنت.'
              : 'Paste the exact message from the Arduino IDE or Serial Monitor. Eng. Osama turns it into a clear explanation with step-by-step fixes — works offline.'
          }
          lang={lang}
        />
      </div>

      <label className="block space-y-1.5">
        <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
          {lang === 'ar' ? 'رسالة الخطأ' : 'Error message'}
        </span>
        <textarea
          dir="ltr"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          rows={4}
          placeholder="sketch.ino:24:3: error: expected ';' before '}' token"
          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-950 text-emerald-200 font-mono text-xs p-3 text-start placeholder:text-slate-500 focus:outline-none focus:border-violet-500"
        />
      </label>

      <div className="flex flex-wrap gap-1.5">
        {ERROR_TRANSLATOR_EXAMPLES.map((ex) => (
          <button
            key={ex}
            type="button"
            onClick={() => setMessage(ex)}
            dir="ltr"
            className="max-w-full truncate text-[11px] font-mono px-2 py-1 rounded-md border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-violet-500"
          >
            {ex}
          </button>
        ))}
      </div>

      {results.map((r) => (
        <article
          key={r.id}
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3"
        >
          <div className="flex flex-wrap items-center gap-2">
            <Languages className="w-4 h-4 text-violet-600 dark:text-violet-400" aria-hidden="true" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">{t(r.title, lang)}</h3>
            <span className="text-[10.5px] px-2 py-0.5 rounded-full bg-violet-100 dark:bg-violet-950 text-violet-800 dark:text-violet-300">
              {t(CATEGORY_LABEL[r.category], lang)}
            </span>
            {r.line !== undefined && (
              <span dir="ltr" className="text-[10.5px] font-mono px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                line {r.line}
              </span>
            )}
          </div>
          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            <BidiText text={t(r.meaning, lang)} lang={lang} />
          </p>
          <div className="space-y-1.5">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200">
              <ListChecks className="w-3.5 h-3.5" aria-hidden="true" />
              {lang === 'ar' ? 'خطوات الإصلاح' : 'How to fix it'}
            </p>
            <ol className="list-decimal ps-5 space-y-1 text-sm text-slate-700 dark:text-slate-300">
              {r.steps.map((s, i) => (
                <li key={i} className="leading-relaxed">
                  <BidiText text={t(s, lang)} lang={lang} />
                </li>
              ))}
            </ol>
          </div>
        </article>
      ))}
    </div>
  );
};
