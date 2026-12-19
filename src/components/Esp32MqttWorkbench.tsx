import React, { useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Cpu,
  Radio,
  ShieldAlert,
  ShieldCheck,
  Wifi,
} from 'lucide-react';
import {
  ESP32_HOTSPOTS,
  ESP32_INVESTIGATE_SKETCH,
  ESP32_MODIFY_SOLUTION_CODE,
  ESP32_MODIFY_STARTER_CODE,
  ESP32_PREDICT_QUESTIONS,
  ESP32_RUBRIC,
  validateEsp32ModifyCode,
} from '../data/track23PrimmData';
import {
  simulateEsp32MqttNode,
  TRACK3_ESP32_MQTT_SKETCH,
  validateEsp32SecretsCode,
} from '../lib/esp32MqttSim';
import { t } from '../lib/i18n';
import type {
  BilingualText,
  EncyclopediaRuleTag,
  Language,
  MentorContext,
  ModulePrimmRecord,
} from '../types';
import { BidiText } from './BidiText';
import { HardwareBridgePanel } from './HardwareBridgePanel';
import { TrackPrimmShell } from './TrackPrimmShell';
import { WiringChallengePanel } from './WiringChallengePanel';

interface Esp32MqttWorkbenchProps {
  lang: Language;
  wiringPassed?: boolean;
  onWiringPassed?: (moduleId: string) => void;
  onOpenReference: () => void;
  onOpenMentor: (ctx: MentorContext) => void;
  onSafetyAlert?: (
    ruleTag: EncyclopediaRuleTag,
    labModule: string,
    summary: BilingualText,
  ) => void;
  onVerifyHardwareSilicon?: (moduleId: string) => void;
  primmRecord?: ModulePrimmRecord;
  mentorTier3Unlocked?: boolean;
  onTrackPrimmStage?: (
    stage: 'predict' | 'modify' | 'make',
    opts?: { score?: number; usedSolutionShortcut?: boolean },
  ) => Promise<void>;
  onSaveNotebook?: (payload: {
    lessonId: string;
    title: string;
    hypothesis: string;
    observations: string;
    reflection: string;
    rubricScores: Record<string, 1 | 2 | 3 | 4>;
  }) => Promise<boolean>;
  onGoToPortfolio?: () => void;
}

const PIN_OPTIONS = [
  { gpio: 34, label: 'GPIO34 (ADC1 · Wi-Fi Safe)' },
  { gpio: 35, label: 'GPIO35 (ADC1 · Wi-Fi Safe)' },
  { gpio: 32, label: 'GPIO32 (ADC1 · Wi-Fi Safe)' },
  { gpio: 4, label: 'GPIO4 (ADC2 · Wi-Fi Conflict!)' },
  { gpio: 12, label: 'GPIO12 (ADC2 + Strapping!)' },
];

