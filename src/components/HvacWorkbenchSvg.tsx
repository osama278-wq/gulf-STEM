import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Bug,
  DoorClosed,
  DoorOpen,
  FastForward,
  Play,
  RotateCcw,
  Terminal,
  Thermometer,
  Timer,
  Users,
} from 'lucide-react';
import {
  evaluateHvacController,
  HVAC_DOOR_GRACE_SEC,
  HVAC_SETBACK_TIMEOUT_SEC,
  type HvacInjectedFault,
} from '../lib/hvacSim';
import type { Language } from '../types';

interface HvacWorkbenchSvgProps {
  lang: Language;
  injectedFault?: HvacInjectedFault;
  onChangeFault?: (fault: HvacInjectedFault) => void;
}

export const HvacWorkbenchSvg: React.FC<HvacWorkbenchSvgProps> = ({
  lang,
  injectedFault: controlledFault,
  onChangeFault,
}) => {
  const [internalFault, setInternalFault] = useState<HvacInjectedFault>('none');
  const activeFault = controlledFault ?? internalFault;
  const setFault = (next: HvacInjectedFault) => {
    setInternalFault(next);
    onChangeFault?.(next);
  };
  const [tempC, setTempC] = useState<number>(25.5);
  const [humidityPct, setHumidityPct] = useState<number>(52);
  const [pirOccupied, setPirOccupied] = useState<boolean>(true);
  const [doorClosed, setDoorClosed] = useState<boolean>(true);
  const [unoccupiedSec, setUnoccupiedSec] = useState<number>(0);
  const [doorOpenSec, setDoorOpenSec] = useState<number>(0);
  const [timerRunning, setTimerRunning] = useState<boolean>(true);

  // Non-blocking 1s simulator clock for 2-minute (120s) setback & 30s door grace timers
  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      if (!pirOccupied) {
        setUnoccupiedSec((s) => Math.min(HVAC_SETBACK_TIMEOUT_SEC, s + 1));
      }
      if (!doorClosed) {
        setDoorOpenSec((s) => Math.min(60, s + 1));
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, pirOccupied, doorClosed]);

  const output = evaluateHvacController({
    tempC,
    humidityPct,
    pirOccupied,
    doorClosed,
    unoccupiedElapsedSec: unoccupiedSec,
    doorOpenElapsedSec: doorOpenSec,
    injectedFault: activeFault,
  });

  const handleToggleOccupied = (occupied: boolean) => {
    setPirOccupied(occupied);
    if (occupied) {
      setUnoccupiedSec(0);
    }
  };

  const handleToggleDoor = (closed: boolean) => {
    setDoorClosed(closed);
    if (closed) {
      setDoorOpenSec(0);
    }
  };

  const handleReset = () => {
    setTempC(25.5);
    setHumidityPct(52);
    setPirOccupied(true);
    setDoorClosed(true);
    setUnoccupiedSec(0);
    setDoorOpenSec(0);
    setTimerRunning(true);
    setFault('none');
  };

  const modeBadgeTone =
    output.mode === 'DOOR_OPEN_PAUSE'
      ? 'border-rose-500/70 bg-rose-950/60 text-rose-300'
      : output.mode === 'ECO_SETBACK'
      ? 'border-emerald-500/70 bg-emerald-950/60 text-emerald-300'
      : output.mode === 'SETBACK_COUNTDOWN'
      ? 'border-amber-500/70 bg-amber-950/60 text-amber-300'
      : 'border-sky-500/70 bg-sky-950/60 text-sky-300';

  return (
    <div className="space-y-4">
      {/* Interactive ESP32 + DHT22 + HC-SR501 PIR + Door Reed + SSD1306 OLED (0x3C) SVG */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-950 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span
              className={`inline-block w-2.5 h-2.5 rounded-full ${
                output.compressorActive ? 'bg-sky-400' : 'bg-emerald-400'
              }`}
              aria-hidden="true"
            />
            <span
              dir="ltr"
              className="text-xs font-mono font-semibold text-slate-100"
            >
              ESP32 (3.3V) · DHT22 (IO4) · PIR (IO27) · REED (IO32) · OLED (0x3C)
            </span>
          </div>
          <span
            dir="ltr"
            className={`text-[11px] font-mono font-bold px-2.5 py-0.5 rounded border ${modeBadgeTone}`}
          >
            {output.mode} · {output.targetSetpointC.toFixed(0)}°C
          </span>
        </div>

        <svg
          direction="ltr"
          viewBox="0 0 760 278"
          className="w-full h-auto rounded-lg bg-slate-900/90 border border-slate-800 [direction:ltr]"
          role="img"
          aria-label={
            lang === 'ar'
              ? 'مخطط تفاعلي لنظام التحكم الذكي بالتكييف مع ESP32 ومجس DHT22 وحساس PIR ومفتاح الباب وشاشة OLED 0x3C'
              : 'Interactive schematic of ESP32 classroom HVAC controller with DHT22 on GPIO4, HC-SR501 PIR on GPIO27, Door Reed on GPIO32, and SSD1306 OLED at 0x3C'
          }
        >
          {/* Left Column: 3 Fused Sensors */}
          {/* 1. DHT22 + 10kOhm Pull-Up */}
          <g>
            <rect
              x="20"
              y="18"
              width="210"
              height="74"
              rx="8"
              fill={output.dht11Failed ? '#451a03' : '#0f172a'}
              stroke={output.dht11Failed ? '#f59e0b' : '#14b8a6'}
              strokeWidth="1.6"
            />
            <text
              x="32"
              y="36"
              fill="#5eead4"
              fontSize="10"
              fontFamily="monospace"
              fontWeight="700"
            >
              DHT22 · GPIO4 + 10kΩ→3V3
            </text>
            <text x="32" y="54" fill="#f8fafc" fontSize="11" fontFamily="monospace" fontWeight="700">
              {output.tempC.toFixed(1)}°C · {output.humidityPct}% RH · HI {output.heatIndexC.toFixed(1)}°C
            </text>
            <text
              x="32"
              y="74"
              fill={output.dht11Failed ? '#fbbf24' : '#94a3b8'}
              fontSize="9"
              fontFamily="monospace"
              fontWeight="700"
            >
              {output.dht11Failed
                ? 'DHT11 FAILED (>50°C)! DHT22 OK'
                : 'DHT22 VALID (−40..+80°C)'}
            </text>
          </g>

          {/* 2. HC-SR501 PIR Motion */}
          <g>
            <rect
              x="20"
              y="104"
              width="210"
              height="68"
              rx="8"
              fill={pirOccupied ? '#042f2e' : '#0f172a'}
              stroke={pirOccupied ? '#2dd4bf' : '#475569'}
              strokeWidth="1.6"
            />
            <text
              x="32"
              y="124"
              fill="#5eead4"
              fontSize="10"
              fontFamily="monospace"
              fontWeight="700"
            >
              HC-SR501 PIR · GPIO27
            </text>
            <text
              x="32"
              y="144"
              fill={pirOccupied ? '#86efac' : '#cbd5e1'}
              fontSize="10.5"
              fontFamily="monospace"
              fontWeight="700"
            >
              {output.pirPinLogic}
            </text>
            <text x="32" y="160" fill="#94a3b8" fontSize="8.5" fontFamily="monospace">
              5V VIN · Native 3.3V OUT Logic
            </text>
          </g>

          {/* 3. Door Magnetic Reed Switch (GPIO32 INPUT_PULLUP) */}
          <g>
            <rect
              x="20"
              y="184"
              width="210"
              height="74"
              rx="8"
              fill={!doorClosed ? '#450a0a' : '#0f172a'}
              stroke={!doorClosed ? '#f87171' : '#38bdf8'}
              strokeWidth="1.6"
            />
            <text
              x="32"
              y="204"
              fill={!doorClosed ? '#fca5a5' : '#7dd3fc'}
              fontSize="10"
              fontFamily="monospace"
              fontWeight="700"
            >
              DOOR REED · GPIO32 PULLUP
            </text>
            <text
              x="32"
              y="224"
              fill={!doorClosed ? '#fecaca' : '#e2e8f0'}
              fontSize="10.5"
              fontFamily="monospace"
              fontWeight="700"
            >
              {output.doorPinLogic}
            </text>
            <text x="32" y="242" fill="#94a3b8" fontSize="8.5" fontFamily="monospace">
              {!doorClosed
                ? `Open ${doorOpenSec}s / ${HVAC_DOOR_GRACE_SEC}s grace`
                : 'Magnet Closed → Pulled to GND'}
            </text>
          </g>

          {/* Wires from Sensors to ESP32 */}
          <path d="M 230 54 L 274 54 L 274 96 L 306 96" fill="none" stroke="#14b8a6" strokeWidth="2" />
          <line x1="230" y1="138" x2="306" y2="138" stroke="#2dd4bf" strokeWidth="2" />
          <path d="M 230 220 L 274 220 L 274 176 L 306 176" fill="none" stroke={!doorClosed ? '#f87171' : '#38bdf8'} strokeWidth="2" />

          {/* Center: ESP32-WROOM-32E (3.3V) */}
          <g>
            <rect
              x="306"
              y="32"
              width="162"
              height="196"
              rx="10"
              fill="#0f172a"
              stroke="#38bdf8"
              strokeWidth="1.8"
            />
            <text
              x="387"
              y="54"
              textAnchor="middle"
              fill="#f8fafc"
              fontSize="11"
              fontFamily="monospace"
              fontWeight="700"
            >
              ESP32-WROOM-32E
            </text>
            <text
              x="387"
              y="69"
              textAnchor="middle"
              fill="#38bdf8"
              fontSize="9"
              fontFamily="monospace"
            >
              millis() SENSOR FUSION
            </text>

            {/* Left Pin Labels */}
            <text x="316" y="100" fill="#5eead4" fontSize="9.5" fontFamily="monospace">
              IO4 (DHT22)
            </text>
            <text x="316" y="141" fill="#5eead4" fontSize="9.5" fontFamily="monospace">
              IO27 (PIR)
            </text>
            <text x="316" y="180" fill="#7dd3fc" fontSize="9.5" fontFamily="monospace">
              IO32 (REED)
            </text>

            {/* Right Pin Labels (staggered Y so zero overlap!) */}
            <text x="458" y="118" textAnchor="end" fill="#67e8f9" fontSize="9" fontFamily="monospace">
              IO21/22 I2C
            </text>
            <text x="458" y="160" textAnchor="end" fill="#f9a8d4" fontSize="9" fontFamily="monospace">
              IO19 RELAY
            </text>
            <text x="387" y="212" textAnchor="middle" fill="#94a3b8" fontSize="8.5" fontFamily="monospace">
              secrets.h · MQTTS 8883
            </text>
          </g>

          {/* Wires from ESP32 to OLED & HVAC Relay */}
          <path d="M 468 114 L 502 114 L 502 88 L 522 88" fill="none" stroke="#22d3ee" strokeWidth="2" />
          <path d="M 468 156 L 502 156 L 502 216 L 522 216" fill="none" stroke="#f472b6" strokeWidth="2" />

          {/* Right Top: Realistic SSD1306 128x64 I2C OLED (0x3C) */}
          <g>
            <rect
              x="522"
              y="18"
              width="218"
              height="148"
              rx="10"
              fill="#020617"
              stroke="#22d3ee"
              strokeWidth="2"
            />
            <text
              x="534"
              y="35"
              fill="#67e8f9"
              fontSize="9"
              fontFamily="monospace"
              fontWeight="700"
            >
              SSD1306 128×64 OLED · I2C 0x3C
            </text>
            {/* Inner OLED active pixel screen */}
            <rect
              x="532"
              y="44"
              width="198"
              height="108"
              rx="4"
              fill="#000000"
              stroke={output.oledOnline ? '#164e63' : '#7f1d1d'}
              strokeWidth="1.2"
            />
            {output.oledOnline ? (
              <>
                {/* Yellow top header strip (classic dual-color SSD1306) */}
                <text
                  x="542"
                  y="66"
                  fill={activeFault !== 'none' ? '#fb7185' : '#fde047'}
                  fontSize="11.5"
                  fontFamily="monospace"
                  fontWeight="700"
                >
                  {output.oledLines[0]}
                </text>
                {/* Cyan lower data lines */}
                <text
                  x="542"
                  y="91"
                  fill={activeFault !== 'none' ? '#fca5a5' : '#67e8f9'}
                  fontSize="11"
                  fontFamily="monospace"
                >
                  {output.oledLines[1]}
                </text>
                <text
                  x="542"
                  y="115"
                  fill={activeFault !== 'none' ? '#fbbf24' : '#22d3ee'}
                  fontSize="11"
                  fontFamily="monospace"
                  fontWeight="700"
                >
                  {output.oledLines[2]}
                </text>
                <text
                  x="542"
                  y="139"
                  fill="#a5f3fc"
                  fontSize="11"
                  fontFamily="monospace"
                >
                  {output.oledLines[3]}
                </text>
              </>
            ) : (
              <text
                x="631"
                y="102"
                textAnchor="middle"
                fill="#475569"
                fontSize="10"
                fontFamily="monospace"
                fontWeight="700"
              >
                [BLANK — NO I2C ACK]
              </text>
            )}
          </g>

          {/* Right Bottom: HVAC Opto-Relay Output */}
          <g>
            <rect
              x="522"
              y="182"
              width="218"
              height="76"
              rx="10"
              fill={output.compressorActive ? '#0c4a6e' : '#064e3b'}
              stroke={output.compressorActive ? '#38bdf8' : '#34d399'}
              strokeWidth="1.6"
            />
            <text
              x="631"
              y="204"
              textAnchor="middle"
              fill="#f8fafc"
              fontSize="10.5"
              fontFamily="monospace"
              fontWeight="700"
            >
              HVAC RELAY · GPIO19
            </text>
            <text
              x="631"
              y="225"
              textAnchor="middle"
              fill={output.compressorActive ? '#bae6fd' : '#a7f3d0'}
              fontSize="11"
              fontFamily="monospace"
              fontWeight="700"
            >
              {output.compressorActive
                ? 'COMPRESSOR ON (COOLING)'
                : 'COMPRESSOR OFF (SAVING)'}
            </text>
            <text
              x="631"
              y="244"
              textAnchor="middle"
              fill="#cbd5e1"
              fontSize="8.5"
              fontFamily="monospace"
            >
              Target: {output.targetSetpointC.toFixed(0)}°C · Saved: {output.estimatedKwhSavedDaily.toFixed(1)} kWh/d
            </text>
          </g>
        </svg>

        {/* DHT11 >50C Failure Alert Banner when user drags slider > 50°C */}
        {output.dht11Failed && (
          <div
            role="alert"
            className="rounded-lg border border-amber-500/70 bg-amber-950/60 px-3.5 py-2.5 flex items-start gap-2.5 text-xs text-amber-200"
          >
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              {lang === 'ar'
                ? `تنبيه صيف الخليج (${output.tempC.toFixed(1)}°C > 50°C): فشل حساس DHT11 وتشبّع تماماً فوق 50°C، بينما يواصل DHT22 القياس بدقة ±0.5°C حتى 80°C!`
                : `Gulf Summer Heat Alert (${output.tempC.toFixed(1)}°C > 50°C): A DHT11 sensor saturates and fails above 50°C! Our DHT22 on GPIO4 remains accurate (±0.5°C) up to 80°C.`}
            </span>
          </div>
        )}
      </div>

      {/* Interactive Controls Grid: DHT22 Environment + PIR/Door/2-Min Setback Timer */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Classroom Environment Sliders */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-800 dark:text-slate-100">
              <span className="inline-flex items-center gap-1.5">
                <Thermometer className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                {lang === 'ar'
                  ? 'درجة الحرارة (DHT22 على GPIO4)'
                  : 'Ambient Temperature (DHT22 · GPIO4)'}
              </span>
              <span dir="ltr" className="font-mono text-amber-700 dark:text-amber-300">
                {tempC.toFixed(1)}°C (HI {output.heatIndexC.toFixed(1)}°C)
              </span>
            </div>
            <input
              type="range"
              min={18}
              max={54}
              step={0.5}
              value={tempC}
              onChange={(e) => setTempC(Number(e.target.value))}
              aria-label="Classroom ambient temperature in Celsius"
              className="w-full accent-amber-600 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] font-mono text-slate-500" dir="ltr">
              <span>18°C</span>
              <span>27°C Eco</span>
              <span className="text-amber-600 dark:text-amber-400 font-semibold">
                50°C DHT11 Limit
              </span>
              <span>54°C</span>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-800 dark:text-slate-100">
              <span>
                {lang === 'ar' ? 'الرطوبة النسبية (%RH)' : 'Relative Humidity (%RH)'}
              </span>
              <span dir="ltr" className="font-mono text-teal-700 dark:text-teal-400">
                {humidityPct}%
              </span>
            </div>
            <input
              type="range"
              min={20}
              max={90}
              step={1}
              value={humidityPct}
              onChange={(e) => setHumidityPct(Number(e.target.value))}
              aria-label="Relative humidity percentage"
              className="w-full accent-teal-600 cursor-pointer"
            />
          </div>

          {/* Quick Environmental Presets */}
          <div className="flex flex-wrap gap-1.5 pt-1">
            <button
              type="button"
              onClick={() => {
                setTempC(25.5);
                setHumidityPct(52);
              }}
              className="px-2.5 py-1 rounded border border-slate-300 dark:border-slate-700 text-[11px] font-medium text-slate-700 dark:text-slate-200 hover:border-teal-600"
            >
              {lang === 'ar' ? 'فصل دراسي (25.5°C)' : 'Classroom (25.5°C)'}
            </button>
            <button
              type="button"
              onClick={() => {
                setTempC(34.0);
                setHumidityPct(78);
              }}
              className="px-2.5 py-1 rounded border border-teal-300 dark:border-teal-800 bg-teal-50 dark:bg-teal-950/30 text-[11px] font-medium text-teal-800 dark:text-teal-300"
            >
              {lang === 'ar' ? 'رطوبة ساحلية (34°C / 78%)' : 'Coastal Humid (34°C / 78%)'}
            </button>
            <button
              type="button"
              onClick={() => {
                setTempC(52.5);
                setHumidityPct(35);
              }}
              className="px-2.5 py-1 rounded border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 text-[11px] font-medium text-amber-800 dark:text-amber-300"
            >
              {lang === 'ar' ? 'اختبار فشل DHT11 (52.5°C)' : 'Test DHT11 >50°C Fail'}
            </button>
          </div>
        </div>

        {/* Occupancy PIR, Door Reed & 2-Minute Non-Blocking Setback Timer */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleToggleOccupied(!pirOccupied)}
              className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-semibold transition-colors ${
                pirOccupied
                  ? 'border-teal-600 bg-teal-50 dark:bg-teal-950/40 text-teal-800 dark:text-teal-300'
                  : 'border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300'
              }`}
            >
              <Users className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                {pirOccupied
                  ? lang === 'ar'
                    ? 'PIR: الفصل مشغول (HIGH)'
                    : 'PIR: Occupied (HIGH)'
                  : lang === 'ar'
                  ? 'PIR: الفصل فارغ (LOW)'
                  : 'PIR: Empty (LOW)'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleToggleDoor(!doorClosed)}
              className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-semibold transition-colors ${
                doorClosed
                  ? 'border-sky-600 bg-sky-50 dark:bg-sky-950/40 text-sky-800 dark:text-sky-300'
                  : 'border-rose-600 bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-300'
              }`}
            >
              {doorClosed ? (
                <DoorClosed className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <DoorOpen className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>
                {doorClosed
                  ? lang === 'ar'
                    ? 'الباب مغلق (LOW)'
                    : 'Door Closed (LOW)'
                  : lang === 'ar'
                  ? 'الباب مفتوح (HIGH)'
                  : 'Door Open (HIGH)'}
              </span>
            </button>
          </div>

          {/* 2-Minute (120s) Non-Blocking millis() Timer Progress */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-800 dark:text-slate-100">
              <span className="inline-flex items-center gap-1.5">
                <Timer className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" aria-hidden="true" />
                {lang === 'ar'
                  ? 'مؤقت التوفير غير المعطِّل (120 ثانية)'
                  : 'Non-Blocking millis() Setback Timer (120s)'}
              </span>
              <span dir="ltr" className="font-mono text-teal-700 dark:text-teal-400">
                {unoccupiedSec}s / {HVAC_SETBACK_TIMEOUT_SEC}s
              </span>
            </div>
            <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className={`h-full transition-all ${
                  output.mode === 'ECO_SETBACK' ? 'bg-emerald-500' : 'bg-amber-500'
                }`}
                style={{
                  width: `${Math.min(100, (unoccupiedSec / HVAC_SETBACK_TIMEOUT_SEC) * 100)}%`,
                }}
              />
            </div>
          </div>

          {/* Fast-Forward Controls so students test 120s setback & 30s door pause instantly */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setPirOccupied(false);
                setUnoccupiedSec((s) => Math.min(HVAC_SETBACK_TIMEOUT_SEC, s + 30));
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-teal-600"
            >
              <FastForward className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{lang === 'ar' ? '+30ث فارغ' : '+30s Empty'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setPirOccupied(false);
                setDoorClosed(true);
                setUnoccupiedSec(HVAC_SETBACK_TIMEOUT_SEC);
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-teal-700 hover:bg-teal-800 dark:bg-teal-500 dark:hover:bg-teal-400 text-white dark:text-slate-950 text-xs font-semibold"
            >
              <Play className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                {lang === 'ar' ? 'تفعيل توفير 2 د (27°C)' : 'Trigger 2-Min Eco (27°C)'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                setDoorClosed(false);
                setDoorOpenSec(HVAC_DOOR_GRACE_SEC);
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/30 text-xs font-semibold text-rose-800 dark:text-rose-300"
            >
              <span>{lang === 'ar' ? 'باب مفتوح 30ث' : 'Door Open 30s'}</span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 hover:border-teal-600"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{lang === 'ar' ? 'إعادة' : 'Reset'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Live Fault-Injection Switcher + ESP32 Serial Monitor Telemetry */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-100">
            <Bug className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
            {lang === 'ar'
              ? 'حقن الأعطال الحية على العتاد (اختبر تأثير الأعطال على OLED)'
              : 'Live Hardware Fault-Injection Simulator (Observe OLED & Serial Response)'}
          </span>
          {activeFault !== 'none' && (
            <button
              type="button"
              onClick={() => setFault('none')}
              className="text-[11px] font-semibold text-teal-700 dark:text-teal-400 hover:underline"
            >
              {lang === 'ar' ? 'إصلاح العطل والعودة للوضع السليم' : 'Clear Fault (Restore Healthy)'}
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: 'none', en: 'Healthy Firmware', ar: 'وضع سليم' },
              { id: 'fault-dht-nan', en: 'Fault 1: Missing 10kΩ (NaN)', ar: 'عطل 1: غياب 10kΩ (NaN)' },
              { id: 'fault-floating-reed', en: 'Fault 2: Floating GPIO32', ar: 'عطل 2: طفو GPIO32' },
              { id: 'fault-blocking-delay', en: 'Fault 3: Blocking delay()', ar: 'عطل 3: تجميد delay()' },
              { id: 'fault-oled-i2c', en: 'Fault 4: Wrong OLED 0x3D', ar: 'عطل 4: عنوان OLED 0x3D' },
            ] as const
          ).map((item) => {
            const selected = activeFault === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={selected}
                onClick={() => setFault(item.id)}
                className={`px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
                  selected
                    ? item.id === 'none'
                      ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300'
                      : 'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-300'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 hover:border-slate-400'
                }`}
              >
                {lang === 'ar' ? item.ar : item.en}
              </button>
            );
          })}
        </div>

        {/* Strictly LTR ESP32 Serial Monitor (115200 baud) */}
        <div
          dir="ltr"
          className="rounded-lg bg-slate-950 border border-slate-800 p-3 font-mono text-[11px] space-y-1 text-start"
        >
          <div className="flex items-center justify-between text-[10px] text-slate-400 border-b border-slate-800 pb-1">
            <span className="inline-flex items-center gap-1.5 text-teal-400 font-semibold">
              <Terminal className="w-3 h-3" aria-hidden="true" />
              ESP32 SERIAL MONITOR · 115200 baud
            </span>
            <span>I2C: 0x3C · millis() non-blocking</span>
          </div>
          <p
            className={
              activeFault !== 'none'
                ? 'text-rose-300 break-words'
                : 'text-emerald-300 break-words'
            }
          >
            &gt; {output.serialLine}
          </p>
        </div>
      </div>
    </div>
  );
};
