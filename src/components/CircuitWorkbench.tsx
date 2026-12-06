import React, { useEffect, useMemo, useState } from 'react';
import { Pause, Play, Sun, Trash2 } from 'lucide-react';
import {
  DEFAULT_SIM_CONFIG,
  simulateLightLampCircuit,
  type SimulationConfig,
} from '../lib/circuitSim';
import { t, UI_STRINGS } from '../lib/i18n';
import type { Language } from '../types';

interface CircuitWorkbenchProps {
  lang: Language;
  config?: SimulationConfig;
  compact?: boolean;
  onLightInteract?: () => void;
}

export const CircuitWorkbench: React.FC<CircuitWorkbenchProps> = ({
  lang,
  config = DEFAULT_SIM_CONFIG,
  compact = false,
  onLightInteract,
}) => {
  const [lightPercent, setLightPercent] = useState<number>(28);
  const [isStreaming, setIsStreaming] = useState<boolean>(true);
  const [serialLines, setSerialLines] = useState<string[]>([]);

  const metrics = useMemo(
    () => simulateLightLampCircuit(lightPercent, config),
    [lightPercent, config],
  );

  // Append periodic Serial Monitor readings when streaming is active
  useEffect(() => {
    if (!isStreaming) return;
    const appendLine = () => {
      const now = new Date();
      const stamp = now.toTimeString().slice(0, 8);
      setSerialLines((prev) => [...prev.slice(-14), `[${stamp}] ${metrics.serialLine}`]);
    };
    appendLine();
    const timer = window.setInterval(appendLine, 1400);
    return () => window.clearInterval(timer);
  }, [isStreaming, metrics.serialLine]);

  // Build SVG PWM waveform path (4 cycles) based on current duty cycle
  const pwmWavePath = useMemo(() => {
    const duty = metrics.dutyCyclePercent / 100;
    const cycles = 4;
    const cycleW = 36;
    const startX = 12;
    const highY = 14;
    const lowY = 38;
    let d = `M ${startX} ${lowY}`;
    for (let i = 0; i < cycles; i++) {
      const x0 = startX + i * cycleW;
      const highW = Math.max(0, Math.min(cycleW, cycleW * duty));
      if (duty <= 0.01) {
        d += ` L ${x0 + cycleW} ${lowY}`;
      } else if (duty >= 0.99) {
        if (i === 0) d = `M ${startX} ${highY}`;
        d += ` L ${x0 + cycleW} ${highY}`;
      } else {
        d += ` L ${x0} ${highY} L ${x0 + highW} ${highY} L ${x0 + highW} ${lowY} L ${x0 + cycleW} ${lowY}`;
      }
    }
    return d;
  }, [metrics.dutyCyclePercent]);

  const ledGlowOpacity = Number((metrics.pwmValue / 255).toFixed(2));

  const handleLightChange = (val: number) => {
    setLightPercent(val);
    onLightInteract?.();
  };

  return (
    <div className="space-y-4">
      {/* Interactive Light Control Bar */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor={compact ? 'light-slider-compact' : 'light-slider-main'}
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white"
          >
            <Sun className="w-4 h-4 text-amber-500 shrink-0" aria-hidden="true" />
            <span>{t(UI_STRINGS.lab.lightSliderLabel, lang)}</span>
          </label>
          <div dir="ltr" className="font-mono text-xs sm:text-sm font-semibold text-teal-700 dark:text-teal-400 tabular-nums">
            {metrics.lightPercent}% · ~{metrics.luxEstimate} lux
          </div>
        </div>

        <input
          id={compact ? 'light-slider-compact' : 'light-slider-main'}
          type="range"
          min={0}
          max={100}
          step={1}
          value={lightPercent}
          onChange={(e) => handleLightChange(Number(e.target.value))}
          className="studio-slider w-full bg-gradient-to-r from-slate-800 via-amber-400 to-amber-200 dark:from-slate-800 dark:via-amber-500 dark:to-amber-200"
        />

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-1.5">
            {[
              { val: 5, en: 'Night (5%)', ar: 'ليل (5%)' },
              { val: 38, en: 'Dusk (38%)', ar: 'غسق (38%)' },
              { val: 90, en: 'Gulf Noon (90%)', ar: 'ظهيرة (90%)' },
            ].map((preset) => (
              <button
                key={preset.val}
                type="button"
                onClick={() => handleLightChange(preset.val)}
                className={`px-2.5 py-1 rounded-md border text-xs font-medium transition-colors whitespace-nowrap ${
                  Math.abs(lightPercent - preset.val) <= 3
                    ? 'border-teal-600 dark:border-teal-400 bg-teal-50 dark:bg-teal-950/50 text-teal-800 dark:text-teal-300'
                    : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-slate-400'
                }`}
              >
                {lang === 'ar' ? preset.ar : preset.en}
              </button>
            ))}
          </div>

          <span
            dir="ltr"
            className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums"
          >
            THRESH={config.darkThreshold} · MIN_PWM={config.minPwm}
          </span>
        </div>
      </div>

      {/* Strictly LTR Virtual Circuit & Oscilloscope Canvas */}
      <div
        dir="ltr"
        data-testid="circuit-canvas"
        className="rounded-xl border border-slate-300 dark:border-slate-800 bg-slate-950 text-slate-100 p-4 sm:p-5 workbench-grid space-y-4"
      >
        {/* Top Live Telemetry Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pb-3 border-b border-slate-800 font-mono text-xs tabular-nums">
          <div>
            <p className="text-slate-400">R_LDR</p>
            <p className="text-sm font-semibold text-slate-100">
              {(metrics.ldrResistanceOhm / 1000).toFixed(1)} kΩ
            </p>
          </div>
          <div>
            <p className="text-slate-400">V_A0 / ADC</p>
            <p className="text-sm font-semibold text-teal-400">
              {metrics.dividerVoltage.toFixed(2)}V · {metrics.adcValue}
            </p>
          </div>
          <div>
            <p className="text-slate-400">~D9 PWM</p>
            <p className="text-sm font-semibold text-amber-400">
              {metrics.pwmValue}/255 ({metrics.dutyCyclePercent}%)
            </p>
          </div>
          <div>
            <p className="text-slate-400">I_LED · STATE</p>
            <p className="text-sm font-semibold text-slate-100">
              {metrics.ledCurrentMa} mA ·{' '}
              <span
                className={
                  metrics.lampState === 'OFF'
                    ? 'text-slate-400'
                    : metrics.lampState === 'NIGHTLIGHT'
                    ? 'text-teal-300'
                    : 'text-amber-300'
                }
              >
                {metrics.lampState}
              </span>
            </p>
          </div>
        </div>

        {/* Interactive SVG Circuit Schematic */}
        <svg
          direction="ltr"
          viewBox="0 0 680 250"
          className={`w-full [direction:ltr] ${compact ? 'h-48' : 'h-60 sm:h-64'}`}
          role="img"
          aria-label={`Live Arduino Uno circuit: LDR voltage ${metrics.dividerVoltage}V, ADC ${metrics.adcValue}, PWM ${metrics.pwmValue}, LED state ${metrics.lampState}`}
        >
          <defs>
            <radialGradient id="ledGlowGrad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fbbf24" stopOpacity={Math.max(0.1, ledGlowOpacity)} />
              <stop offset="55%" stopColor="#f59e0b" stopOpacity={ledGlowOpacity * 0.45} />
              <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Arduino Uno Board */}
          <rect
            x="24"
            y="26"
            width="176"
            height="198"
            rx="10"
            fill="#0f172a"
            stroke="#0d9488"
            strokeWidth="2"
          />
          <rect x="14" y="54" width="18" height="32" rx="2" fill="#475569" />
          <text x="112" y="52" textAnchor="middle" fill="#2dd4bf" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono">
            ARDUINO UNO
          </text>
          <text x="112" y="68" textAnchor="middle" fill="#64748b" fontSize="9.5" fontFamily="IBM Plex Mono">
            ATmega328P · 5V TTL
          </text>

          {/* MCU Chip */}
          <rect x="64" y="92" width="66" height="58" rx="4" fill="#1e293b" stroke="#334155" />
          <text x="97" y="124" textAnchor="middle" fill="#94a3b8" fontSize="8.5" fontFamily="IBM Plex Mono">
            MCU 16MHz
          </text>

          {/* Pin labels on Arduino right edge */}
          {[
            { y: 58, label: '5V', color: '#ef4444' },
            { y: 98, label: 'A0', color: '#2dd4bf' },
            { y: 158, label: '~D9', color: '#f59e0b' },
            { y: 198, label: 'GND', color: '#94a3b8' },
          ].map((pin) => (
            <g key={pin.label}>
              <circle cx="192" cy={pin.y} r="4.5" fill={pin.color} />
              <text
                x="182"
                y={pin.y + 3.5}
                textAnchor="end"
                fill={pin.color}
                fontSize="10.5"
                fontWeight="600"
                fontFamily="IBM Plex Mono"
              >
                {pin.label}
              </text>
            </g>
          ))}

          {/* Wiring Traces */}
          {/* 5V Rail to LDR top */}
          <path d="M196 58 H320 V74" stroke="#ef4444" strokeWidth="2.2" fill="none" />
          {/* Midpoint node to A0 */}
          <path d="M196 98 H320" stroke="#2dd4bf" strokeWidth="2.2" fill="none" />
          {/* 10kOhm to GND */}
          <path d="M320 120 V198 H196" stroke="#64748b" strokeWidth="2.2" fill="none" />
          {/* ~D9 PWM wire to 220Ohm & LED */}
          <path
            d="M196 158 H435"
            stroke="#f59e0b"
            strokeWidth={metrics.pwmValue > 0 ? 2.6 : 1.8}
            strokeDasharray={metrics.pwmValue > 0 ? '6 3' : undefined}
            fill="none"
          />
          {/* LED Cathode to GND */}
          <path d="M565 158 H618 V198 H320" stroke="#64748b" strokeWidth="2.2" fill="none" />

          {/* Ambient Light Rays hitting LDR */}
          <g opacity={0.2 + (metrics.lightPercent / 100) * 0.8}>
            <line x1="274" y1="36" x2="298" y2="62" stroke="#fcd34d" strokeWidth="2" />
            <line x1="292" y1="28" x2="310" y2="56" stroke="#fcd34d" strokeWidth="2" />
            <text x="262" y="28" fill="#fcd34d" fontSize="9.5" fontFamily="IBM Plex Mono">
              {metrics.luxEstimate} lux
            </text>
          </g>

          {/* LDR Photoresistor Component */}
          <circle cx="320" cy="86" r="16" fill="#1e293b" stroke="#2dd4bf" strokeWidth="1.8" />
          <path
            d="M311 86 L315 80 L320 92 L325 80 L329 86"
            stroke="#e2e8f0"
            strokeWidth="1.5"
            fill="none"
          />
          <text x="344" y="83" fill="#e2e8f0" fontSize="10.5" fontWeight="600" fontFamily="IBM Plex Mono">
            LDR
          </text>
          <text x="344" y="96" fill="#94a3b8" fontSize="9" fontFamily="IBM Plex Mono">
            {(metrics.ldrResistanceOhm / 1000).toFixed(1)}kΩ
          </text>

          {/* Midpoint A0 Junction Dot */}
          <circle cx="320" cy="108" r="4.5" fill="#2dd4bf" />
          <text x="236" y="92" fill="#2dd4bf" fontSize="9.5" fontFamily="IBM Plex Mono">
            V={metrics.dividerVoltage.toFixed(2)}V
          </text>

          {/* 10kOhm Pull-Down Resistor */}
          <rect x="311" y="130" width="18" height="44" rx="3" fill="#1e293b" stroke="#94a3b8" strokeWidth="1.6" />
          <text x="338" y="156" fill="#cbd5e1" fontSize="10" fontFamily="IBM Plex Mono">
            10kΩ
          </text>

          {/* 220Ohm Series Resistor */}
          <rect x="435" y="149" width="46" height="18" rx="3" fill="#1e293b" stroke="#f59e0b" strokeWidth="1.6" />
          <text x="458" y="142" textAnchor="middle" fill="#fde68a" fontSize="10" fontFamily="IBM Plex Mono">
            220Ω
          </text>
          <path d="M481 158 H525" stroke="#f59e0b" strokeWidth="2.2" />

          {/* LED Bulb + Dynamic Glow Halo */}
          <circle cx="545" cy="158" r="40" fill="url(#ledGlowGrad)" />
          <circle
            cx="545"
            cy="158"
            r="19"
            fill={metrics.pwmValue > 0 ? `rgba(251, 191, 36, ${0.22 + ledGlowOpacity * 0.78})` : '#1e293b'}
            stroke={metrics.pwmValue > 0 ? '#fbbf24' : '#64748b'}
            strokeWidth="2.2"
          />
          <text
            x="545"
            y="162"
            textAnchor="middle"
            fill={metrics.pwmValue > 120 ? '#0f172a' : '#e2e8f0'}
            fontSize="9.5"
            fontWeight="700"
            fontFamily="IBM Plex Mono"
          >
            LED
          </text>
          <text x="545" y="191" textAnchor="middle" fill="#fde68a" fontSize="9.5" fontFamily="IBM Plex Mono">
            {metrics.dutyCyclePercent}% · {metrics.lampState}
          </text>

          {/* Mini PWM Oscilloscope Box (Top Right) */}
          <g transform="translate(462, 24)">
            <rect
              x="0"
              y="0"
              width="192"
              height="68"
              rx="6"
              fill="#020617"
              stroke="#334155"
              strokeWidth="1.2"
            />
            <text x="10" y="14" fill="#94a3b8" fontSize="8.5" fontFamily="IBM Plex Mono">
              ~D9 PWM SCOPE (490Hz)
            </text>
            <g transform="translate(10, 14)">
              <path d={pwmWavePath} stroke="#fbbf24" strokeWidth="2" fill="none" />
            </g>
            <text x="182" y="61" textAnchor="end" fill="#fbbf24" fontSize="8.5" fontFamily="IBM Plex Mono">
              Duty {metrics.dutyCyclePercent}%
            </text>
          </g>
        </svg>

        {/* Live Serial Monitor Panel (Strictly LTR) */}
        <div className="rounded-lg border border-slate-800 bg-slate-900/90 overflow-hidden">
          <div className="px-3 py-2 border-b border-slate-800 flex items-center justify-between gap-2 text-xs">
            <span className="font-mono font-semibold text-teal-400">
              {t(UI_STRINGS.lab.serialMonitor, lang)}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsStreaming((v) => !v)}
                className="inline-flex items-center gap-1 px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
              >
                {isStreaming ? (
                  <>
                    <Pause className="w-3 h-3" aria-hidden="true" />
                    <span>{t(UI_STRINGS.lab.pauseSim, lang)}</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3 h-3" aria-hidden="true" />
                    <span>{t(UI_STRINGS.lab.resumeSim, lang)}</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => setSerialLines([])}
                className="inline-flex items-center gap-1 px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
              >
                <Trash2 className="w-3 h-3" aria-hidden="true" />
                <span>{t(UI_STRINGS.lab.clearSerial, lang)}</span>
              </button>
            </div>
          </div>

          <div
            data-testid="serial-monitor"
            className="p-3 h-28 overflow-y-auto font-mono text-xs space-y-1 text-emerald-300 tabular-nums"
          >
            {serialLines.length === 0 ? (
              <p className="text-slate-500">Waiting for 9600 baud telemetry...</p>
            ) : (
              serialLines.map((line, idx) => (
                <div key={`${idx}-${line}`} className="leading-relaxed">
                  {line}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
