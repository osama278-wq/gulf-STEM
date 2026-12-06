import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Droplets,
  Play,
  Radio,
  RotateCcw,
  ShieldAlert,
  Square,
  Timer,
} from 'lucide-react';
import {
  FALAJ_CONSTANTS,
  stepFalajController,
  type FalajSimOutput,
} from '../lib/falajSim';
import type { Language } from '../types';
import { BidiText } from './BidiText';

interface FalajWorkbenchSvgProps {
  lang: Language;
  onInteract?: () => void;
}

export const FalajWorkbenchSvg: React.FC<FalajWorkbenchSvgProps> = ({
  lang,
  onInteract,
}) => {
  const [soilPct, setSoilPct] = useState<number>(24);
  const [prevPumpOn, setPrevPumpOn] = useState<boolean>(false);
  const [runElapsedSec, setRunElapsedSec] = useState<number>(3);
  const [prevLockout, setPrevLockout] = useState<boolean>(false);
  const [autoTimerRunning, setAutoTimerRunning] = useState<boolean>(false);
  const [mqttFeed, setMqttFeed] = useState<string[]>([]);

  const sim: FalajSimOutput = stepFalajController({
    soilPct,
    prevPumpOn,
    runElapsedSec,
    prevLockout,
    palmCount: 1,
  });

  // Sync latched pump & lockout transitions into state
  const prevStateKeyRef = useRef<string>('');
  useEffect(() => {
    if (sim.pumpOn !== prevPumpOn) {
      setPrevPumpOn(sim.pumpOn);
      if (!sim.pumpOn && !sim.lockout) {
        setRunElapsedSec(0);
      }
    }
    if (sim.lockout !== prevLockout) {
      setPrevLockout(sim.lockout);
      if (sim.lockout) setAutoTimerRunning(false);
    }
  }, [sim.pumpOn, sim.lockout, prevPumpOn, prevLockout]);

  // Append clean MQTT/JSON log lines whenever key telemetry changes
  useEffect(() => {
    const key = `${sim.soilPct}-${sim.pumpOn}-${sim.lockout}-${sim.telemetry.dry_run_sec}`;
    if (key === prevStateKeyRef.current) return;
    prevStateKeyRef.current = key;
    setMqttFeed((prev) => [...prev.slice(-5), sim.mqttJson]);
  }, [sim]);

  // Live 1-second timer tick for watching the 15-second dry-run timeout trip
  useEffect(() => {
    if (!autoTimerRunning || !sim.pumpOn || sim.lockout) return;
    const id = window.setInterval(() => {
      setRunElapsedSec((sec) => {
        const next = sec + 1;
        if (next >= FALAJ_CONSTANTS.DRY_RUN_TIMEOUT_SEC) {
          setAutoTimerRunning(false);
          return FALAJ_CONSTANTS.DRY_RUN_TIMEOUT_SEC;
        }
        return next;
      });
    }, 600);
    return () => window.clearInterval(id);
  }, [autoTimerRunning, sim.pumpOn, sim.lockout]);

  const handleSoilChange = (nextPct: number) => {
    setSoilPct(nextPct);
    onInteract?.();
  };

  const handleResetLockout = () => {
    setPrevLockout(false);
    setPrevPumpOn(false);
    setRunElapsedSec(0);
    setAutoTimerRunning(false);
    onInteract?.();
  };

  const stateBadgeLabel = (): string => {
    if (sim.state === 'DRY_RUN_LOCKOUT') {
      return lang === 'ar' ? 'إقفال أمان 15s (تشغيل جاف)' : 'DRY-RUN LOCKOUT (15s)';
    }
    if (sim.state === 'IRRIGATING') {
      return lang === 'ar' ? 'الري نشط (<30%)' : 'IRRIGATING (<30%)';
    }
    if (sim.state === 'HYSTERESIS_HOLD_ON') {
      return lang === 'ar'
        ? 'ثبات هسترة — يستمر الري (30–55%)'
        : 'HYSTERESIS HOLD — STAYING ON (30–55%)';
    }
    if (sim.state === 'HYSTERESIS_HOLD_OFF') {
      return lang === 'ar'
        ? 'ثبات هسترة — يبقى متوقفاً (30–55%)'
        : 'HYSTERESIS HOLD — STAYING OFF (30–55%)';
    }
    return lang === 'ar' ? 'تربة رطبة — متوقف (>55%)' : 'MOIST SOIL — IDLE (>55%)';
  };

  const timeoutPct = Math.min(
    100,
    Math.round((sim.telemetry.dry_run_sec / FALAJ_CONSTANTS.DRY_RUN_TIMEOUT_SEC) * 100),
  );

  return (
    <div className="space-y-4">
      {/* Live Interactive ESP32 + Falaj Gate + 3.3V/5V Schematic */}
      <div
        dir="ltr"
        className="rounded-xl border border-slate-800 bg-slate-950 workbench-grid p-4 space-y-3 text-slate-100"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
          <div className="flex items-center gap-2">
            <span className="text-teal-400 font-semibold">
              ESP32-WROOM-32E (3.3V LOGIC)
            </span>
            <span className="text-slate-600">·</span>
            <span className="text-amber-300">EXT 5V SERVO + COMMON GND</span>
          </div>
          <span
            className={`font-semibold ${
              sim.lockout
                ? 'text-rose-400'
                : sim.pumpOn
                ? 'text-teal-300'
                : 'text-slate-400'
            }`}
          >
            {stateBadgeLabel()}
          </span>
        </div>

        <svg
          direction="ltr"
          viewBox="0 0 720 265"
          className="w-full h-auto max-h-[280px] [direction:ltr]"
          role="img"
          aria-label="Interactive ESP32 Smart Falaj schematic showing Capacitive Soil Sensor on GPIO34 ADC1, Falaj Gate Servo on GPIO18 powered by external 5V rail, opto-relay pump on GPIO26, and shared GND bus"
        >
          {/* Left: Capacitive Soil Moisture Sensor v1.2 (3.3V) */}
          <rect
            x="16"
            y="24"
            width="162"
            height="126"
            rx="8"
            fill="#0f172a"
            stroke="#14b8a6"
            strokeWidth="1.5"
          />
          <text x="97" y="46" textAnchor="middle" fill="#2dd4bf" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono">
            SOIL SENSOR v1.2
          </text>
          <text x="97" y="61" textAnchor="middle" fill="#94a3b8" fontSize="8.5" fontFamily="IBM Plex Mono">
            3.3V RAIL · CAPACITIVE
          </text>
          {/* Soil Moisture Tank Graphic */}
          <rect x="40" y="72" width="114" height="44" rx="4" fill="#1e293b" stroke="#334155" />
          <rect
            x="40"
            y={72 + 44 * (1 - sim.soilPct / 100)}
            width="114"
            height={44 * (sim.soilPct / 100)}
            rx="3"
            fill={sim.soilPct < 30 ? '#f59e0b' : '#0d9488'}
            fillOpacity="0.65"
          />
          <text x="97" y="99" textAnchor="middle" fill="#f8fafc" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono">
            {sim.soilPct}% MOISTURE
          </text>
          <text x="97" y="138" textAnchor="middle" fill="#5eead4" fontSize="9" fontFamily="IBM Plex Mono">
            ADC34={sim.adcRaw} ({sim.sensorVoltageV.toFixed(2)}V)
          </text>

          {/* Wire: Sensor AOUT -> ESP32 GPIO34 (ADC1) */}
          <path d="M178 86 H252" stroke="#2dd4bf" strokeWidth="2.2" fill="none" />
          <text x="215" y="79" textAnchor="middle" fill="#2dd4bf" fontSize="8.5" fontFamily="IBM Plex Mono">
            AOUT ≤3.3V
          </text>

          {/* Center: ESP32-WROOM-32E DevKit */}
          <rect
            x="252"
            y="20"
            width="196"
            height="172"
            rx="10"
            fill="#0f172a"
            stroke="#38bdf8"
            strokeWidth="1.8"
          />
          <rect x="292" y="34" width="116" height="40" rx="4" fill="#1e293b" stroke="#475569" />
          <text x="350" y="52" textAnchor="middle" fill="#f8fafc" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono">
            ESP32-WROOM-32E
          </text>
          <text x="350" y="66" textAnchor="middle" fill="#38bdf8" fontSize="8.5" fontFamily="IBM Plex Mono">
            3.3V LOGIC · WI-FI/MQTT
          </text>

          {/* ESP32 Pin Callouts */}
          <text x="262" y="90" fill="#2dd4bf" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono">
            GPIO34 (ADC1)
          </text>
          <text x="262" y="114" fill="#94a3b8" fontSize="8.5" fontFamily="IBM Plex Mono">
            3V3 OUT (Sensor)
          </text>
          <text x="438" y="90" textAnchor="end" fill="#fbbf24" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono">
            GPIO18 (PWM)
          </text>
          <text x="438" y="138" textAnchor="end" fill="#f472b6" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono">
            GPIO26 (RELAY)
          </text>
          <text x="350" y="178" textAnchor="middle" fill="#cbd5e1" fontSize="9" fontWeight="700" fontFamily="IBM Plex Mono">
            COMMON GND BUS
          </text>

          {/* Right Top: Falaj Gate Servo (GPIO18 + External 5V) */}
          <path d="M448 86 H520" stroke="#fbbf24" strokeWidth="2.2" fill="none" />
          <text x="484" y="79" textAnchor="middle" fill="#fbbf24" fontSize="8.5" fontFamily="IBM Plex Mono">
            50Hz PWM
          </text>
          <rect
            x="520"
            y="18"
            width="184"
            height="100"
            rx="8"
            fill="#0f172a"
            stroke={sim.pumpOn ? '#2dd4bf' : '#f59e0b'}
            strokeWidth="1.6"
          />
          <text x="612" y="37" textAnchor="middle" fill="#fbbf24" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono">
            FALAJ GATE SERVO
          </text>
          <text x="612" y="51" textAnchor="middle" fill="#94a3b8" fontSize="8" fontFamily="IBM Plex Mono">
            EXT 5V/2A RAIL · {sim.gateAngleDeg}° {sim.pumpOn ? 'OPEN' : 'CLOSED'}
          </text>

          {/* Animated Falaj Channel + Gate Flap */}
          <rect x="538" y="66" width="148" height="36" rx="4" fill="#1e293b" stroke="#334155" />
          {sim.pumpOn && (
            <rect
              x="540"
              y="72"
              width="144"
              height="24"
              rx="2"
              fill="#0ea5e9"
              fillOpacity="0.45"
            />
          )}
          {/* Pivoting Gate Arm */}
          <g transform={`translate(612, 68) rotate(${sim.pumpOn ? -82 : 0})`}>
            <rect x="-3" y="0" width="6" height="32" rx="2" fill="#f59e0b" />
          </g>
          <circle cx="612" cy="68" r="4" fill="#fef3c7" />

          {/* Right Bottom: Opto-Relay + 12V Drip Pump + 15s Timeout */}
          <path d="M448 134 H520" stroke="#f472b6" strokeWidth="2.2" fill="none" />
          <rect
            x="520"
            y="128"
            width="184"
            height="72"
            rx="8"
            fill="#0f172a"
            stroke={sim.lockout ? '#f43f5e' : sim.pumpOn ? '#10b981' : '#475569'}
            strokeWidth="1.6"
          />
          <text x="612" y="148" textAnchor="middle" fill={sim.lockout ? '#fb7185' : '#f8fafc'} fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono">
            {sim.lockout
              ? 'PUMP LOCKED (15s DRY-RUN)'
              : sim.pumpOn
              ? 'DRIP PUMP: RUNNING'
              : 'DRIP PUMP: STANDBY'}
          </text>
          <text x="612" y="164" textAnchor="middle" fill="#94a3b8" fontSize="8" fontFamily="IBM Plex Mono">
            OPTO-RELAY + 12V + 1N4007
          </text>
          <text x="612" y="185" textAnchor="middle" fill={sim.lockout ? '#fda4af' : '#5eead4'} fontSize="9" fontFamily="IBM Plex Mono">
            TIMER: {sim.telemetry.dry_run_sec}s / 15s MAX
          </text>

          {/* Bottom Shared Ground Rail */}
          <path
            d="M97 150 V228 H612 V200 M350 192 V228"
            stroke="#64748b"
            strokeWidth="2.2"
            strokeDasharray="5 3"
            fill="none"
          />
          <rect x="220" y="218" width="280" height="22" rx="4" fill="#1e293b" stroke="#475569" />
          <text x="360" y="233" textAnchor="middle" fill="#e2e8f0" fontSize="8.5" fontWeight="700" fontFamily="IBM Plex Mono">
            SHARED COMMON GND (ESP32 + 5V SERVO + RELAY)
          </text>
        </svg>

        {/* Live Telemetry Metric Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-xs font-mono">
          <div className="rounded-lg bg-slate-900 border border-slate-800 px-3 py-2">
            <p className="text-[10px] text-slate-400">GPIO34 (ADC1)</p>
            <p className="text-sm font-bold text-teal-300 tabular-nums">
              {sim.adcRaw} · {sim.sensorVoltageV.toFixed(2)}V
            </p>
          </div>
          <div className="rounded-lg bg-slate-900 border border-slate-800 px-3 py-2">
            <p className="text-[10px] text-slate-400">HYSTERESIS (30–55%)</p>
            <p className="text-sm font-bold text-white tabular-nums">
              {sim.soilPct}% → {sim.pumpOn ? 'ON' : 'OFF'}
            </p>
          </div>
          <div className="rounded-lg bg-slate-900 border border-slate-800 px-3 py-2">
            <p className="text-[10px] text-slate-400">GATE SERVO (GPIO18)</p>
            <p className="text-sm font-bold text-amber-300 tabular-nums">
              {sim.gateAngleDeg}° ({sim.pumpOn ? 'OPEN' : 'CLOSED'})
            </p>
          </div>
          <div className="rounded-lg bg-slate-900 border border-slate-800 px-3 py-2">
            <p className="text-[10px] text-slate-400">SAVED / PALM / DAY</p>
            <p className="text-sm font-bold text-emerald-300 tabular-nums">
              {sim.litersSavedToday.toFixed(1)} L (40%)
            </p>
          </div>
        </div>
      </div>

      {/* Interactive Controls: Soil Moisture Slider + 15-Second Dry-Run Safety Simulator */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Control 1: Soil Moisture Hysteresis Test */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="falaj-soil-slider"
              className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5"
            >
              <Droplets className="w-4 h-4 text-teal-600 dark:text-teal-400" aria-hidden="true" />
              <span>
                {lang === 'ar'
                  ? 'رطوبة التربة المقاسة (GPIO34)'
                  : 'Simulated Soil Moisture (GPIO34)'}
              </span>
            </label>
            <span
              dir="ltr"
              className="font-mono text-sm font-bold text-teal-700 dark:text-teal-400 tabular-nums"
            >
              {soilPct}%
            </span>
          </div>

          <input
            id="falaj-soil-slider"
            type="range"
            min={0}
            max={100}
            value={soilPct}
            onChange={(e) => handleSoilChange(Number(e.target.value))}
            className="w-full accent-teal-600"
          />

          <div className="flex flex-wrap gap-1.5">
            {[
              { pct: 20, en: 'Dry Sand (20%)', ar: 'رمل جاف (20%)' },
              { pct: 42, en: 'Deadband (42%)', ar: 'نطاق الهسترة (42%)' },
              { pct: 65, en: 'Irrigated (65%)', ar: 'مروي (65%)' },
            ].map((preset) => (
              <button
                key={preset.pct}
                type="button"
                onClick={() => handleSoilChange(preset.pct)}
                className="px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 hover:border-teal-500 text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                {lang === 'ar' ? preset.ar : preset.en}
              </button>
            ))}
          </div>

          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            <BidiText
              text={
                lang === 'ar'
                  ? 'اختبر الهسترة: اختر 20% لتشغيل المضخة، ثم اسحب إلى 42% (ستبقى تعمل)، ثم 65% لإيقافها، ثم عُد إلى 42% (ستبقى متوقفة!).'
                  : 'Test hysteresis: click 20% (Pump ON), move to 42% (stays ON), click 65% (Pump OFF), then return to 42% (stays OFF!).'
              }
              lang={lang}
            />
          </p>
        </div>

        {/* Control 2: 15-Second Dry-Run Safety Timeout Simulator */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <Timer className="w-4 h-4 text-amber-600 dark:text-amber-400" aria-hidden="true" />
              <span>
                {lang === 'ar'
                  ? 'محاكي مهلة الأمان 15 ثانية'
                  : '15-Second Dry-Run Safety Timeout'}
              </span>
            </span>
            <span
              dir="ltr"
              className={`font-mono text-sm font-bold tabular-nums ${
                sim.lockout
                  ? 'text-rose-600 dark:text-rose-400'
                  : 'text-slate-800 dark:text-slate-200'
              }`}
            >
              {sim.telemetry.dry_run_sec}s / 15s
            </span>
          </div>

          <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className={`h-full transition-all duration-200 ${
                sim.lockout
                  ? 'bg-rose-600'
                  : timeoutPct >= 75
                  ? 'bg-amber-500'
                  : 'bg-teal-600'
              }`}
              style={{ width: `${timeoutPct}%` }}
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={!sim.pumpOn || sim.lockout}
              onClick={() => {
                setAutoTimerRunning((v) => !v);
                onInteract?.();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-700 hover:bg-teal-800 dark:bg-teal-500 dark:hover:bg-teal-400 text-white dark:text-slate-950 text-xs font-semibold disabled:opacity-50"
            >
              {autoTimerRunning ? (
                <Square className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <Play className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>
                {autoTimerRunning
                  ? lang === 'ar'
                    ? 'إيقاف العداد'
                    : 'Pause Timer'
                  : lang === 'ar'
                  ? 'تشغيل اختبار التشغيل الجاف'
                  : 'Run Dry-Run Timer'}
              </span>
            </button>

            <button
              type="button"
              disabled={!sim.pumpOn || sim.lockout}
              onClick={() => {
                setRunElapsedSec(15);
                onInteract?.();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-amber-400 dark:border-amber-700 text-amber-900 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/30 text-xs font-semibold disabled:opacity-50"
            >
              <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                {lang === 'ar' ? 'محاكاة بلوغ 15s' : 'Trigger 15s Timeout'}
              </span>
            </button>

            {sim.lockout && (
              <button
                type="button"
                onClick={handleResetLockout}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-700 hover:bg-rose-800 text-white text-xs font-semibold"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {lang === 'ar' ? 'فك إقفال الأمان' : 'Reset Safety Lockout'}
                </span>
              </button>
            )}
          </div>

          {sim.lockout && (
            <div className="rounded-lg border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/35 px-3 py-2 flex items-start gap-2 text-xs text-rose-900 dark:text-rose-200">
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" aria-hidden="true" />
              <span>
                {lang === 'ar'
                  ? 'تم تفعيل إقفال التشغيل الجاف بعد 15 ثانية: أُوقفت المضخة وأُغلقت بوابة الفلج إلى 0° لحماية المضخة.'
                  : 'DRY_RUN_LOCKOUT latched at 15s: Pump OFF and GPIO18 Falaj gate forced closed to 0° to prevent pump burnout.'}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Live MQTT / JSON Telemetry Monitor (Strictly LTR) */}
      <div
        dir="ltr"
        className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-2 text-start"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
          <div className="flex items-center gap-2 text-teal-400 font-semibold">
            <Radio className="w-3.5 h-3.5" aria-hidden="true" />
            <span>MQTT LIVE TELEMETRY · {sim.mqttTopic}</span>
          </div>
          <span className="text-slate-400">115200 baud · JSON</span>
        </div>
        <div className="font-mono text-[11px] leading-5 space-y-1 text-emerald-300 max-h-32 overflow-y-auto">
          {mqttFeed.map((jsonLine, idx) => (
            <div key={idx} className="break-all">
              <span className="text-slate-500">PUB&gt; </span>
              {jsonLine}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