export const Esp32MqttWorkbench: React.FC<Esp32MqttWorkbenchProps> = ({
  lang,
  wiringPassed,
  onWiringPassed,
  onOpenReference,
  onOpenMentor,
  onSafetyAlert,
  onVerifyHardwareSilicon,
  primmRecord,
  mentorTier3Unlocked = false,
  onTrackPrimmStage,
  onSaveNotebook,
  onGoToPortfolio,
}) => {
  const [analogGpio, setAnalogGpio] = useState(34);
  const [wifiEnabled, setWifiEnabled] = useState(true);
  const [sensorPercent, setSensorPercent] = useState(58);
  const [dividerEnabled, setDividerEnabled] = useState(true);
  const [rTopOhm, setRTopOhm] = useState(1000);
  const [rBottomOhm, setRBottomOhm] = useState(2000);
  const [usesSecretsHeader, setUsesSecretsHeader] = useState(true);
  const [codeDraft, setCodeDraft] = useState(TRACK3_ESP32_MQTT_SKETCH);
  const reportedKeyRef = useRef('');

  const sim = useMemo(
    () =>
      simulateEsp32MqttNode({
        analogGpio,
        wifiEnabled,
        sensorPercent,
        uartRxSourceV: 5.0,
        dividerEnabled,
        rTopOhm,
        rBottomOhm,
        mqttTopic: 'gulf-stem/muscat/node01/telemetry',
        usesSecretsHeader,
      }),
    [analogGpio, wifiEnabled, sensorPercent, dividerEnabled, rTopOhm, rBottomOhm, usesSecretsHeader],
  );

  const secretsCheck = useMemo(() => validateEsp32SecretsCode(codeDraft), [codeDraft]);

  const notifySafety = (key: string, ruleTag: EncyclopediaRuleTag, msg: BilingualText) => {
    if (reportedKeyRef.current !== key) {
      reportedKeyRef.current = key;
      onSafetyAlert?.(ruleTag, 'esp32_mqtt', msg);
    }
  };

  const handlePinChange = (nextPin: number) => {
    setAnalogGpio(nextPin);
    if (wifiEnabled && (nextPin === 4 || nextPin === 12)) {
      notifySafety(`adc2-${nextPin}`, 'ADC1_WIFI', {
        en: `Configured analog sensor on ADC2 (GPIO${nextPin}) while Wi-Fi is active.`,
        ar: `اختيار منفذ ADC2 (GPIO${nextPin}) للمجس التماثلي أثناء تشغيل Wi-Fi.`,
      });
    }
  };

  const handleDividerToggle = (enabled: boolean) => {
    setDividerEnabled(enabled);
    if (!enabled) {
      notifySafety('divider-bypass-5v', '3V3_ONLY', {
        en: 'Bypassed 1kΩ/2kΩ voltage divider — 5.0V applied directly to 3.3V ESP32 RX pin!',
        ar: 'تجاوز مقسم الجهد 1kΩ/2kΩ — تطبيق 5.0V مباشرة على منفذ استقبال ESP32 ذي 3.3V!',
      });
    }
  };

  const runWorkbench = (
    <div className="space-y-5">
      {/* Optional Pre-Run Wiring Check */}
      <WiringChallengePanel
        lang={lang}
        moduleId="esp32_mqtt"
        alreadyPassed={wiringPassed}
        onPassed={onWiringPassed}
        onSafetyAlert={onSafetyAlert}
      />

      {/* Interactive Workbench Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <aside className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
            <Radio className="w-4 h-4 text-teal-700 dark:text-teal-400" aria-hidden="true" />
            <span>{lang === 'ar' ? 'إعدادات المنافذ ومقسم الجهد و Wi-Fi' : 'GPIO Bank, Divider & Wi-Fi Controls'}</span>
          </div>

          <div className="space-y-3 text-xs">
            <div className="space-y-1">
              <label htmlFor="esp-pin-select" className="block font-semibold">
                {lang === 'ar' ? 'منفذ المجس التماثلي (ADC1 مقابل ADC2)' : 'Analog Sensor Pin (ADC1 vs ADC2)'}
              </label>
              <select
                id="esp-pin-select"
                dir="ltr"
                value={analogGpio}
                onChange={(e) => handlePinChange(Number(e.target.value))}
                className="w-full h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono text-xs"
              >
                {PIN_OPTIONS.map((p) => (
                  <option key={p.gpio} value={p.gpio}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>

            <label className="block space-y-1">
              <div className="flex justify-between font-semibold">
                <span>{lang === 'ar' ? 'مستوى إشارة المجس التماثلي' : 'Analog Sensor Level'}</span>
                <span dir="ltr" className="font-mono text-teal-700 dark:text-teal-400">
                  {sensorPercent}% ({sim.sensorVoltageV.toFixed(2)}V)
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={sensorPercent}
                onChange={(e) => setSensorPercent(Number(e.target.value))}
                className="w-full accent-teal-600"
              />
            </label>

            <label className="flex items-center justify-between gap-2 p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 cursor-pointer">
              <span className="inline-flex items-center gap-1.5 font-semibold">
                <Wifi className="w-3.5 h-3.5 text-teal-600" aria-hidden="true" />
                {lang === 'ar' ? 'تفعيل Wi-Fi + بث MQTT' : 'Wi-Fi Radio + MQTT Active'}
              </span>
              <input
                type="checkbox"
                checked={wifiEnabled}
                onChange={(e) => setWifiEnabled(e.target.checked)}
                className="accent-teal-600"
              />
            </label>

            {/* Resistive Voltage Divider Controls */}
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3 space-y-2.5">
              <label className="flex items-center justify-between gap-2 font-semibold cursor-pointer">
                <span>
                  <BidiText
                    lang={lang}
                    text={
                      lang === 'ar'
                        ? 'مقسم الجهد 1kΩ / 2kΩ على خط 5V RX'
                        : '1kΩ / 2kΩ Voltage Divider on 5V RX'
                    }
                  />
                </span>
                <input
                  type="checkbox"
                  checked={dividerEnabled}
                  onChange={(e) => handleDividerToggle(e.target.checked)}
                  className="accent-teal-600"
                />
              </label>

              {dividerEnabled && (
                <div className="grid grid-cols-2 gap-2.5 pt-1" dir="ltr">
                  <label className="space-y-1">
                    <span className="font-mono text-[11px] text-slate-500">R_top = {rTopOhm}Ω</span>
                    <select
                      value={rTopOhm}
                      onChange={(e) => setRTopOhm(Number(e.target.value))}
                      className="w-full h-8 px-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-xs"
                    >
                      <option value={220}>220Ω</option>
                      <option value={1000}>1kΩ (Safe)</option>
                      <option value={2000}>2kΩ</option>
                    </select>
                  </label>
                  <label className="space-y-1">
                    <span className="font-mono text-[11px] text-slate-500">R_bottom = {rBottomOhm}Ω</span>
                    <select
                      value={rBottomOhm}
                      onChange={(e) => setRBottomOhm(Number(e.target.value))}
                      className="w-full h-8 px-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-xs"
                    >
                      <option value={1000}>1kΩ</option>
                      <option value={2000}>2kΩ (Safe)</option>
                      <option value={4700}>4.7kΩ (High!)</option>
                    </select>
                  </label>
                </div>
              )}
              <p dir="ltr" className="font-mono text-[11px] text-slate-600 dark:text-slate-300">
                V_RX = {sim.rxPinVoltageV.toFixed(2)}V ({sim.dividerVerdict})
              </p>
            </div>

            <label className="flex items-center justify-between gap-2 p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 cursor-pointer">
              <span className="font-semibold">
                <BidiText
                  lang={lang}
                  text={
                    lang === 'ar'
                      ? 'عزل كلمات المرور داخل secrets.h (OWASP)'
                      : 'Isolate Wi-Fi/MQTT credentials in secrets.h (OWASP)'
                  }
                />
              </span>
              <input
                type="checkbox"
                checked={usesSecretsHeader}
                onChange={(e) => setUsesSecretsHeader(e.target.checked)}
                className="accent-teal-600"
              />
            </label>
          </div>

          {/* Safety Alerts */}
          {sim.safetyAlerts.length > 0 && (
            <div role="alert" className="space-y-2">
              {sim.safetyAlerts.map((al) => (
                <div
                  key={al.code}
                  className="rounded-lg border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 p-3 flex items-start gap-2 text-xs text-rose-900 dark:text-rose-200"
                >
                  <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" aria-hidden="true" />
                  <div>
                    <span dir="ltr" className="font-mono font-bold me-1">
                      [{al.ruleTag}]
                    </span>
                    <BidiText text={t(al.message, lang)} lang={lang} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </aside>

        {/* Live SVG + MQTT Payload Inspector */}
        <section
          dir="ltr"
          className="lg:col-span-7 rounded-xl border border-slate-300 dark:border-slate-800 bg-slate-950 text-slate-100 p-5 space-y-4 workbench-grid"
        >
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pb-3 border-b border-slate-800 font-mono text-xs tabular-nums">
            <div>
              <p className="text-slate-400">ADC BANK</p>
              <p className={`text-sm font-bold ${sim.adcReadOk ? 'text-teal-400' : 'text-rose-400'}`}>
                GPIO{sim.analogGpio} ({sim.adcBank ?? 'NONE'})
              </p>
            </div>
            <div>
              <p className="text-slate-400">12-BIT ADC</p>
              <p className="text-sm font-bold text-amber-300">
                {sim.adcRaw12Bit !== null ? `${sim.adcRaw12Bit} / 4095` : 'BLOCKED'}
              </p>
            </div>
            <div>
              <p className="text-slate-400">RX DIVIDER</p>
              <p className={`text-sm font-bold ${sim.gpioDamaged ? 'text-rose-400' : 'text-emerald-400'}`}>
                {sim.rxPinVoltageV.toFixed(2)}V ({sim.dividerVerdict})
              </p>
            </div>
            <div>
              <p className="text-slate-400">MQTT BROKER</p>
              <p className={`text-sm font-bold ${sim.mqttConnected ? 'text-teal-300' : 'text-slate-400'}`}>
                {sim.mqttConnected ? 'PUBLISHED' : 'OFFLINE'}
              </p>
            </div>
          </div>

          <svg
            viewBox="0 0 680 220"
            className="w-full h-52 sm:h-56"
            role="img"
            aria-label={`ESP32 MQTT Simulator: GPIO${sim.analogGpio} (${sim.adcBank}), RX voltage ${sim.rxPinVoltageV}V`}
          >
            {/* 5V Sensor / UART Source */}
            <rect x="20" y="28" width="136" height="68" rx="8" fill="#1e293b" stroke="#f59e0b" strokeWidth="1.8" />
            <text x="88" y="54" textAnchor="middle" fill="#fcd34d" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono">
              5V SENSOR / TX
            </text>
            <text x="88" y="74" textAnchor="middle" fill="#94a3b8" fontSize="9" fontFamily="IBM Plex Mono">
              V_out = 5.0V TTL
            </text>

            {/* Divider Network */}
            <path d="M156 62 H225" stroke="#ef4444" strokeWidth="2.2" />
            {dividerEnabled ? (
              <g>
                <rect x="225" y="52" width="54" height="20" rx="3" fill="#0f172a" stroke="#f59e0b" strokeWidth="1.6" />
                <text x="252" y="65" textAnchor="middle" fill="#fde68a" fontSize="9" fontFamily="IBM Plex Mono">
                  {rTopOhm}Ω
                </text>
                <path d="M279 62 H372" stroke={sim.gpioDamaged ? '#f43f5e' : '#2dd4bf'} strokeWidth="2.2" />
                <circle cx="315" cy="62" r="4" fill="#2dd4bf" />
                <path d="M315 62 V102" stroke="#94a3b8" strokeWidth="1.8" />
                <rect x="302" y="102" width="26" height="44" rx="3" fill="#0f172a" stroke="#94a3b8" strokeWidth="1.6" />
                <text x="336" y="128" fill="#cbd5e1" fontSize="9" fontFamily="IBM Plex Mono">
                  {rBottomOhm}Ω
                </text>
                <path d="M315 146 V178 H372" stroke="#64748b" strokeWidth="2" />
              </g>
            ) : (
              <g>
                <path d="M225 62 H372" stroke="#f43f5e" strokeWidth="3" strokeDasharray="6 3" />
                <text x="298" y="52" textAnchor="middle" fill="#fb7185" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono">
                  DIRECT 5.0V DANGER!
                </text>
              </g>
            )}

            {/* Analog Sensor */}
            <rect x="20" y="124" width="136" height="62" rx="8" fill="#1e293b" stroke="#2dd4bf" strokeWidth="1.8" />
            <text x="88" y="150" textAnchor="middle" fill="#5eead4" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono">
              ANALOG SENSOR
            </text>
            <text x="88" y="168" textAnchor="middle" fill="#94a3b8" fontSize="9" fontFamily="IBM Plex Mono">
              {sim.sensorVoltageV.toFixed(2)}V ({sensorPercent}%)
            </text>
            <path d="M156 155 H280 V110 H372" stroke={sim.adcReadOk ? '#2dd4bf' : '#f43f5e'} strokeWidth="2" fill="none" />

            {/* ESP32 Board */}
            <rect
              x="372"
              y="22"
              width="284"
              height="174"
              rx="10"
              fill="#0f172a"
              stroke={sim.gpioDamaged ? '#f43f5e' : '#14b8a6'}
              strokeWidth="2.2"
            />
            <text x="514" y="48" textAnchor="middle" fill="#2dd4bf" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono">
              ESP32-WROOM-32E (3.3V)
            </text>
            <text x="514" y="65" textAnchor="middle" fill={sim.gpioDamaged ? '#fb7185' : '#94a3b8'} fontSize="9.5" fontFamily="IBM Plex Mono">
              {sim.gpioDamaged ? 'GPIO OVER-VOLTAGE FAULT!' : `Wi-Fi: ${wifiEnabled ? 'ON (-58 dBm)' : 'OFF'}`}
            </text>
            <text x="386" y="66" fill={sim.gpioDamaged ? '#fb7185' : '#2dd4bf'} fontSize="9.5" fontFamily="IBM Plex Mono">
              GPIO16 RX ({sim.rxPinVoltageV.toFixed(2)}V)
            </text>
            <text x="386" y="114" fill={sim.adcReadOk ? '#5eead4' : '#fb7185'} fontSize="9.5" fontFamily="IBM Plex Mono">
              GPIO{sim.analogGpio} ({sim.adcBank ?? 'NO ADC'})
            </text>
            <text x="386" y="180" fill="#94a3b8" fontSize="9.5" fontFamily="IBM Plex Mono">
              GND
            </text>
            <rect x="530" y="92" width="112" height="74" rx="6" fill="#020617" stroke="#334155" />
            <text x="586" y="116" textAnchor="middle" fill="#fbbf24" fontSize="9" fontFamily="IBM Plex Mono">
              MQTT TOPIC
            </text>
            <text x="586" y="136" textAnchor="middle" fill="#e2e8f0" fontSize="8.5" fontFamily="IBM Plex Mono">
              gulf-stem/node01
            </text>
            <text x="586" y="154" textAnchor="middle" fill={sim.mqttConnected ? '#34d399' : '#94a3b8'} fontSize="8.5" fontFamily="IBM Plex Mono">
              {sim.mqttConnected ? 'QoS 0 · LIVE' : 'IDLE'}
            </text>
          </svg>

          {/* Live JSON MQTT Payload */}
          <div className="rounded-lg border border-slate-800 bg-slate-900 overflow-hidden">
            <div className="px-3 py-1.5 border-b border-slate-800 flex items-center justify-between text-[11px] font-mono text-teal-400">
              <span>MQTT Payload → {sim.mqttTopic}</span>
              <span className="text-slate-400">application/json</span>
            </div>
            <pre className="p-3 text-xs font-mono text-emerald-300 overflow-x-auto leading-5">
              {sim.mqttPayloadJson}
            </pre>
          </div>
        </section>
      </div>

      {/* OWASP secrets.h Static Validator */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-teal-700 dark:text-teal-400" aria-hidden="true" />
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              <BidiText
                lang={lang}
                text={
                  lang === 'ar'
                    ? 'فاحص أمان OWASP secrets.h وشيفرة ESP32 MQTT'
                    : 'OWASP secrets.h & ESP32 ADC1 Code Validator'
                }
              />
            </h2>
          </div>
          <span
            className={`px-2.5 py-1 rounded-full text-xs font-bold ${
              secretsCheck.passed
                ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
                : 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300'
            }`}
          >
            {secretsCheck.passed
              ? lang === 'ar'
                ? 'آمن وجاهز للنشر ✓'
                : 'OWASP + ADC1 Verified ✓'
              : lang === 'ar'
              ? 'يحتاج مراجعة أمنية'
              : 'Needs Security Fix'}
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7">
            <textarea
              dir="ltr"
              spellCheck={false}
              rows={10}
              value={codeDraft}
              onChange={(e) => setCodeDraft(e.target.value)}
              aria-label="ESP32 MQTT C++ Code Editor"
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-950 text-slate-100 p-3 font-mono text-xs leading-5"
            />
          </div>
          <div className="lg:col-span-5 space-y-2.5">
            {secretsCheck.checks.map((c) => (
              <div
                key={c.id}
                className={`rounded-lg border p-3 flex items-start gap-2 text-xs ${
                  c.passed
                    ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200'
                    : 'border-rose-300 dark:border-rose-800 bg-rose-50/70 dark:bg-rose-950/30 text-rose-900 dark:text-rose-200'
                }`}
              >
                {c.passed ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" aria-hidden="true" />
                ) : (
                  <Cpu className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" aria-hidden="true" />
                )}
                <BidiText text={t(c.label, lang)} lang={lang} />
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );

  return (
    <TrackPrimmShell
      lang={lang}
      lessonId="L3-01"
      trackCode={{
        en: 'Track 3 · ESP32 3.3V IoT PRIMM Lab',
        ar: 'المسار 3 · مختبر PRIMM لـ ESP32 وإنترنت الأشياء',
      }}
      hardwareLine="ESP32-WROOM-32E · ADC1 GPIO34 · 1kΩ/2kΩ Divider · MQTT JSON · secrets.h"
      title={{
        en: 'ESP32 3.3V Level-Shifted IoT Telemetry Node',
        ar: 'عقدة قياس ESP32 بجهد 3.3V ومقسم جهد وبث MQTT',
      }}
      badgeName={{
        en: '3.3V ESP32 & MQTT Architect',
        ar: 'مهندس ESP32 بجهد 3.3V و MQTT',
      }}
      sketchFilename="esp32_3v3_mqtt_node.ino"
      modifyFilename="esp32_secure_telemetry.ino"
      predictQuestions={ESP32_PREDICT_QUESTIONS}
      investigateSketch={ESP32_INVESTIGATE_SKETCH}
      hotspots={ESP32_HOTSPOTS}
      modifyTitle={{
        en: 'C++ Challenge: OWASP secrets.h, ADC1 & Non-Blocking JSON',
        ar: 'تحدي C++: أمان secrets.h ومنفذ ADC1 وبث JSON بدون delay()',
      }}
      modifyBody={{
        en: 'Replace hardcoded Wi-Fi passwords with #include "secrets.h", move SENSOR_PIN from ADC2 (GPIO4) to ADC1 (GPIO32–39), replace delay(2000) with millis(), and print JSON with "adc_raw".',
        ar: 'استبدل كلمات المرور الصريحة بـ #include "secrets.h"، وانقل SENSOR_PIN من ADC2 (GPIO4) إلى ADC1 (GPIO32–39)، واستبدل delay(2000) بـ millis()، واطبع JSON يحتوي على "adc_raw".',
      }}
      modifyStarterCode={ESP32_MODIFY_STARTER_CODE}
      modifySolutionCode={ESP32_MODIFY_SOLUTION_CODE}
      validateModify={validateEsp32ModifyCode}
      rubric={ESP32_RUBRIC}
      notebookPlaceholders={{
        title: {
          en: 'e.g., ESP32 ADC1 GPIO34 & 1kΩ/2kΩ Level-Shifter Telemetry Audit',
          ar: 'مثال: التحقق من منفذ ADC1 GPIO34 ومقسم الجهد 1kΩ/2kΩ على ESP32',
        },
        hypothesis: {
          en: 'Predict why ADC2 fails under active Wi-Fi and what voltage 1kΩ/2kΩ delivers from a 5V sensor...',
          ar: 'توقّع سبب تعارض ADC2 مع Wi-Fi وما قيمة الجهد الناتج عن مقسم 1kΩ/2kΩ من مجس 5V...',
        },
        observations: {
          en: 'Record 12-bit ADC raw counts, V_RX divider output, and MQTT JSON payload across ADC1 vs ADC2...',
          ar: 'سجّل قراءات 12-bit ADC وجهد V_RX وحزمة JSON عبر MQTT عند مقارنة ADC1 و ADC2...',
        },
        reflection: {
          en: 'How will you secure this node with MQTTS (port 8883) and connect it to MIT App Inventor?',
          ar: 'كيف ستؤمّن هذه العقدة بتشفير MQTTS (منفذ 8883) وتربطها مع تطبيق MIT App Inventor؟',
        },
      }}
      calibrationSummary={[
        { label: 'Analog Pin', value: `GPIO${sim.analogGpio} (${sim.adcBank ?? 'NONE'})` },
        { label: '12-Bit ADC', value: sim.adcRaw12Bit !== null ? `${sim.adcRaw12Bit} / 4095` : 'BLOCKED' },
        { label: 'RX Divider', value: `${sim.rxPinVoltageV.toFixed(2)}V (${sim.dividerVerdict})` },
        { label: 'MQTT Broker', value: sim.mqttConnected ? 'PUBLISHED' : 'OFFLINE' },
      ]}
      primmRecord={primmRecord}
      mentorTier3Unlocked={mentorTier3Unlocked}
      onTrackPrimmStage={onTrackPrimmStage}
      onSaveNotebook={onSaveNotebook}
      onGoToPortfolio={onGoToPortfolio}
      onOpenReference={onOpenReference}
      onOpenMentor={(currentCode) =>
        onOpenMentor({
          id: 'track3-esp32-mqtt',
          title: {
            en: 'ESP32 3.3V Level-Shifted IoT Telemetry Node',
            ar: 'عقدة قياس ESP32 بجهد 3.3V وبث MQTT',
          },
          platform: 'ESP32-WROOM-32E',
          voltage: '3.3V Strict (Non-5V Tolerant)',
          wiringSummary:
            'Analog Sensor -> GPIO34 (ADC1); 5V TX/ECHO -> 1kΩ + 2kΩ Divider (3.33V) -> GPIO16 RX2; Common GND.',
          defaultCode: currentCode || codeDraft,
          quickSymptoms: [
            {
              en: 'analogRead(4) returns 0 or fails after WiFi.begin() connects',
              ar: 'تفشل قراءة analogRead(4) بمجرد اتصال WiFi.begin()',
            },
            {
              en: 'How to size R1 and R2 resistors to shift 5V sensor output to 3.3V',
              ar: 'كيف أختار قيم المقاومتين R1 و R2 لخفض 5V إلى 3.3V بأمان؟',
            },
          ],
        })
      }
      runWorkbench={runWorkbench}
      footerTools={
        <HardwareBridgePanel
          lang={lang}
          projectId="track3-esp32-mqtt-node"
          titleEn="Track 3 ESP32 3.3V Level-Shifted MQTT Node"
          platform="ESP32-WROOM-32E"
          voltage="3.3V Strict"
          code={codeDraft}
          labModuleId="esp32_mqtt"
          onVerifyRealSilicon={onVerifyHardwareSilicon}
        />
      }
    />
  );
};
