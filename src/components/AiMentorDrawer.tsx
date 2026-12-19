import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Code2,
  Copy,
  HelpCircle,
  Loader2,
  Lock,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Wrench,
  X,
} from 'lucide-react';
import type {
  Language,
  MentorApiResponse,
  MentorContext,
  MentorTier,
  MentorTier1Response,
  MentorTier2Response,
  MentorTier3Response,
} from '../types';
import { t } from '../lib/i18n';
import { readAuthSession } from '../lib/studioClient';
import { BidiText } from './BidiText';
import { ErrorTranslatorPanel } from './ErrorTranslatorPanel';

interface AiMentorDrawerProps {
  lang: Language;
  open: boolean;
  context: MentorContext | null;
  onClose: () => void;
  onTier3Opened?: () => void;
}

export const AiMentorDrawer: React.FC<AiMentorDrawerProps> = ({
  lang,
  open,
  context,
  onClose,
  onTier3Opened,
}) => {
  const [symptom, setSymptom] = useState('');
  const [code, setCode] = useState('');
  const [tier1, setTier1] = useState<MentorTier1Response | null>(null);
  const [tier2, setTier2] = useState<MentorTier2Response | null>(null);
  const [tier3, setTier3] = useState<MentorTier3Response | null>(null);
  const [loadingTier, setLoadingTier] = useState<MentorTier | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedSnippet, setCopiedSnippet] = useState(false);
  const [panel, setPanel] = useState<'ladder' | 'translator'>('ladder');

  // Reset ladder when switching to a different lesson or project context
  useEffect(() => {
    setSymptom('');
    setCode('');
    setTier1(null);
    setTier2(null);
    setTier3(null);
    setErrorMsg(null);
    setCopiedSnippet(false);
  }, [context?.id]);

  if (!open || !context) return null;

  const requestTier = async (tier: MentorTier) => {
    if (!symptom.trim() && !code.trim()) {
      setErrorMsg(
        lang === 'ar'
          ? 'يرجى وصف عطل التوصيل أو لصق شيفرة Arduino/ESP32 أولاً.'
          : 'Please describe a wiring symptom or paste your Arduino/ESP32 code first.',
      );
      return;
    }

    setErrorMsg(null);
    setLoadingTier(tier);

    try {
      const authToken = readAuthSession()?.token;
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (authToken) headers['Authorization'] = `Bearer ${authToken}`;
      const res = await fetch('/api/mentor', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          lang,
          tier,
          contextTitle: t(context.title, lang),
          platform: context.platform,
          voltage: context.voltage,
          wiringSummary: context.wiringSummary,
          code,
          symptom,
          previousDiagnosis: tier1?.rootCauseDiagnosis ?? '',
          previousQuestion: tier2?.guidingQuestion ?? '',
        }),
      });

      const data = (await res.json()) as MentorApiResponse & {
        error?: string;
        code?: string;
      };

      if (!res.ok) {
        if (data.code === 'MISSING_API_KEY' || data.code === 'API_KEY_INVALID') {
          setErrorMsg(
            lang === 'ar'
              ? 'مفتاح Gemini API غير مهيأ على الخادم. يرجى التحقق من Settings > Secrets في AI Studio.'
              : data.error ||
                  'Gemini API key is not configured on the server. Check Settings > Secrets.',
          );
        } else {
          setErrorMsg(
            data.error ||
              (lang === 'ar'
                ? 'تعذر الاتصال بمرشد م. أسامة الذكي الآن. حاول مرة أخرى — أو استخدم تبويب مترجم الأخطاء دون اتصال.'
                : 'Could not reach Eng. Osama’s AI mentor right now. Please retry — or try the offline Error Translator tab.'),
          );
        }
        return;
      }

      if (data.tier === 1) {
        setTier1(data);
        setTier2(null);
        setTier3(null);
      } else if (data.tier === 2) {
        setTier2(data);
        setTier3(null);
      } else if (data.tier === 3) {
        setTier3(data);
        onTier3Opened?.();
      }
    } catch {
      setErrorMsg(
        lang === 'ar'
          ? 'حدث خطأ في الاتصال بخادم المختبر. تأكد من تشغيل الخادم وأعد المحاولة.'
          : 'Network error reaching the lab server. Please retry.',
      );
    } finally {
      setLoadingTier(null);
    }
  };

  const handleCopySnippet = async (snippet: string) => {
    try {
      await navigator.clipboard.writeText(snippet);
      setCopiedSnippet(true);
      window.setTimeout(() => setCopiedSnippet(false), 1800);
    } catch {
      setCopiedSnippet(false);
    }
  };

  const handleResetLadder = () => {
    setTier1(null);
    setTier2(null);
    setTier3(null);
    setErrorMsg(null);
    setCopiedSnippet(false);
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex justify-end bg-slate-950/60"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ai-mentor-drawer-title"
    >
      <div className="w-full max-w-2xl bg-white dark:bg-slate-950 border-s border-slate-200 dark:border-slate-800 h-full flex flex-col shadow-2xl">
        {/* Drawer Header */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-start justify-between gap-3 bg-slate-50/70 dark:bg-slate-900/70">
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-teal-700 dark:text-teal-400 font-semibold">
              <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>
                {lang === 'ar'
                  ? 'اسأل م. أسامة · المرشد الهندسي الذكي'
                  : 'Ask Eng. Osama · AI Engineering Mentor'}
              </span>
            </div>
            <h2
              id="ai-mentor-drawer-title"
              className="text-lg font-bold text-slate-900 dark:text-white leading-snug"
            >
              <BidiText text={t(context.title, lang)} lang={lang} plain />
            </h2>
            <p
              dir="ltr"
              className="text-xs font-mono text-slate-500 dark:text-slate-400 text-start"
            >
              {context.platform} · {context.voltage}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={lang === 'ar' ? 'إغلاق المرشد الهندسي' : 'Close AI Mentor'}
            className="p-2 rounded-md text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-slate-800 shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Drawer Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          <div
            role="tablist"
            aria-label={lang === 'ar' ? 'أدوات المرشد' : 'Mentor tools'}
            className="flex gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-fit"
          >
            {(
              [
                { id: 'ladder', en: '3-Tier Hint Ladder', ar: 'سلّم التلميحات الثلاثي' },
                { id: 'translator', en: 'Error Translator', ar: 'مترجم الأخطاء' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={panel === tab.id}
                onClick={() => setPanel(tab.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                  panel === tab.id
                    ? 'bg-white dark:bg-slate-800 text-teal-700 dark:text-teal-300 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {lang === 'ar' ? tab.ar : tab.en}
              </button>
            ))}
          </div>

          {panel === 'translator' ? (
            <ErrorTranslatorPanel lang={lang} />
          ) : (
          <>
          {/* Pedagogical Rule Notice */}
          <div className="rounded-lg border border-teal-200 dark:border-teal-900/70 bg-teal-50/60 dark:bg-teal-950/30 px-4 py-3 text-xs text-teal-950 dark:text-teal-200 leading-relaxed">
            <BidiText
              text={
                lang === 'ar'
                  ? 'لترسيخ التعلم الذاتي، لا يعطي المرشد الحل الكامل فوراً؛ بل يتدرّج معك: المستوى 1 لتشخيص السبب الجذري، والمستوى 2 لسؤال توجيهي يحدد السطر أو المنفذ، والمستوى 3 (عند الطلب فقط) لمقتطف موجز مشروح.'
                  : 'To build real engineering mastery, the mentor never gives the full solution immediately. It steps through Tier 1 (Root-Cause Diagnosis), Tier 2 (Targeted Line/Pin Question), and Tier 3 (Minimal Annotated Snippet only if requested).'
              }
              lang={lang}
            />
          </div>

          {/* 3-Tier Ladder Status Strip */}
          <div className="grid grid-cols-3 gap-2 text-xs">
            {(
              [
                {
                  n: 1 as const,
                  titleEn: 'Tier 1 · Diagnosis',
                  titleAr: 'المستوى 1 · التشخيص',
                  done: Boolean(tier1),
                  unlocked: true,
                },
                {
                  n: 2 as const,
                  titleEn: 'Tier 2 · Question',
                  titleAr: 'المستوى 2 · سؤال توجيهي',
                  done: Boolean(tier2),
                  unlocked: Boolean(tier1),
                },
                {
                  n: 3 as const,
                  titleEn: 'Tier 3 · Snippet',
                  titleAr: 'المستوى 3 · مقتطف موجز',
                  done: Boolean(tier3),
                  unlocked: Boolean(tier2),
                },
              ] as const
            ).map((step) => (
              <div
                key={step.n}
                className={`rounded-lg border px-3 py-2 flex items-center justify-between gap-1.5 ${
                  step.done
                    ? 'border-teal-500/60 bg-teal-50/70 dark:bg-teal-950/40 text-teal-800 dark:text-teal-300 font-semibold'
                    : step.unlocked
                    ? 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 font-medium'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950 text-slate-400 dark:text-slate-600'
                }`}
              >
                <span className="truncate">
                  {lang === 'ar' ? step.titleAr : step.titleEn}
                </span>
                {step.done ? (
                  <Check className="w-3.5 h-3.5 shrink-0 text-teal-600 dark:text-teal-400" aria-hidden="true" />
                ) : !step.unlocked ? (
                  <Lock className="w-3 h-3 shrink-0" aria-hidden="true" />
                ) : null}
              </div>
            ))}
          </div>

          {/* Quick Symptom Presets */}
          {context.quickSymptoms.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                {lang === 'ar'
                  ? 'أمثلة سريعة لأعطال شائعة في هذا المشروع:'
                  : 'Common symptoms for this circuit (click to fill):'}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {context.quickSymptoms.map((qSym, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setSymptom(t(qSym, lang));
                      handleResetLadder();
                    }}
                    className="px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 hover:border-teal-500 text-xs text-slate-700 dark:text-slate-300 text-start transition-colors"
                  >
                    <BidiText text={t(qSym, lang)} lang={lang} plain />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Student Symptom & Buggy Code Inputs */}
          <div className="space-y-3">
            <div className="space-y-1.5">
              <label
                htmlFor="mentor-symptom-input"
                className="block text-xs font-semibold text-slate-800 dark:text-slate-200"
              >
                {lang === 'ar'
                  ? '1. صف العطل أو سلوك التوصيل / Serial Monitor'
                  : '1. Describe the wiring symptom or Serial Monitor behavior'}
              </label>
              <textarea
                id="mentor-symptom-input"
                rows={3}
                value={symptom}
                onChange={(e) => setSymptom(e.target.value)}
                placeholder={
                  lang === 'ar'
                    ? 'مثال: يطبع DHT22 القيمة NaN، أو ESP32 يعيد التشغيل عند تشغيل المحرك، أو الزر لا يستجيب بسبب delay()...'
                    : 'e.g., Button ignores presses during delay(), DHT22 prints NaN, or ESP32 reboots when Wi-Fi starts...'
                }
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-teal-600 dark:focus:border-teal-400"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="mentor-code-input"
                  className="block text-xs font-semibold text-slate-800 dark:text-slate-200"
                >
                  {lang === 'ar'
                    ? '2. الصق شيفرة Arduino / ESP32 C++ (اختياري)'
                    : '2. Paste buggy Arduino / ESP32 C++ code (optional)'}
                </label>
                {context.defaultCode && (
                  <button
                    type="button"
                    onClick={() => {
                      setCode(context.defaultCode);
                      handleResetLadder();
                    }}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline whitespace-nowrap"
                  >
                    <Code2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>
                      {lang === 'ar' ? 'تحميل الشيفرة الحالية' : 'Load Current Code'}
                    </span>
                  </button>
                )}
              </div>
              <textarea
                id="mentor-code-input"
                dir="ltr"
                spellCheck={false}
                rows={6}
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="// Paste Arduino / ESP32 C++ snippet here..."
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-950 text-slate-100 px-3 py-2.5 text-xs font-mono leading-5 placeholder:text-slate-500 focus:outline-none focus:border-teal-500 text-start"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <button
                type="button"
                disabled={loadingTier !== null}
                onClick={() => void requestTier(1)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-teal-700 hover:bg-teal-800 dark:bg-teal-500 dark:hover:bg-teal-400 text-white dark:text-slate-950 text-xs sm:text-sm font-semibold disabled:opacity-60 transition-colors"
              >
                {loadingTier === 1 ? (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Wrench className="w-4 h-4" aria-hidden="true" />
                )}
                <span>
                  {lang === 'ar'
                    ? 'تشخيص السبب الجذري (المستوى 1)'
                    : 'Diagnose Root Cause (Tier 1)'}
                </span>
              </button>

              {(tier1 || symptom || code) && (
                <button
                  type="button"
                  onClick={() => {
                    setSymptom('');
                    setCode('');
                    handleResetLadder();
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{lang === 'ar' ? 'جلسة جديدة' : 'New Diagnosis'}</span>
                </button>
              )}
            </div>
          </div>

          {/* Real API Error Display */}
          {errorMsg && (
            <div
              role="alert"
              className="rounded-lg border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 p-3.5 flex items-start gap-2.5 text-xs sm:text-sm text-rose-900 dark:text-rose-200"
            >
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" aria-hidden="true" />
              <p className="leading-relaxed">{errorMsg}</p>
            </div>
          )}

          {/* TIER 1 OUTPUT */}
          {tier1 && (
            <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-bold text-teal-700 dark:text-teal-400">
                  <Wrench className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>
                    {lang === 'ar'
                      ? 'المستوى 1: تشخيص السبب الجذري'
                      : 'Tier 1: Root-Cause Diagnosis'}
                  </span>
                </div>
                <span
                  dir="ltr"
                  className="text-xs font-mono text-slate-500 dark:text-slate-400"
                >
                  {tier1.detectedTopic}
                </span>
              </div>

              <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                <BidiText text={tier1.rootCauseDiagnosis} lang={lang} />
              </p>

              {tier1.safetyAlert && (
                <div className="rounded-lg border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 p-3 flex items-start gap-2 text-xs text-amber-950 dark:text-amber-200">
                  <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                  <p className="leading-relaxed">
                    <BidiText text={tier1.safetyAlert} lang={lang} />
                  </p>
                </div>
              )}

              {!tier2 && (
                <div className="pt-1">
                  <button
                    type="button"
                    disabled={loadingTier !== null}
                    onClick={() => void requestTier(2)}
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-teal-600 dark:border-teal-400 bg-white dark:bg-slate-950 text-teal-800 dark:text-teal-300 hover:bg-teal-50 dark:hover:bg-teal-950/40 text-xs font-semibold disabled:opacity-60 transition-colors"
                  >
                    {loadingTier === 2 ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                    ) : (
                      <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    <span>
                      {lang === 'ar'
                        ? 'طلب المستوى 2: سؤال توجيهي للسطر أو المنفذ'
                        : 'Unlock Tier 2: Targeted Line/Pin Question'}
                    </span>
                  </button>
                </div>
              )}
            </section>
          )}

          {/* TIER 2 OUTPUT */}
          {tier2 && (
            <section className="rounded-xl border border-amber-300/80 dark:border-amber-800/70 bg-amber-50/45 dark:bg-amber-950/20 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-bold text-amber-900 dark:text-amber-300">
                  <HelpCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>
                    {lang === 'ar'
                      ? 'المستوى 2: سؤال توجيهي محدد'
                      : 'Tier 2: Targeted Guiding Question'}
                  </span>
                </div>
                <code
                  dir="ltr"
                  className="text-xs font-mono font-semibold text-teal-800 dark:text-teal-300"
                >
                  {tier2.focusPinOrLine}
                </code>
              </div>

              <p className="text-sm font-medium text-slate-900 dark:text-slate-100 leading-relaxed">
                <BidiText text={tier2.guidingQuestion} lang={lang} />
              </p>

              {!tier3 && (
                <div className="pt-1 space-y-1.5">
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {lang === 'ar'
                      ? 'جرّب تعديل السطر أو المنفذ بنفسك أولاً؛ وإذا بقيت المشكلة يمكنك طلب مقتطف موجز:'
                      : 'Try fixing that line or pin yourself first. Still stuck? Request a minimal annotated snippet:'}
                  </p>
                  <button
                    type="button"
                    disabled={loadingTier !== null}
                    onClick={() => void requestTier(3)}
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-teal-600 dark:hover:border-teal-400 text-slate-800 dark:text-slate-100 text-xs font-semibold disabled:opacity-60 transition-colors"
                  >
                    {loadingTier === 3 ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                    ) : (
                      <Code2 className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" aria-hidden="true" />
                    )}
                    <span>
                      {lang === 'ar'
                        ? 'طلب المستوى 3: مقتطف موجز مشروح'
                        : 'Request Tier 3: Minimal Annotated Snippet'}
                    </span>
                  </button>
                </div>
              )}
            </section>
          )}

          {/* TIER 3 OUTPUT (ONLY WHEN REQUESTED) */}
          {tier3 && (
            <section className="rounded-xl border border-teal-300 dark:border-teal-800 bg-white dark:bg-slate-900 p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-bold text-teal-700 dark:text-teal-400">
                  <Code2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>
                    {lang === 'ar'
                      ? 'المستوى 3: مقتطف موجز مشروح'
                      : 'Tier 3: Minimal Annotated Snippet'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => void handleCopySnippet(tier3.minimalSnippet)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-teal-500"
                >
                  {copiedSnippet ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  <span>
                    {copiedSnippet
                      ? lang === 'ar'
                        ? 'تم النسخ'
                        : 'Copied'
                      : lang === 'ar'
                      ? 'نسخ'
                      : 'Copy'}
                  </span>
                </button>
              </div>

              <pre
                dir="ltr"
                className="rounded-lg bg-slate-950 border border-slate-800 p-3.5 text-xs font-mono text-slate-100 overflow-x-auto leading-6 text-start"
              >
                <code>{tier3.minimalSnippet}</code>
              </pre>

              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                <BidiText text={tier3.snippetExplanation} lang={lang} />
              </p>
            </section>
          )}
          </>
          )}
        </div>
      </div>
    </div>
  );
};
