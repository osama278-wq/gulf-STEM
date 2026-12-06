import React, { useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  BatteryCharging,
  CloudLightning,
  Moon,
  Radio,
  RotateCcw,
  Thermometer,
  Volume2,
  Waves,
  Zap,
} from 'lucide-react';
import {
  buildWadiCloudJson,
  calculateBatteryBudget,
  evaluateWadiTelemetry,
  type DeploymentContext,
  type NodePowerMode,
} from '../lib/wadiSim';
import type { Language } from '../types';
import { BidiText } from './BidiText';

interface WadiWorkbenchSvgProps {
  lang: Language;
}

export const WadiWorkbenchSvg: React.FC<WadiWorkbenchSvgProps> = ({ lang }) => {
  const [deployment, setDeployment] = useState<DeploymentContext>('wadi');
  const [waterHeightCm, setWaterHeightCm] = useState<number>(55);
  const [rateOfRise, setRateOfRise] = useState<number>(1.0);
  const [ambientTempC, setAmbientTempC] = useState<number>(42.0);
  const [powerMode, setPowerMode] = useState<NodePowerMode>('ACTIVE_BURST');
  const [wakeCounter, setWakeCounter] = useState<number>(14);
  const [cloudLog, setCloudLog] = useState<string[]>([]);

  const telemetry = evaluateWadiTelemetry({
    deployment,
    waterHeightCm,
    rateOfRiseCmPerMin: rateOfRise,
    ambientTempC,
  });

  const battery = calculateBatteryBudget({
    batteryCapacityMah: 2000,
    activeCurrentMa: 120,
    activeSeconds: 6,
    wakeIntervalSeconds: 300,
    sleepCurrentUa: 10,
  });

  useEffect(() => {
    const line = buildWadiCloudJson(telemetry, powerMode, battery.autonomyDays);
    setCloudLog((prev) => {
      if (prev[prev.length - 1] === line) return prev;
      return [...prev.slice(-3), line];
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    telemetry.waterHeightCm,
    telemetry.rateOfRiseCmPerMin,
    telemetry.ambientTempC,
    telemetry.alertLevel,
    powerMode,
  ]);

  const triggerWakeCycle = () => {
    setPowerMode('ACTIVE_BURST');
    setWakeCounter((c) => c + 1);
  };

  const handleReset = () => {
    setDeployment('wadi');
    setWaterHeightCm(55);
    setRateOfRise(1.0);
    setAmbientTempC(42.0);
    setPowerMode('ACTIVE_BURST');
  };

  const [sirenTested, setSirenTested] = useState(false);

  const playPiezoTestChirp = () => {
    setSirenTested(true);
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;
      [0, 0.18].forEach((offset, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(idx === 0 ? 2400 : 1950, now + offset);
        gain.gain.setValueAtTime(0.05, now + offset);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.14);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + offset);
        osc.stop(now + offset + 0.15);
      });
      window.setTimeout(() => {
        void ctx.close().catch(() => {});
      }, 600);
    } catch {
      // Ignore if browser audio policy blocks synthesis
    }
  };

  // Uncompensated (343 m/s @ 20°C) vs Temperature-Compensated v(T) air gap drift in cm
  const uncompGapCm = Number(((telemetry.echoPulseUs * 0.0343) / 2).toFixed(1));
  const driftCm = Number(Math.abs(telemetry.airGapCm - uncompGapCm).toFixed(1));

  // Visual water level height inside SVG basin (basin bottom y=214, top y=76 => 138px range)
  const fillFraction = Math.min(
    0.92,
    Math.max(0.08, telemetry.waterHeightCm / telemetry.sensorMountHeightCm),
  );
  const waterPxHeight = Math.round(fillFraction * 132);
  const waterTopY = 214 - waterPxHeight;

  const alertTone =
    telemetry.alertLevel === 'FLASH_FLOOD_ALERT'
      ? 'border-rose-500/80 bg-rose-950/65 text-rose-200'
      : telemetry.alertLevel === 'WATCH'
      ? 'border-amber-500/70 bg-amber-950/60 text-amber-200'
      : 'border-emerald-500/60 bg-emerald-950/50 text-emerald-300';

  return (
    <div className="space-y-4">
      {/* Live SVG Schematic: Bridge/Tank Ultrasonic + 1k/2k Echo Divider + ESP32 Deep Sleep + Strobe/Siren */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-950 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span
              className={`inline-block w-2.5 h-2.5 rounded-full ${
                telemetry.localAlarmActive
                  ? 'bg-rose-500'
                  : powerMode === 'DEEP_SLEEP'
                  ? 'bg-sky-400'
                  : 'bg-emerald-400'
              }`}
              aria-hidden="true"
            />
            <span
              dir="ltr"
              className="text-xs font-mono font-semibold text-slate-100"
            >
              ESP32 ({powerMode === 'DEEP_SLEEP' ? '10 µA SLEEP' : '120 mA WAKE'}) · ECHO GPIO18 (1kΩ/2kΩ → 3.33V)
            </span>
          </div>
          <span
            dir="ltr"
            className={`text-[11px] font-mono font-bold px-2.5 py-0.5 rounded border ${alertTone}`}
          >
            {telemetry.alertLevel} · +{telemetry.rateOfRiseCmPerMin} cm/min
          </span>
        </div>

        <svg
          direction="ltr"
          viewBox="0 0 760 280"
          className="w-full h-auto rounded-lg bg-slate-900/90 border border-slate-800 [direction:ltr]"
          role="img"
          aria-label={
            lang === 'ar'
              ? 'مخطط تفاعلي لعقدة الإنذار المبكر للأودية والخزانات مع مقسم الجهد 1kΩ/2kΩ والنوم العميق 10 µA'
              : 'Interactive schematic of solar wadi flash-flood and tank telemetry node with 1k/2k ultrasonic Echo divider on GPIO18 and ESP32 Deep Sleep'
          }
        >
          {/* Left: Wadi Cross-Section / Rooftop Tank with Ultrasonic Sensor Mounted Overhead */}
          <g>
            <rect
              x="18"
              y="18"
              width="216"
              height="242"
              rx="10"
              fill="#0f172a"
              stroke="#334155"
              strokeWidth="1.5"
            />
            <text
              x="126"
              y="36"
              textAnchor="middle"
              fill="#94a3b8"
              fontSize="9.5"
              fontFamily="monospace"
              fontWeight="700"
            >
              {deployment === 'wadi'
                ? 'WADI BRIDGE SPAN (300 cm)'
                : 'ROOFTOP WATER TANK (200 cm)'}
            </text>

            {/* Ultrasonic Transducer on Overhead Span */}
            <rect
              x="76"
              y="44"
              width="100"
              height="24"
              rx="4"
              fill="#1e293b"
              stroke="#38bdf8"
              strokeWidth="1.4"
            />
            <text
              x="126"
              y="59"
              textAnchor="middle"
              fill="#7dd3fc"
              fontSize="9"
              fontFamily="monospace"
              fontWeight="700"
            >
              JSN-SR04T (5V)
            </text>

            {/* Basin / Tank Walls */}
            <rect
              x="36"
              y="74"
              width="180"
              height="142"
              rx="4"
              fill="#020617"
              stroke="#475569"
              strokeWidth="1.2"
            />

            {/* Acoustic Wave Beam from Sensor to Water Surface */}
            <line
              x1="126"
              y1="68"
              x2="126"
              y2={waterTopY}
              stroke="#38bdf8"
              strokeWidth="1.6"
              strokeDasharray="4 3"
            />
            <text
              x="134"
              y={Math.max(88, Math.round((72 + waterTopY) / 2))}
              fill="#7dd3fc"
              fontSize="8.5"
              fontFamily="monospace"
            >
              Gap: {telemetry.airGapCm}cm
            </text>

            {/* Dynamic Water Fill */}
            <rect
              x="38"
              y={waterTopY}
              width="176"
              height={waterPxHeight}
              rx="2"
              fill={
                telemetry.alertLevel === 'FLASH_FLOOD_ALERT'
                  ? '#b91c1c'
                  : telemetry.alertLevel === 'WATCH'
                  ? '#b45309'
                  : '#0369a1'
              }
              opacity="0.82"
            />
            <line
              x1="38"
              y1={waterTopY}
              x2="214"
              y2={waterTopY}
              stroke={
                telemetry.alertLevel === 'FLASH_FLOOD_ALERT'
                  ? '#fca5a5'
                  : '#7dd3fc'
              }
              strokeWidth="2"
            />
            <text
              x="126"
              y={Math.min(206, waterTopY + 18)}
              textAnchor="middle"
              fill="#f8fafc"
              fontSize="10.5"
              fontFamily="monospace"
              fontWeight="700"
            >
              H = {telemetry.waterHeightCm} cm
            </text>

            {/* Bottom Acoustic Readout */}
            <text
              x="126"
              y="234"
              textAnchor="middle"
              fill="#cbd5e1"
              fontSize="9"
              fontFamily="monospace"
            >
              t={telemetry.echoPulseUs}µs · v={telemetry.speedOfSoundMs}m/s
            </text>
            <text
              x="126"
              y="249"
              textAnchor="middle"
              fill={
                telemetry.rateOfRiseCmPerMin >= 10
                  ? '#fca5a5'
                  : '#5eead4'
              }
              fontSize="9.5"
              fontFamily="monospace"
              fontWeight="700"
            >
              RISE: +{telemetry.rateOfRiseCmPerMin} cm/min
            </text>
          </g>

          {/* Center-Left: Mandatory 1kOhm / 2kOhm 5V->3.33V Echo Voltage Divider */}
          <g>
            <rect
              x="252"
              y="28"
              width="140"
              height="128"
              rx="8"
              fill="#042f2e"
              stroke="#14b8a6"
              strokeWidth="1.6"
            />
            <text
              x="322"
              y="46"
              textAnchor="middle"
              fill="#5eead4"
              fontSize="9.5"
              fontFamily="monospace"
              fontWeight="700"
            >
              ECHO VOLTAGE DIVIDER
            </text>
            <text x="264" y="68" fill="#fbbf24" fontSize="9" fontFamily="monospace">
              5.0V ECHO ──[ 1kΩ ]──┐
            </text>
            <text x="264" y="88" fill="#2dd4bf" fontSize="9.5" fontFamily="monospace" fontWeight="700">
              NODE: {telemetry.echoDividerVoltageV}V SAFE ──┼→
            </text>
            <text x="264" y="108" fill="#94a3b8" fontSize="9" fontFamily="monospace">
              GND ───────[ 2kΩ ]──┘
            </text>
            <text
              x="322"
              y="138"
              textAnchor="middle"
              fill="#a7f3d0"
              fontSize="8.5"
              fontFamily="monospace"
            >
              V=5×(2k/3k)=3.33V ≤ 3.3V
            </text>

            {/* Solar LiFePO4 Power Block below Divider */}
            <rect
              x="252"
              y="174"
              width="140"
              height="86"
              rx="8"
              fill="#1c1917"
              stroke="#f59e0b"
              strokeWidth="1.5"
            />
            <text
              x="322"
              y="194"
              textAnchor="middle"
              fill="#fcd34d"
              fontSize="9.5"
              fontFamily="monospace"
              fontWeight="700"
            >
              6V SOLAR + LiFePO4
            </text>
            <text
              x="322"
              y="214"
              textAnchor="middle"
              fill="#f8fafc"
              fontSize="10"
              fontFamily="monospace"
              fontWeight="700"
            >
              {powerMode === 'DEEP_SLEEP' ? '10 µA SLEEP' : '120 mA BURST'}
            </text>
            <text
              x="322"
              y="232"
              textAnchor="middle"
              fill="#86efac"
              fontSize="9"
              fontFamily="monospace"
            >
              Est: {battery.autonomyDays}d (no sun)
            </text>
            <text
              x="322"
              y="248"
              textAnchor="middle"
              fill="#a8a29e"
              fontSize="8.5"
              fontFamily="monospace"
            >
              RTC Boot #{wakeCounter}
            </text>
          </g>

          {/* Wires: Sensor -> Divider -> ESP32 */}
          <line x1="234" y1="56" x2="252" y2="56" stroke="#fbbf24" strokeWidth="2" />
          <line x1="392" y1="84" x2="424" y2="84" stroke="#2dd4bf" strokeWidth="2" />
          <line x1="392" y1="210" x2="424" y2="210" stroke="#f59e0b" strokeWidth="2" />

          {/* Center-Right: ESP32-WROOM-32E (Deep Sleep Capable) */}
          <g>
            <rect
              x="424"
              y="28"
              width="156"
              height="216"
              rx="10"
              fill={powerMode === 'DEEP_SLEEP' ? '#0b1120' : '#0f172a'}
              stroke={powerMode === 'DEEP_SLEEP' ? '#64748b' : '#38bdf8'}
              strokeWidth="1.8"
            />
            <text
              x="502"
              y="50"
              textAnchor="middle"
              fill="#f8fafc"
              fontSize="11"
              fontFamily="monospace"
              fontWeight="700"
            >
              ESP32-WROOM-32E
            </text>
            <text
              x="502"
              y="65"
              textAnchor="middle"
              fill={powerMode === 'DEEP_SLEEP' ? '#94a3b8' : '#38bdf8'}
              fontSize="9"
              fontFamily="monospace"
            >
              {powerMode === 'DEEP_SLEEP' ? 'DEEP SLEEP (10 µA)' : 'ACTIVE WI-FI / RTC'}
            </text>

            {/* Staggered Pin Labels (Zero Overlap!) */}
            <text x="434" y="90" fill="#5eead4" fontSize="9.5" fontFamily="monospace">
              IO18 (ECHO 3.3V)
            </text>
            <text x="434" y="112" fill="#7dd3fc" fontSize="9.5" fontFamily="monospace">
              IO5  (TRIG OUT)
            </text>
            <text x="434" y="134" fill="#fcd34d" fontSize="9.5" fontFamily="monospace">
              IO4  (TEMP COMP)
            </text>

            <text x="570" y="160" textAnchor="end" fill="#fb923c" fontSize="9" fontFamily="monospace">
              IO25 STROBE
            </text>
            <text x="570" y="182" textAnchor="end" fill="#f87171" fontSize="9" fontFamily="monospace">
              IO26 SIREN
            </text>
            <text x="502" y="226" textAnchor="middle" fill="#94a3b8" fontSize="8.5" fontFamily="monospace">
              RTC_DATA_ATTR · WDT
            </text>
          </g>

          {/* Wires: ESP32 -> Alarms & Cloud */}
          <path d="M 580 156 L 606 156 L 606 96 L 616 96" fill="none" stroke="#fb923c" strokeWidth="2" />
          <path d="M 580 178 L 606 178 L 606 206 L 616 206" fill="none" stroke="#38bdf8" strokeWidth="2" />

          {/* Right Top: Local Visual Strobe & Piezo Alarm */}
          <g>
            <rect
              x="616"
              y="28"
              width="126"
              height="108"
              rx="10"
              fill={telemetry.localAlarmActive ? '#450a0a' : '#0f172a'}
              stroke={telemetry.localAlarmActive ? '#f87171' : '#475569'}
              strokeWidth="1.8"
            />
            <text
              x="679"
              y="48"
              textAnchor="middle"
              fill="#f8fafc"
              fontSize="9.5"
              fontFamily="monospace"
              fontWeight="700"
            >
              LOCAL ALARM
            </text>
            {telemetry.localAlarmActive && (
              <circle
                cx="679"
                cy="80"
                r="25"
                fill="none"
                stroke="#fde047"
                strokeWidth="1.8"
                strokeDasharray="4 3"
                className="animate-pulse"
              />
            )}
            <circle
              cx="679"
              cy="80"
              r="18"
              fill={telemetry.localAlarmActive ? '#ef4444' : '#1e293b'}
              stroke={telemetry.localAlarmActive ? '#fde047' : '#475569'}
              strokeWidth="2.5"
            />
            <text
              x="679"
              y="84"
              textAnchor="middle"
              fill="#ffffff"
              fontSize="8.5"
              fontFamily="monospace"
              fontWeight="700"
            >
              {telemetry.localAlarmActive ? 'SIREN!' : 'IDLE'}
            </text>
            <text
              x="679"
              y="120"
              textAnchor="middle"
              fill={telemetry.localAlarmActive ? '#fca5a5' : '#94a3b8'}
              fontSize="8.5"
              fontFamily="monospace"
              fontWeight="700"
            >
              {telemetry.localAlarmActive ? 'STROBE + PIEZO ON' : 'STANDBY (0 mA)'}
            </text>
          </g>

          {/* Right Bottom: Cloud Emergency Alert Dispatch */}
          <g>
            <rect
              x="616"
              y="152"
              width="126"
              height="92"
              rx="10"
              fill={telemetry.cloudAlertDispatched ? '#0c4a6e' : '#0f172a'}
              stroke={telemetry.cloudAlertDispatched ? '#38bdf8' : '#475569'}
              strokeWidth="1.6"
            />
            <text
              x="679"
              y="174"
              textAnchor="middle"
              fill="#7dd3fc"
              fontSize="9.5"
              fontFamily="monospace"
              fontWeight="700"
            >
              CLOUD ALERT
            </text>
            <text
              x="679"
              y="196"
              textAnchor="middle"
              fill="#f8fafc"
              fontSize="9"
              fontFamily="monospace"
              fontWeight="700"
            >
              {telemetry.alertLevel === 'FLASH_FLOOD_ALERT'
                ? 'SOS SENT!'
                : telemetry.alertLevel === 'WATCH'
                ? 'WATCH SENT'
                : 'PERIODIC LOG'}
            </text>
            <text
              x="679"
              y="222"
              textAnchor="middle"
              fill="#94a3b8"
              fontSize="8.5"
              fontFamily="monospace"
            >
              MQTT / HTTPS TLS
            </text>
          </g>
        </svg>

        {/* Flash-Flood Surge Alert Callout */}
        {telemetry.localAlarmActive && (
          <div
            role="alert"
            className="rounded-lg border border-rose-500/80 bg-rose-950/65 px-3.5 py-2.5 flex items-start gap-2.5 text-xs text-rose-100"
          >
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              <BidiText
                lang={lang}
                text={
                  lang === 'ar'
                    ? `إنذار سيل جارف فوري! بلغ معدل ارتفاع المنسوب +${telemetry.rateOfRiseCmPerMin} cm/min (أو تجاوز المنسوب الحرج ${telemetry.waterHeightCm} cm): تم تفعيل المصباح الكهرماني والصافرة وإرسال تنبيه طوارئ سحابي.`
                    : `FLASH-FLOOD SURGE ALERT! Rate-of-rise reached +${telemetry.rateOfRiseCmPerMin} cm/min (height ${telemetry.waterHeightCm} cm): Local strobe LED + piezo siren activated and emergency cloud alert dispatched!`
                }
              />
            </span>
          </div>
        )}
      </div>

      {/* Interactive Simulation Controls */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
          {/* Deployment Switcher: Remote Wadi vs Rooftop Tank */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setDeployment('wadi');
                setWaterHeightCm(55);
              }}
              className={`flex-1 px-3 py-1.5 rounded-lg border text-xs font-semibold ${
                deployment === 'wadi'
                  ? 'border-teal-600 bg-teal-50 dark:bg-teal-950/40 text-teal-800 dark:text-teal-300'
                  : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              {lang === 'ar' ? 'وادي ناءٍ (جسر 300 cm)' : 'Remote Wadi Bridge (300 cm)'}
            </button>
            <button
              type="button"
              onClick={() => {
                setDeployment('tank');
                setWaterHeightCm(90);
              }}
              className={`flex-1 px-3 py-1.5 rounded-lg border text-xs font-semibold ${
                deployment === 'tank'
                  ? 'border-teal-600 bg-teal-50 dark:bg-teal-950/40 text-teal-800 dark:text-teal-300'
                  : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              {lang === 'ar' ? 'خزان سطحي (200 cm)' : 'Rooftop Tank (200 cm)'}
            </button>
          </div>

          {/* Water Height Slider */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-800 dark:text-slate-100">
              <span className="inline-flex items-center gap-1.5">
                <Waves className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" aria-hidden="true" />
                {lang === 'ar' ? 'ارتفاع منسوب المياه (cm)' : 'Water Height (cm)'}
              </span>
              <span dir="ltr" className="font-mono text-sky-700 dark:text-sky-400">
                {telemetry.waterHeightCm} cm / {telemetry.sensorMountHeightCm} cm
              </span>
            </div>
            <input
              type="range"
              min={10}
              max={deployment === 'wadi' ? 270 : 180}
              step={5}
              value={waterHeightCm}
              onChange={(e) => setWaterHeightCm(Number(e.target.value))}
              aria-label="Water height in centimeters"
              className="w-full accent-sky-600 cursor-pointer"
            />
          </div>

          {/* Rate of Rise (cm/min) Slider */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-800 dark:text-slate-100">
              <span className="inline-flex items-center gap-1.5">
                <CloudLightning className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" aria-hidden="true" />
                {lang === 'ar' ? 'معدل ارتفاع المنسوب (cm/min)' : 'Rate of Rise (cm/min)'}
              </span>
              <span
                dir="ltr"
                className={`font-mono font-bold ${
                  rateOfRise >= 10
                    ? 'text-rose-600 dark:text-rose-400'
                    : 'text-teal-700 dark:text-teal-400'
                }`}
              >
                +{rateOfRise.toFixed(1)} cm/min
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={25}
              step={0.5}
              value={rateOfRise}
              onChange={(e) => setRateOfRise(Number(e.target.value))}
              aria-label="Water rate of rise in centimeters per minute"
              className="w-full accent-rose-600 cursor-pointer"
            />
          </div>

          {/* Ambient Air Temp Slider (Speed-of-Sound Compensation) */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-800 dark:text-slate-100">
              <span className="inline-flex items-center gap-1.5">
                <Thermometer className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                {lang === 'ar'
                  ? 'حرارة الهواء لتعويض سرعة الصوت'
                  : 'Air Temp for Speed-of-Sound v(T)'}
              </span>
              <span dir="ltr" className="font-mono text-amber-700 dark:text-amber-300">
                {ambientTempC.toFixed(0)}°C → {telemetry.speedOfSoundMs} m/s
              </span>
            </div>
            <input
              type="range"
              min={10}
              max={52}
              step={1}
              value={ambientTempC}
              onChange={(e) => setAmbientTempC(Number(e.target.value))}
              aria-label="Ambient air temperature for speed of sound compensation"
              className="w-full accent-amber-600 cursor-pointer"
            />
          </div>

          {/* Quick Hydrology Scenario Presets */}
          <div className="flex flex-wrap gap-1.5 pt-1">
            <button
              type="button"
              onClick={() => {
                setWaterHeightCm(45);
                setRateOfRise(0.5);
                setPowerMode('ACTIVE_BURST');
              }}
              className="px-2.5 py-1 rounded border border-slate-300 dark:border-slate-700 text-[11px] font-medium text-slate-700 dark:text-slate-200 hover:border-teal-600"
            >
              {lang === 'ar' ? 'منسوب طبيعي (+0.5)' : 'Normal Level (+0.5)'}
            </button>
            <button
              type="button"
              onClick={() => {
                setWaterHeightCm(110);
                setRateOfRise(5.5);
                setPowerMode('ACTIVE_BURST');
              }}
              className="px-2.5 py-1 rounded border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 text-[11px] font-medium text-amber-800 dark:text-amber-300"
            >
              {lang === 'ar' ? 'مطر مستمر (+5.5)' : 'Steady Rain (+5.5)'}
            </button>
            <button
              type="button"
              onClick={() => {
                setWaterHeightCm(145);
                setRateOfRise(18.0);
                setPowerMode('ACTIVE_BURST');
              }}
              className="px-2.5 py-1 rounded border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/30 text-[11px] font-medium text-rose-800 dark:text-rose-300"
            >
              {lang === 'ar' ? 'سيل جارف (+18 cm/min)' : 'Flash-Flood Surge (+18)'}
            </button>
          </div>
        </div>

        {/* ESP32 Deep Sleep Power Mode & Duty-Cycle Card */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col justify-between gap-3">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400 inline-flex items-center gap-1.5">
                <BatteryCharging className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" aria-hidden="true" />
                {lang === 'ar'
                  ? 'دورة النوم العميق (ESP32 Deep Sleep · 10 µA)'
                  : 'ESP32 Deep Sleep Power Cycle (10 µA)'}
              </h3>
              <span dir="ltr" className="text-xs font-mono font-bold text-teal-700 dark:text-teal-400">
                I_avg = {battery.averageCurrentMa.toFixed(2)} mA
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2.5">
                <p className="text-[10px] text-slate-500 dark:text-slate-400">
                  {lang === 'ar' ? 'العمر بدون شمس (2000 mAh)' : 'Autonomy (No Sun · 2000 mAh)'}
                </p>
                <p dir="ltr" className="text-base font-mono font-bold text-emerald-700 dark:text-emerald-400 text-start">
                  {battery.autonomyDays} days
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2.5">
                <p className="text-[10px] text-slate-500 dark:text-slate-400">
                  {lang === 'ar' ? 'خطأ تجاهل v(T) مقابل 343 m/s' : 'Uncomp. Drift vs 343 m/s'}
                </p>
                <p dir="ltr" className="text-base font-mono font-bold text-amber-700 dark:text-amber-400 text-start">
                  ±{telemetry.speedErrorPctVs20C}% ({driftCm} cm)
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              <BidiText
                lang={lang}
                text={
                  lang === 'ar'
                    ? 'يستيقظ ESP32 لمدة 6 ثوانٍ فقط كل 5 دقائق لقياس 5 عينات وسيطة وحساب معدل الارتفاع من ذاكرة RTC_DATA_ATTR، ثم يعود للنوم العميق (10 µA).'
                    : 'ESP32 wakes for 6 seconds every 5 minutes to take 5 median ultrasonic samples, compute cm/min rise from RTC_DATA_ATTR, and return to 10 µA Deep Sleep.'
                }
              />
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setPowerMode('DEEP_SLEEP')}
              className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-semibold transition-colors ${
                powerMode === 'DEEP_SLEEP'
                  ? 'border-sky-600 bg-sky-50 dark:bg-sky-950/40 text-sky-800 dark:text-sky-300'
                  : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-sky-500'
              }`}
            >
              <Moon className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{lang === 'ar' ? 'نوم عميق (10 µA)' : 'Enter Deep Sleep (10 µA)'}</span>
            </button>
            <button
              type="button"
              onClick={triggerWakeCycle}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 dark:bg-teal-500 dark:hover:bg-teal-400 text-white dark:text-slate-950 text-xs font-semibold"
            >
              <Zap className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{lang === 'ar' ? 'إيقاظ وأخذ عينة' : 'Wake & Sample Burst'}</span>
            </button>
            <button
              type="button"
              onClick={playPiezoTestChirp}
              className={`inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg border text-xs font-semibold transition-colors ${
                telemetry.localAlarmActive || sirenTested
                  ? 'border-rose-400 dark:border-rose-700 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300'
                  : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-rose-500'
              }`}
              title={lang === 'ar' ? 'اختبار نغمة صافرة Piezo محلياً' : 'Test local piezo siren tone'}
            >
              <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{lang === 'ar' ? 'صافرة' : 'Piezo'}</span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              aria-label="Reset simulation"
              className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 hover:border-teal-600"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Live Cloud Alert & RTC Telemetry Stream */}
      <div
        dir="ltr"
        className="rounded-xl bg-slate-950 border border-slate-800 p-3.5 space-y-1.5 text-start"
      >
        <div className="flex items-center justify-between text-[11px] font-mono text-teal-400">
          <span className="inline-flex items-center gap-1.5 font-semibold">
            {telemetry.cloudAlertDispatched ? (
              <Radio className="w-3.5 h-3.5 text-rose-400" aria-hidden="true" />
            ) : (
              <Activity className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            CLOUD TELEMETRY & FLOOD ALERT FEED · gulf/wadi/node-07/alert
          </span>
          <span className="text-slate-400">115200 baud · JSON</span>
        </div>
        <div className="space-y-1 font-mono text-[11px] text-emerald-300/90 max-h-24 overflow-y-auto">
          {cloudLog.map((line, i) => (
            <div key={`${i}-${line.length}`} className="break-all leading-snug">
              <span className="text-slate-500">TX&gt; </span>
              {line}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
