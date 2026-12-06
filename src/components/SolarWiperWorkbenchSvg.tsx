import React, { useEffect, useRef, useState } from 'react';
import {
  Activity,
  BatteryCharging,
  Play,
  RotateCcw,
  Sun,
  TrendingUp,
  Wind,
} from 'lucide-react';
import {
  buildSolarTelemetryJson,
  computeDualLdrReading,
  computeL298nState,
  executeCleaningPass,
  INITIAL_RECOVERY_PASSES,
  SOLAR_SOILING_TRIGGER_PCT,
  type RecoveryPassRecord,
  type WiperFsmState,
} from '../lib/solarWiperSim';
import type { Language } from '../types';

interface SolarWiperWorkbenchSvgProps {
  lang: Language;
  onPassLogged?: (record: RecoveryPassRecord) => void;
}

export const SolarWiperWorkbenchSvg: React.FC<SolarWiperWorkbenchSvgProps> = ({
  lang,
  onPassLogged,
}) => {
  const [irradianceWm2, setIrradianceWm2] = useState<number>(950);
  const [dustCoverPct, setDustCoverPct] = useState<number>(24);
  const [batteryVoltageV, setBatteryVoltageV] = useState<number>(7.4);
  const [fsmState, setFsmState] = useState<WiperFsmState>('IDLE_MONITORING');
  const [wiperProgress, setWiperProgress] = useState<number>(0); // 0..100 carriage X position across PV array
  const [passes, setPasses] = useState<RecoveryPassRecord[]>(
    INITIAL_RECOVERY_PASSES,
  );
  const [telemetryLog, setTelemetryLog] = useState<string[]>([]);
  const [isSweeping, setIsSweeping] = useState<boolean>(false);

  const timersRef = useRef<number[]>([]);

  const reading = computeDualLdrReading(irradianceWm2, dustCoverPct);
  const l298n = computeL298nState(fsmState, batteryVoltageV);

  // Append telemetry line whenever key reading or FSM state changes
  useEffect(() => {
    const line = buildSolarTelemetryJson(
      reading,
      fsmState,
      l298n,
      passes.length,
    );
    setTelemetryLog((prev) => {
      if (prev[prev.length - 1] === line) return prev;
      return [...prev.slice(-4), line];
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    reading.refAdc,
    reading.panelAdc,
    reading.soilingRatioPct,
    fsmState,
    l298n.batteryVoltageV,
    passes.length,
  ]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const clearSweepTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  const runAutonomousPass = () => {
    if (isSweeping) return;
    clearSweepTimers();
    setIsSweeping(true);

    const beforeSnapshot = computeDualLdrReading(irradianceWm2, dustCoverPct);
    const nextPassNum = passes.length + 1;
    const nowLabel = `${String(10 + nextPassNum).padStart(2, '0')}:${String(
      (nextPassNum * 17) % 60,
    ).padStart(2, '0')} GST`;

    setFsmState('VERIFY_SOILING');

    const schedule = (ms: number, fn: () => void) => {
      const id = window.setTimeout(fn, ms);
      timersRef.current.push(id);
    };

    schedule(350, () => {
      setFsmState('SWEEP_FORWARD');
      setWiperProgress(35);
    });
    schedule(700, () => {
      setWiperProgress(75);
      setDustCoverPct((prev) => Math.max(4, Number((prev * 0.45).toFixed(1))));
    });
    schedule(1050, () => {
      setWiperProgress(100);
      setFsmState('DWELL_REVERSAL');
    });
    schedule(1400, () => {
      setFsmState('SWEEP_RETURN');
      setWiperProgress(50);
    });
    schedule(1750, () => {
      setWiperProgress(0);
      const { afterDustPct, record } = executeCleaningPass(
        beforeSnapshot,
        nextPassNum,
        nowLabel,
      );
      setDustCoverPct(afterDustPct);
      setPasses((prev) => [...prev, record]);
      setFsmState('LOG_TELEMETRY');
      onPassLogged?.(record);
    });
    schedule(2200, () => {
      setFsmState('COOLDOWN_LOCKOUT');
      setIsSweeping(false);
    });
  };

  const handleResetDemo = () => {
    clearSweepTimers();
    setIsSweeping(false);
    setIrradianceWm2(950);
    setDustCoverPct(24);
    setBatteryVoltageV(7.4);
    setWiperProgress(0);
    setFsmState('IDLE_MONITORING');
  };

  // Carriage X coordinate on SVG PV panel (x=54..304)
  const carriageX = 56 + (wiperProgress / 100) * 238;
  const dustOpacity = Math.min(0.75, dustCoverPct / 50);

  const latestPass = passes[passes.length - 1];

  return (
    <div className="space-y-4">
      {/* Interactive ESP32 + L298N + Dual-LDR Differential-Drive SVG Schematic */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-950 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span
              className={`inline-block w-2.5 h-2.5 rounded-full ${
                isSweeping
                  ? 'bg-amber-400'
                  : reading.cleaningTriggered
                  ? 'bg-rose-400'
                  : 'bg-emerald-400'
              }`}
              aria-hidden="true"
            />
            <span
              dir="ltr"
              className="text-xs font-mono font-semibold text-slate-100"
            >
              ESP32 (3.3V) · DUAL-LDR (GPIO34/35) · L298N (7.4V ISOLATED)
            </span>
          </div>
          <span
            dir="ltr"
            className={`text-[11px] font-mono font-bold px-2.5 py-0.5 rounded border ${
              fsmState === 'SWEEP_FORWARD' || fsmState === 'SWEEP_RETURN'
                ? 'border-amber-500/70 bg-amber-950/60 text-amber-300'
                : fsmState === 'DWELL_REVERSAL'
                ? 'border-rose-500/70 bg-rose-950/60 text-rose-300'
                : reading.cleaningTriggered
                ? 'border-rose-500/70 bg-rose-950/50 text-rose-300'
                : 'border-teal-500/60 bg-teal-950/50 text-teal-300'
            }`}
          >
            FSM: {fsmState}
          </span>
        </div>

        <svg
          direction="ltr"
          viewBox="0 0 760 275"
          className="w-full h-auto rounded-lg bg-slate-900/90 border border-slate-800 [direction:ltr]"
          role="img"
          aria-label={
            lang === 'ar'
              ? 'مخطط تفاعلي لروبوت تنظيف الألواح الشمسية باستخدام ESP32 و L298N ومجسي LDR'
              : 'Interactive schematic of ESP32 dual-LDR solar PV dust-wiper robot with isolated 7.4V L298N motor driver'
          }
        >
          {/* Left: Solar PV Array + Moving Microfiber Wiper Carriage + Dual LDRs */}
          <g>
            <rect
              x="22"
              y="18"
              width="318"
              height="168"
              rx="10"
              fill="#0f172a"
              stroke="#334155"
              strokeWidth="1.5"
            />
            <text
              x="34"
              y="36"
              fill="#94a3b8"
              fontSize="10"
              fontFamily="monospace"
              fontWeight="700"
            >
              400W GULF SOLAR PV PANEL (2.0 m²)
            </text>

            {/* Silicon Photovoltaic Cell Grid */}
            <rect
              x="44"
              y="46"
              width="274"
              height="94"
              rx="5"
              fill="#0c2a4a"
              stroke="#38bdf8"
              strokeWidth="1.2"
            />
            {[90, 136, 182, 228, 274].map((vx) => (
              <line
                key={vx}
                x1={vx}
                y1="46"
                x2={vx}
                y2="140"
                stroke="#1e3a5f"
                strokeWidth="1"
              />
            ))}
            {[77, 109].map((hy) => (
              <line
                key={hy}
                x1="44"
                y1={hy}
                x2="318"
                y2={hy}
                stroke="#1e3a5f"
                strokeWidth="1"
              />
            ))}

            {/* Desert Dust Layer Overlay (scales with dustCoverPct) */}
            <rect
              x="44"
              y="46"
              width="274"
              height="94"
              rx="5"
              fill="#d97706"
              opacity={dustOpacity}
            />
            <text
              x="181"
              y="98"
              textAnchor="middle"
              fill="#f8fafc"
              fontSize="12"
              fontFamily="monospace"
              fontWeight="700"
            >
              {reading.soilingRatioPct}% SOILING · {reading.soiledPowerW}W
            </text>

            {/* Moving Differential-Drive Dry Microfiber Wiper Carriage */}
            <g transform={`translate(${carriageX}, 40)`}>
              <rect
                x="-7"
                y="0"
                width="14"
                height="106"
                rx="3"
                fill={isSweeping ? '#2dd4bf' : '#64748b'}
                stroke="#f8fafc"
                strokeWidth="1.2"
              />
              <rect x="-10" y="-4" width="20" height="8" rx="2" fill="#f59e0b" />
              <rect x="-10" y="102" width="20" height="8" rx="2" fill="#f59e0b" />
            </g>

            {/* Clean Reference LDR (GPIO34) vs Panel-Surface Dust LDR (GPIO35) */}
            <rect
              x="34"
              y="150"
              width="136"
              height="28"
              rx="5"
              fill="#042f2e"
              stroke="#14b8a6"
              strokeWidth="1.2"
            />
            <text
              x="102"
              y="163"
              textAnchor="middle"
              fill="#5eead4"
              fontSize="9"
              fontFamily="monospace"
              fontWeight="700"
            >
              REF LDR · GPIO34
            </text>
            <text
              x="102"
              y="174"
              textAnchor="middle"
              fill="#e2e8f0"
              fontSize="9"
              fontFamily="monospace"
            >
              {reading.refAdc} ({reading.refVoltage.toFixed(2)}V)
            </text>

            <rect
              x="182"
              y="150"
              width="144"
              height="28"
              rx="5"
              fill="#451a03"
              stroke="#f59e0b"
              strokeWidth="1.2"
            />
            <text
              x="254"
              y="163"
              textAnchor="middle"
              fill="#fcd34d"
              fontSize="9"
              fontFamily="monospace"
              fontWeight="700"
            >
              DUST LDR · GPIO35
            </text>
            <text
              x="254"
              y="174"
              textAnchor="middle"
              fill="#fef3c7"
              fontSize="9"
              fontFamily="monospace"
            >
              {reading.panelAdc} ({reading.panelVoltage.toFixed(2)}V)
            </text>
          </g>

          {/* Wiring: Dual LDR -> ESP32 ADC1 */}
          <path
            d="M 340 162 L 380 162 L 380 96 L 402 96"
            fill="none"
            stroke="#14b8a6"
            strokeWidth="2"
          />
          <path
            d="M 340 170 L 388 170 L 388 118 L 402 118"
            fill="none"
            stroke="#f59e0b"
            strokeWidth="2"
          />

          {/* Center: ESP32-WROOM-32E (3.3V Logic) */}
          <g>
            <rect
              x="402"
              y="26"
              width="146"
              height="160"
              rx="10"
              fill="#0f172a"
              stroke="#38bdf8"
              strokeWidth="1.8"
            />
            <text
              x="475"
              y="48"
              textAnchor="middle"
              fill="#f8fafc"
              fontSize="11"
              fontFamily="monospace"
              fontWeight="700"
            >
              ESP32-WROOM-32E
            </text>
            <text
              x="475"
              y="62"
              textAnchor="middle"
              fill="#38bdf8"
              fontSize="9"
              fontFamily="monospace"
            >
              3.3V LOGIC · WI-FI
            </text>
            <text x="410" y="92" fill="#5eead4" fontSize="9" fontFamily="monospace">
              IO34 (REF)
            </text>
            <text x="410" y="114" fill="#fcd34d" fontSize="9" fontFamily="monospace">
              IO35 (DUST)
            </text>
            <text
              x="540"
              y="136"
              textAnchor="end"
              fill="#c084fc"
              fontSize="9"
              fontFamily="monospace"
            >
              L: 25/26/27
            </text>
            <text
              x="540"
              y="154"
              textAnchor="end"
              fill="#c084fc"
              fontSize="9"
              fontFamily="monospace"
            >
              R: 33/32/14
            </text>
            <text
              x="475"
              y="176"
              textAnchor="middle"
              fill="#94a3b8"
              fontSize="9"
              fontFamily="monospace"
            >
              STAR-GND BUS
            </text>
          </g>

          {/* Wiring: ESP32 3.3V PWM -> L298N */}
          <path
            d="M 548 132 L 566 132 L 566 84 L 584 84"
            fill="none"
            stroke="#c084fc"
            strokeWidth="2"
          />
          <path
            d="M 548 150 L 572 150 L 572 104 L 584 104"
            fill="none"
            stroke="#c084fc"
            strokeWidth="2"
          />

          {/* Right Top: L298N Dual H-Bridge Driver */}
          <g>
            <rect
              x="584"
              y="22"
              width="154"
              height="108"
              rx="10"
              fill={l298n.undervoltageRisk ? '#450a0a' : '#1e1b4b'}
              stroke={l298n.undervoltageRisk ? '#f87171' : '#a855f7'}
              strokeWidth="1.8"
            />
            <text
              x="661"
              y="42"
              textAnchor="middle"
              fill="#f8fafc"
              fontSize="11"
              fontFamily="monospace"
              fontWeight="700"
            >
              L298N H-BRIDGE
            </text>
            <text
              x="661"
              y="58"
              textAnchor="middle"
              fill="#d8b4fe"
              fontSize="9"
              fontFamily="monospace"
            >
              FLYBACK + 100nF SNUBBER
            </text>
            <text
              x="661"
              y="78"
              textAnchor="middle"
              fill="#fde047"
              fontSize="10"
              fontFamily="monospace"
              fontWeight="700"
            >
              MOTOR OUT: {l298n.motorRailVoltageV.toFixed(1)}V
            </text>
            <text
              x="661"
              y="95"
              textAnchor="middle"
              fill="#cbd5e1"
              fontSize="9"
              fontFamily="monospace"
            >
              L:{l298n.leftDirection}({l298n.pwmDutyLeft}) R:{l298n.rightDirection}(
              {l298n.pwmDutyRight})
            </text>
            <text
              x="661"
              y="115"
              textAnchor="middle"
              fill={l298n.undervoltageRisk ? '#fca5a5' : '#86efac'}
              fontSize="8.5"
              fontFamily="monospace"
              fontWeight="700"
            >
              {l298n.undervoltageRisk
                ? 'LOW TORQUE (<4.5V)'
                : 'DROP ~2.0V NOMINAL'}
            </text>
          </g>

          {/* Right Bottom: Isolated 7.4V 2S LiPo Battery + 470uF Bulk Cap */}
          <g>
            <rect
              x="584"
              y="148"
              width="154"
              height="56"
              rx="8"
              fill="#1c1917"
              stroke="#f59e0b"
              strokeWidth="1.5"
            />
            <text
              x="661"
              y="168"
              textAnchor="middle"
              fill="#fcd34d"
              fontSize="10"
              fontFamily="monospace"
              fontWeight="700"
            >
              ISOLATED 2S LiPo: {l298n.batteryVoltageV.toFixed(1)}V
            </text>
            <text
              x="661"
              y="184"
              textAnchor="middle"
              fill="#e7e5e4"
              fontSize="8.5"
              fontFamily="monospace"
            >
              + 470µF BULK DECOUPLING CAP
            </text>
            <line
              x1="661"
              y1="148"
              x2="661"
              y2="130"
              stroke="#f59e0b"
              strokeWidth="2.5"
            />
          </g>

          {/* Shared Common Star-GND Bus across bottom */}
          <path
            d="M 102 186 L 102 238 L 661 238 L 661 204"
            fill="none"
            stroke="#94a3b8"
            strokeWidth="1.8"
            strokeDasharray="5 4"
          />
          <line
            x1="475"
            y1="186"
            x2="475"
            y2="238"
            stroke="#94a3b8"
            strokeWidth="1.8"
            strokeDasharray="5 4"
          />
          <rect
            x="232"
            y="225"
            width="296"
            height="24"
            rx="5"
            fill="#0f172a"
            stroke="#64748b"
            strokeWidth="1"
          />
          <text
            x="380"
            y="240"
            textAnchor="middle"
            fill="#cbd5e1"
            fontSize="9.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            SHARED STAR-GND (ESP32 + 7.4V L298N + DUAL LDR)
          </text>
        </svg>

        {/* Live Telemetry Strip (4 cells) */}
        <div
          dir="ltr"
          className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-start"
        >
          <div className="rounded-lg bg-slate-900 border border-slate-800 px-3 py-2">
            <p className="text-[10px] font-mono text-slate-400">
              SOILING RATIO (SAR)
            </p>
            <p
              className={`text-sm font-mono font-bold ${
                reading.soilingRatioPct >= SOLAR_SOILING_TRIGGER_PCT
                  ? 'text-rose-400'
                  : 'text-emerald-400'
              }`}
            >
              {reading.soilingRatioPct.toFixed(1)}%{' '}
              <span className="text-[10px] font-normal text-slate-400">
                (≥15% trig)
              </span>
            </p>
          </div>
          <div className="rounded-lg bg-slate-900 border border-slate-800 px-3 py-2">
            <p className="text-[10px] font-mono text-slate-400">
              OPTICAL EFFICIENCY
            </p>
            <p className="text-sm font-mono font-bold text-teal-400">
              {reading.efficiencyPct.toFixed(1)}%
            </p>
          </div>
          <div className="rounded-lg bg-slate-900 border border-slate-800 px-3 py-2">
            <p className="text-[10px] font-mono text-slate-400">
              PV POWER / LOSS
            </p>
            <p className="text-sm font-mono font-bold text-amber-300">
              {reading.soiledPowerW}W{' '}
              <span className="text-xs text-rose-400">
                (−{reading.powerLossW}W)
              </span>
            </p>
          </div>
          <div className="rounded-lg bg-slate-900 border border-slate-800 px-3 py-2">
            <p className="text-[10px] font-mono text-slate-400">
              L298N MOTOR RAIL
            </p>
            <p
              className={`text-sm font-mono font-bold ${
                l298n.undervoltageRisk ? 'text-rose-400' : 'text-sky-400'
              }`}
            >
              {l298n.motorRailVoltageV.toFixed(1)}V{' '}
              <span className="text-[10px] font-normal text-slate-400">
                (−2.0V drop)
              </span>
            </p>
          </div>
        </div>
      </div>

      {/* Controls Grid: Environmental Sliders + Autonomous Wiper Pass Trigger */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-800 dark:text-slate-100">
              <span className="inline-flex items-center gap-1.5">
                <Wind className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                {lang === 'ar'
                  ? 'نسبة تراكم الغبار الصحراوي (GPIO35)'
                  : 'Desert Dust Accumulation (GPIO35)'}
              </span>
              <span dir="ltr" className="font-mono text-amber-700 dark:text-amber-300">
                {dustCoverPct.toFixed(1)}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={45}
              step={1}
              value={Math.round(dustCoverPct)}
              disabled={isSweeping}
              onChange={(e) => {
                setDustCoverPct(Number(e.target.value));
                if (!isSweeping) setFsmState('IDLE_MONITORING');
              }}
              aria-label="Desert dust accumulation percentage"
              className="w-full accent-amber-600 cursor-pointer"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-800 dark:text-slate-100">
              <span className="inline-flex items-center gap-1.5">
                <Sun className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" aria-hidden="true" />
                {lang === 'ar' ? 'الإشعاع الشمسي (W/m²)' : 'Solar Irradiance (W/m²)'}
              </span>
              <span dir="ltr" className="font-mono text-teal-700 dark:text-teal-400">
                {irradianceWm2} W/m²
              </span>
            </div>
            <input
              type="range"
              min={100}
              max={1050}
              step={25}
              value={irradianceWm2}
              disabled={isSweeping}
              onChange={(e) => setIrradianceWm2(Number(e.target.value))}
              aria-label="Solar irradiance in watts per square meter"
              className="w-full accent-teal-600 cursor-pointer"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-800 dark:text-slate-100">
              <span className="inline-flex items-center gap-1.5">
                <BatteryCharging className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" aria-hidden="true" />
                {lang === 'ar'
                  ? 'جهد بطارية 2S المعزولة (L298N VS)'
                  : 'Isolated 2S LiPo Voltage (L298N VS)'}
              </span>
              <span dir="ltr" className="font-mono text-sky-700 dark:text-sky-400">
                {batteryVoltageV.toFixed(1)}V → {l298n.motorRailVoltageV.toFixed(1)}V
              </span>
            </div>
            <input
              type="range"
              min={6.0}
              max={8.4}
              step={0.2}
              value={batteryVoltageV}
              onChange={(e) => setBatteryVoltageV(Number(e.target.value))}
              aria-label="Isolated 2S LiPo battery voltage"
              className="w-full accent-sky-600 cursor-pointer"
            />
          </div>

          {/* Quick Gulf Field Weather Presets */}
          <div className="flex flex-wrap gap-1.5 pt-1">
            <button
              type="button"
              disabled={isSweeping}
              onClick={() => {
                setIrradianceWm2(950);
                setDustCoverPct(4);
                setFsmState('IDLE_MONITORING');
              }}
              className="px-2.5 py-1 rounded border border-slate-300 dark:border-slate-700 text-[11px] font-medium text-slate-700 dark:text-slate-200 hover:border-teal-600 disabled:opacity-50"
            >
              {lang === 'ar' ? 'صباح صافٍ (4%)' : 'Clean Morning (4%)'}
            </button>
            <button
              type="button"
              disabled={isSweeping}
              onClick={() => {
                setIrradianceWm2(950);
                setDustCoverPct(24);
                setFsmState('IDLE_MONITORING');
              }}
              className="px-2.5 py-1 rounded border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 text-[11px] font-medium text-amber-800 dark:text-amber-300 hover:border-amber-500 disabled:opacity-50"
            >
              {lang === 'ar' ? 'عاصفة غبار (24%)' : 'Haboob Dust (24%)'}
            </button>
            <button
              type="button"
              disabled={isSweeping}
              onClick={() => {
                setIrradianceWm2(1000);
                setDustCoverPct(36);
                setFsmState('IDLE_MONITORING');
              }}
              className="px-2.5 py-1 rounded border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/30 text-[11px] font-medium text-rose-800 dark:text-rose-300 hover:border-rose-500 disabled:opacity-50"
            >
              {lang === 'ar' ? 'شمال كثيف (36%)' : 'Heavy Shamal (36%)'}
            </button>
            <button
              type="button"
              disabled={isSweeping}
              onClick={() => {
                setIrradianceWm2(150);
                setDustCoverPct(28);
                setFsmState('IDLE_MONITORING');
              }}
              className="px-2.5 py-1 rounded border border-slate-300 dark:border-slate-700 text-[11px] font-medium text-slate-600 dark:text-slate-300 hover:border-slate-500 disabled:opacity-50"
            >
              {lang === 'ar' ? 'غروب (150 W/m²)' : 'Dusk Gate (150 W/m²)'}
            </button>
          </div>
        </div>

        {/* Autonomous Wiper Action & Decision Status Card */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col justify-between gap-3">
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              {lang === 'ar'
                ? 'قرار التنظيف الذاتي (عتبة ≥15% نهاراً)'
                : 'Autonomous Cleaning Decision (≥15% Daylight Rule)'}
            </h3>
            <div
              className={`rounded-lg border p-3 text-xs leading-relaxed ${
                !reading.daylightValid
                  ? 'border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300'
                  : reading.cleaningTriggered
                  ? 'border-rose-300 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/30 text-rose-900 dark:text-rose-200'
                  : 'border-emerald-300 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200'
              }`}
            >
              {!reading.daylightValid
                ? lang === 'ar'
                  ? `قفل ضوء النهار مفعّل (${irradianceWm2} W/m² < 250 W/m²): يمنع ESP32 التشغيل الكاذب عند الغروب أو الظل.`
                  : `Daylight Gate Blocked (${irradianceWm2} W/m² < 250 W/m²): ESP32 inhibits false dusk cleaning runs.`
                : reading.cleaningTriggered
                ? lang === 'ar'
                  ? `تجاوزت نسبة الغبار ${reading.soilingRatioPct}% (≥15%)! جاهز لتنفيذ دورة المسح الجاف بالمايكروفايبر وتسجيل منحنى الاستعادة.`
                  : `Soiling Attenuation reached ${reading.soilingRatioPct}% (≥15% threshold)! Ready to run autonomous dry microfiber pass & log recovery curve.`
                : lang === 'ar'
                ? `اللوح ضمن النطاق النظيف (${reading.soilingRatioPct}% < 15%). المحركات متوقفة لتوفير طاقة بطارية 7.4V.`
                : `Panel within clean band (${reading.soilingRatioPct}% < 15%). Motors stay braked to conserve 7.4V battery.`}
            </div>
            {l298n.undervoltageRisk && (
              <p className="text-[11px] font-medium text-rose-700 dark:text-rose-300">
                {lang === 'ar'
                  ? `تحذير هبوط L298N: جهد المحركات الفعلي ${l298n.motorRailVoltageV.toFixed(1)}V أقل من 4.5V وقد تتوقف العربة عن الحركة!`
                  : `L298N Voltage Drop Warning: Effective motor voltage (${l298n.motorRailVoltageV.toFixed(1)}V) fell below 4.5V — torque stall risk!`}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={isSweeping || !reading.daylightValid}
              onClick={runAutonomousPass}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-lg bg-teal-700 hover:bg-teal-800 dark:bg-teal-500 dark:hover:bg-teal-400 text-white dark:text-slate-950 text-xs font-semibold transition-colors disabled:opacity-50"
            >
              <Play className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                {isSweeping
                  ? lang === 'ar'
                    ? 'جاري تنفيذ شوط المسح...'
                    : 'Executing Wiper Pass...'
                  : lang === 'ar'
                  ? 'تشغيل دورة التنظيف وتسجيل المنحنى'
                  : 'Run Autonomous Wiper Pass & Log'}
              </span>
            </button>
            <button
              type="button"
              onClick={handleResetDemo}
              className="inline-flex items-center gap-1 px-3 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-teal-600"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{lang === 'ar' ? 'إعادة' : 'Reset'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Before / After Efficiency Recovery Curves Web Dashboard */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <TrendingUp
              className="w-4 h-4 text-teal-700 dark:text-teal-400"
              aria-hidden="true"
            />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              {lang === 'ar'
                ? 'لوحة منحنيات استعادة الكفاءة قبل وبعد التنظيف (Web Dashboard)'
                : 'Before / After Efficiency Recovery Curves (Web Dashboard)'}
            </h3>
          </div>
          {latestPass && (
            <span
              dir="ltr"
              className="text-xs font-mono font-semibold text-emerald-700 dark:text-emerald-400"
            >
              Pass #{latestPass.passNumber}: {latestPass.beforeEfficiencyPct}% →{' '}
              {latestPass.afterEfficiencyPct}% (+{latestPass.recoveredPowerW}W)
            </span>
          )}
        </div>

        {/* SVG Comparative Recovery Chart */}
        <div className="rounded-lg bg-slate-950 border border-slate-800 p-3">
          <svg
            viewBox="0 0 680 175"
            className="w-full h-auto"
            role="img"
            aria-label="Before and after solar PV efficiency recovery curve across autonomous cleaning passes"
          >
            {/* Horizontal grid lines 50%..100% */}
            {[50, 75, 85, 100].map((val) => {
              const y = 145 - ((val - 50) / 50) * 115;
              return (
                <g key={val}>
                  <line
                    x1="46"
                    y1={y}
                    x2="660"
                    y2={y}
                    stroke={val === 85 ? '#f59e0b' : '#1e293b'}
                    strokeDasharray={val === 85 ? '4 4' : undefined}
                    strokeWidth="1"
                  />
                  <text
                    x="38"
                    y={y + 3}
                    textAnchor="end"
                    fill={val === 85 ? '#fbbf24' : '#64748b'}
                    fontSize="9"
                    fontFamily="monospace"
                  >
                    {val}%
                  </text>
                </g>
              );
            })}

            <text
              x="660"
              y="14"
              textAnchor="end"
              fill="#fbbf24"
              fontSize="8.5"
              fontFamily="monospace"
            >
              --- 85% CLEAN TRIGGER FLOOR (15% SOILING LOSS)
            </text>

            {/* Plot each pass as paired Before (amber) -> After (teal) slope & bars */}
            {passes.slice(-5).map((p, idx, arr) => {
              const slotW = 580 / Math.max(arr.length, 2);
              const baseX = 70 + idx * slotW;
              const yBefore =
                145 -
                ((Math.max(50, p.beforeEfficiencyPct) - 50) / 50) * 115;
              const yAfter =
                145 -
                ((Math.max(50, p.afterEfficiencyPct) - 50) / 50) * 115;

              return (
                <g key={p.id}>
                  {/* Before Bar */}
                  <rect
                    x={baseX}
                    y={yBefore}
                    width="24"
                    height={145 - yBefore}
                    rx="3"
                    fill="#d97706"
                    opacity="0.85"
                  />
                  {/* After Bar */}
                  <rect
                    x={baseX + 34}
                    y={yAfter}
                    width="24"
                    height={145 - yAfter}
                    rx="3"
                    fill="#14b8a6"
                  />
                  {/* Recovery Slope Connector */}
                  <line
                    x1={baseX + 12}
                    y1={yBefore}
                    x2={baseX + 46}
                    y2={yAfter}
                    stroke="#f8fafc"
                    strokeWidth="1.8"
                  />
                  <circle cx={baseX + 12} cy={yBefore} r="3.5" fill="#fbbf24" />
                  <circle cx={baseX + 46} cy={yAfter} r="3.5" fill="#2dd4bf" />
                  <text
                    x={baseX + 12}
                    y={yBefore - 6}
                    textAnchor="middle"
                    fill="#fcd34d"
                    fontSize="8.5"
                    fontFamily="monospace"
                  >
                    {p.beforeEfficiencyPct}%
                  </text>
                  <text
                    x={baseX + 46}
                    y={yAfter - 6}
                    textAnchor="middle"
                    fill="#5eead4"
                    fontSize="8.5"
                    fontFamily="monospace"
                    fontWeight="700"
                  >
                    {p.afterEfficiencyPct}%
                  </text>
                  <text
                    x={baseX + 29}
                    y="163"
                    textAnchor="middle"
                    fill="#94a3b8"
                    fontSize="9"
                    fontFamily="monospace"
                  >
                    Pass #{p.passNumber} (+{p.recoveredPowerW}W)
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Compact Logged Passes Summary Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                <th className="py-1.5 pe-3 text-start font-semibold">
                  {lang === 'ar' ? 'الدورة' : 'Pass'}
                </th>
                <th className="py-1.5 pe-3 text-start font-semibold">
                  {lang === 'ar' ? 'الإشعاع' : 'Irradiance'}
                </th>
                <th className="py-1.5 pe-3 text-start font-semibold">
                  {lang === 'ar' ? 'قبل التنظيف' : 'Before Clean'}
                </th>
                <th className="py-1.5 pe-3 text-start font-semibold">
                  {lang === 'ar' ? 'بعد التنظيف' : 'After Clean'}
                </th>
                <th className="py-1.5 text-start font-semibold">
                  {lang === 'ar' ? 'القدرة المستعادة' : 'Recovered Power'}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
              {passes.map((p) => (
                <tr key={p.id} className="text-slate-700 dark:text-slate-200">
                  <td dir="ltr" className="py-1.5 pe-3 font-mono font-semibold text-start">
                    #{p.passNumber} · {p.timestampLabel}
                  </td>
                  <td dir="ltr" className="py-1.5 pe-3 font-mono text-start">
                    {p.irradianceWm2} W/m²
                  </td>
                  <td dir="ltr" className="py-1.5 pe-3 font-mono text-amber-700 dark:text-amber-300 text-start">
                    {p.beforeEfficiencyPct}% ({p.beforePowerW}W)
                  </td>
                  <td dir="ltr" className="py-1.5 pe-3 font-mono text-teal-700 dark:text-teal-400 text-start">
                    {p.afterEfficiencyPct}% ({p.afterPowerW}W)
                  </td>
                  <td dir="ltr" className="py-1.5 font-mono font-bold text-emerald-700 dark:text-emerald-400 text-start">
                    +{p.recoveredPowerW} W
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Live ESP32 JSON Telemetry Stream */}
      <div
        dir="ltr"
        className="rounded-xl bg-slate-950 border border-slate-800 p-3.5 space-y-1.5 text-start"
      >
        <div className="flex items-center justify-between text-[11px] font-mono text-teal-400">
          <span className="inline-flex items-center gap-1.5 font-semibold">
            <Activity className="w-3.5 h-3.5" aria-hidden="true" />
            HTTPS / MQTT TELEMETRY STREAM · gulf/solar/wiper-04/recovery
          </span>
          <span className="text-slate-400">115200 baud · JSON</span>
        </div>
        <div className="space-y-1 font-mono text-[11px] text-emerald-300/90 max-h-24 overflow-y-auto">
          {telemetryLog.map((line, i) => (
            <div key={`${i}-${line.length}`} className="break-all leading-snug">
              <span className="text-slate-500">POST&gt; </span>
              {line}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
