import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Cpu,
  Gauge,
  ShieldAlert,
} from 'lucide-react';
import {
  ROVER_HOTSPOTS,
  ROVER_INVESTIGATE_SKETCH,
  ROVER_MODIFY_SOLUTION_CODE,
  ROVER_MODIFY_STARTER_CODE,
  ROVER_PREDICT_QUESTIONS,
  ROVER_RUBRIC,
  validateRoverModifyCode,
} from '../data/track23PrimmData';
import {
  EMERGENCY_BRAKE_DISTANCE_CM,
  simulateRoboticsHBridge,
  TRACK2_ROVER_SKETCH,
} from '../lib/roboticsHBridgeSim';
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

interface RoboticsHBridgeWorkbenchProps {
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

export const RoboticsHBridgeWorkbench: React.FC<RoboticsHBridgeWorkbenchProps> = ({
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
  const [batteryVoltageV, setBatteryVoltageV] = useState(7.4);
  const [pwmDuty, setPwmDuty] = useState(185);
  const [obstacleFrontCm, setObstacleFrontCm] = useState(62);
  const [leftClearanceCm, setLeftClearanceCm] = useState(95);
  const [rightClearanceCm, setRightClearanceCm] = useState(40);
  const [ambientTempC, setAmbientTempC] = useState(38);
  const [commonGndConnected, setCommonGndConnected] = useState(true);
  const [motorPoweredFromUno5v, setMotorPoweredFromUno5v] = useState(false);
  const reportedFaultRef = useRef<string>('');

  const result = useMemo(
    () =>
      simulateRoboticsHBridge({
        batteryVoltageV,
        pwmDuty,
        obstacleFrontCm,
        leftClearanceCm,
        rightClearanceCm,
        ambientTempC,
        commonGndConnected,
        motorPoweredFromUno5v,
      }),
    [
      batteryVoltageV,
      pwmDuty,
      obstacleFrontCm,
      leftClearanceCm,
      rightClearanceCm,
      ambientTempC,
      commonGndConnected,
      motorPoweredFromUno5v,
    ],
  );

  const reportFaultIfNew = (faultKey: string, ruleTag: EncyclopediaRuleTag, msg: BilingualText) => {
    if (reportedFaultRef.current !== faultKey) {
      reportedFaultRef.current = faultKey;
      onSafetyAlert?.(ruleTag, 'rover', msg);
    }
  };

  const handleToggleBrownout = (next: boolean) => {
    setMotorPoweredFromUno5v(next);
    if (next) {
      reportFaultIfNew('uno-5v-brownout', 'ISOLATED_POWER', {
        en: 'Attempted powering L298N motors from Arduino Uno 5V pin (brownout reset).',
        ar: 'محاولة تغذية محركات L298N من منفذ 5V في Arduino Uno (هبوط جهد).',
      });
    }
  };

  const handleToggleGnd = (connected: boolean) => {
    setCommonGndConnected(connected);
    if (!connected) {
      reportFaultIfNew('missing-common-gnd', 'ISOLATED_POWER', {
        en: 'Disconnected Common GND between Arduino Uno and L298N H-Bridge.',
        ar: 'فصل سلك GND المشترك بين Arduino Uno ومشغّل L298N.',
      });
    }
  };

  // Compute servo radar pointer angle in SVG
  const servoRad = ((result.servoAngleDeg - 90) * Math.PI) / 180;
  const radarTipX = 565 + Math.sin(servoRad) * 48;
  const radarTipY = 74 - Math.cos(servoRad) * 48;

  const runWorkbench = (
    <div className="space-y-5">
      {/* Optional Pre-Run Interactive Breadboard Wiring Check */}
      <WiringChallengePanel
        lang={lang}
        moduleId="rover"
        alreadyPassed={wiringPassed}
        onPassed={onWiringPassed}
        onSafetyAlert={onSafetyAlert}
      />

      {/* Split-Pane Interactive Simulator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Controls */}
        <aside className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
            <Gauge className="w-4 h-4 text-teal-700 dark:text-teal-400" aria-hidden="true" />
            <span>{lang === 'ar' ? 'ضوابط الطاقة والمستشعرات والأعطال' : 'Power Rail, Ultrasonic & Fault Controls'}</span>
          </div>

          <div className="space-y-3 text-xs">
            <label className="block space-y-1">
              <div className="flex justify-between font-semibold">
                <span>{lang === 'ar' ? 'جهد بطارية المحركات (2S LiPo)' : 'Isolated Motor Battery (2S LiPo)'}</span>
                <span dir="ltr" className="font-mono text-teal-700 dark:text-teal-400">
                  {batteryVoltageV.toFixed(1)}V → {result.motorRailAfterDropV.toFixed(2)}V
                </span>
              </div>
              <input
                type="range"
                min={5.0}
                max={9.0}
                step={0.2}
                value={batteryVoltageV}
                onChange={(e) => setBatteryVoltageV(Number(e.target.value))}
                className="w-full accent-teal-600"
              />
            </label>

            <label className="block space-y-1">
              <div className="flex justify-between font-semibold">
                <span>{lang === 'ar' ? 'سرعة المحرك (PWM ~D5 / ~D9)' : 'Motor PWM Speed (~D5 / ~D9)'}</span>
                <span dir="ltr" className="font-mono text-amber-600 dark:text-amber-400">
                  {pwmDuty}/255 ({Math.round((pwmDuty / 255) * 100)}%)
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={255}
                step={5}
                value={pwmDuty}
                onChange={(e) => setPwmDuty(Number(e.target.value))}
                className="w-full accent-amber-500"
              />
            </label>

            <label className="block space-y-1">
              <div className="flex justify-between font-semibold">
                <span>{lang === 'ar' ? 'مسافة العائق الأمامي (HC-SR04)' : 'Front Obstacle Distance (HC-SR04)'}</span>
                <span dir="ltr" className={`font-mono ${obstacleFrontCm < EMERGENCY_BRAKE_DISTANCE_CM ? 'text-rose-600 font-bold' : 'text-teal-700 dark:text-teal-400'}`}>
                  {obstacleFrontCm} cm (brake &lt; 25 cm)
                </span>
              </div>
              <input
                type="range"
                min={8}
                max={120}
                step={1}
                value={obstacleFrontCm}
                onChange={(e) => setObstacleFrontCm(Number(e.target.value))}
                className="w-full accent-teal-600"
              />
            </label>

            <div className="grid grid-cols-2 gap-3">
              <label className="block space-y-1">
                <div className="flex justify-between">
                  <span>{lang === 'ar' ? 'خلوص اليسار' : 'Left Clear'}</span>
                  <span dir="ltr" className="font-mono">{leftClearanceCm} cm</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={120}
                  value={leftClearanceCm}
                  onChange={(e) => setLeftClearanceCm(Number(e.target.value))}
                  className="w-full accent-teal-600"
                />
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between">
                  <span>{lang === 'ar' ? 'خلوص اليمين' : 'Right Clear'}</span>
                  <span dir="ltr" className="font-mono">{rightClearanceCm} cm</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={120}
                  value={rightClearanceCm}
                  onChange={(e) => setRightClearanceCm(Number(e.target.value))}
                  className="w-full accent-teal-600"
                />
              </label>
            </div>

            <label className="block space-y-1">
              <div className="flex justify-between">
                <span>{lang === 'ar' ? 'حرارة الجو الخليجي (تؤثر على v(T))' : 'Gulf Ambient Temp (shifts v(T))'}</span>
                <span dir="ltr" className="font-mono">{ambientTempC}°C ({result.speedOfSoundMs} m/s)</span>
              </div>
              <input
                type="range"
                min={20}
                max={50}
                value={ambientTempC}
                onChange={(e) => setAmbientTempC(Number(e.target.value))}
                className="w-full accent-amber-500"
              />
            </label>
          </div>

          {/* Fault Injection Toggles */}
          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
            <p className="text-xs font-bold text-slate-800 dark:text-slate-200 inline-flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-600" aria-hidden="true" />
              <span>{lang === 'ar' ? 'محاكاة أعطال السلامة الكهربائية' : 'Electrical Safety Fault Injection'}</span>
            </p>
            <label className="flex items-center justify-between gap-2 p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 text-xs cursor-pointer">
              <span>
                <BidiText
                  lang={lang}
                  text={
                    lang === 'ar'
                      ? 'ربط الأرضي المشترك (Common GND) بين Uno و L298N'
                      : 'Common GND connected (Arduino Uno ↔ L298N)'
                  }
                />
              </span>
              <input
                type="checkbox"
                checked={commonGndConnected}
                onChange={(e) => handleToggleGnd(e.target.checked)}
                className="accent-teal-600"
              />
            </label>
            <label className="flex items-center justify-between gap-2 p-2.5 rounded-lg border border-rose-200 dark:border-rose-900/70 bg-rose-50/40 dark:bg-rose-950/20 text-xs cursor-pointer">
              <span>
                <BidiText
                  lang={lang}
                  text={
                    lang === 'ar'
                      ? 'حقن عطل: تغذية المحركات من منفذ 5V في Uno (Brownout)'
                      : 'Inject Fault: Power motors from Uno 5V pin (Brownout)'
                  }
                />
              </span>
              <input
                type="checkbox"
                checked={motorPoweredFromUno5v}
                onChange={(e) => handleToggleBrownout(e.target.checked)}
                className="accent-rose-600"
              />
            </label>
          </div>

          {result.safetyViolation && (
            <div
              role="alert"
              className="rounded-lg border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 p-3 flex items-start gap-2 text-xs text-rose-900 dark:text-rose-200"
            >
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" aria-hidden="true" />
              <div>
                <span dir="ltr" className="font-mono font-bold me-1">
                  [{result.safetyViolation.ruleTag}]
                </span>
                <BidiText text={t(result.safetyViolation.message, lang)} lang={lang} />
              </div>
            </div>
          )}
        </aside>

        {/* Live LTR SVG Workbench + Telemetry */}
        <section
          dir="ltr"
          className="lg:col-span-7 rounded-xl border border-slate-300 dark:border-slate-800 bg-slate-950 text-slate-100 p-5 space-y-4 workbench-grid"
        >
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pb-3 border-b border-slate-800 font-mono text-xs tabular-nums">
            <div>
              <p className="text-slate-400">DRIVE FSM</p>
              <p className={`text-sm font-bold ${result.safetyViolation ? 'text-rose-400' : 'text-teal-400'}`}>
                {result.driveState}
              </p>
            </div>
            <div>
              <p className="text-slate-400">V_MOT (−2.0V DROP)</p>
              <p className="text-sm font-bold text-amber-300">
                {result.effectiveMotorVoltageV.toFixed(2)}V / {result.motorRailAfterDropV.toFixed(1)}V
              </p>
            </div>
            <div>
              <p className="text-slate-400">MOTOR RPM · PWM</p>
              <p className="text-sm font-bold text-slate-100">
                {result.motorRpmEstimate} RPM ({result.dutyCyclePct}%)
              </p>
            </div>
            <div>
              <p className="text-slate-400">SG90 · ECHO</p>
              <p className="text-sm font-bold text-teal-300">
                {result.servoAngleDeg}° · {result.echoPulseUs} µs
              </p>
            </div>
          </div>

          <svg
            viewBox="0 0 680 250"
            className="w-full h-60 sm:h-64"
            role="img"
            aria-label={`Track 2 Rover Simulator: ${result.driveState}, motor voltage ${result.effectiveMotorVoltageV}V, obstacle ${obstacleFrontCm}cm`}
          >
            {/* Arduino Uno */}
            <rect
              x="20"
              y="32"
              width="155"
              height="182"
              rx="10"
              fill="#0f172a"
              stroke={result.unoResetting ? '#f43f5e' : '#14b8a6'}
              strokeWidth="2.2"
            />
            <text x="97" y="58" textAnchor="middle" fill="#2dd4bf" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono">
              ARDUINO UNO R3
            </text>
            <text x="97" y="75" textAnchor="middle" fill={result.unoResetting ? '#fb7185' : '#94a3b8'} fontSize="9" fontFamily="IBM Plex Mono">
              {result.unoResetting ? 'BROWNOUT RESET!' : '5V TTL · ~D5 ~D9'}
            </text>
            <text x="165" y="108" textAnchor="end" fill="#fbbf24" fontSize="9.5" fontFamily="IBM Plex Mono">~D5/D9 PWM</text>
            <text x="165" y="140" textAnchor="end" fill="#2dd4bf" fontSize="9.5" fontFamily="IBM Plex Mono">D4/D6/D10/D11</text>
            <text x="165" y="192" textAnchor="end" fill="#94a3b8" fontSize="9.5" fontFamily="IBM Plex Mono">GND</text>

            {/* L298N H-Bridge */}
            <rect x="245" y="42" width="160" height="162" rx="10" fill="#1e293b" stroke="#f59e0b" strokeWidth="2" />
            <text x="325" y="66" textAnchor="middle" fill="#fcd34d" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono">
              L298N H-BRIDGE
            </text>
            <text x="325" y="83" textAnchor="middle" fill="#94a3b8" fontSize="9" fontFamily="IBM Plex Mono">
              Darlington Drop: −2.0V
            </text>
            <text x="325" y="114" textAnchor="middle" fill="#e2e8f0" fontSize="10" fontFamily="IBM Plex Mono">
              V_in: {motorPoweredFromUno5v ? '5.0V (UNO!)' : `${batteryVoltageV.toFixed(1)}V LiPo`}
            </text>
            <text x="325" y="134" textAnchor="middle" fill="#2dd4bf" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono">
              V_out: {result.motorRailAfterDropV.toFixed(2)}V
            </text>

            {/* Signal traces */}
            <path d="M175 104 H245" stroke="#fbbf24" strokeWidth="2" />
            <path d="M175 136 H245" stroke="#2dd4bf" strokeWidth="2" />

            {/* Common GND wire (dashed red if missing) */}
            <path
              d="M175 188 H245"
              stroke={commonGndConnected ? '#94a3b8' : '#f43f5e'}
              strokeWidth="2.4"
              strokeDasharray={commonGndConnected ? undefined : '5 4'}
            />
            <text x="210" y="182" textAnchor="middle" fill={commonGndConnected ? '#94a3b8' : '#fb7185'} fontSize="8.5" fontFamily="IBM Plex Mono">
              {commonGndConnected ? 'COMMON GND' : 'NO GND!'}
            </text>

            {/* Isolated 7.4V Battery */}
            <rect x="275" y="216" width="100" height="24" rx="4" fill="#0f172a" stroke="#ef4444" strokeWidth="1.6" />
            <text x="325" y="232" textAnchor="middle" fill="#fca5a5" fontSize="9.5" fontFamily="IBM Plex Mono">
              {batteryVoltageV.toFixed(1)}V 2S LiPo
            </text>
            <path d="M325 216 V204" stroke="#ef4444" strokeWidth="2" />

            {/* Left & Right Gearmotors */}
            <circle cx="465" cy="148" r="24" fill="#0f172a" stroke={result.leftPwm > 0 ? '#2dd4bf' : '#475569'} strokeWidth="2.2" />
            <text x="465" y="151" textAnchor="middle" fill="#e2e8f0" fontSize="9.5" fontFamily="IBM Plex Mono">M_L</text>
            <circle cx="465" cy="208" r="24" fill="#0f172a" stroke={result.rightPwm > 0 ? '#2dd4bf' : '#475569'} strokeWidth="2.2" />
            <text x="465" y="211" textAnchor="middle" fill="#e2e8f0" fontSize="9.5" fontFamily="IBM Plex Mono">M_R</text>
            <path d="M405 148 H441" stroke="#38bdf8" strokeWidth="2" />
            <path d="M405 190 H425 V208 H441" stroke="#38bdf8" strokeWidth="2" />

            {/* SG90 Servo + HC-SR04 Radar */}
            <rect x="505" y="24" width="150" height="106" rx="8" fill="#020617" stroke="#334155" strokeWidth="1.4" />
            <text x="580" y="40" textAnchor="middle" fill="#94a3b8" fontSize="8.5" fontFamily="IBM Plex Mono">
              SG90 + HC-SR04 RADAR
            </text>
            <circle cx="565" cy="74" r="32" fill="none" stroke="#1e293b" strokeWidth="1.5" />
            <line x1="565" y1="74" x2={radarTipX} y2={radarTipY} stroke="#fbbf24" strokeWidth="2.4" />
            <circle cx="565" cy="74" r="4" fill="#2dd4bf" />
            <text x="580" y="118" textAnchor="middle" fill={obstacleFrontCm < 25 ? '#fb7185' : '#2dd4bf'} fontSize="9.5" fontFamily="IBM Plex Mono">
              {obstacleFrontCm} cm · {result.evadeDirection}
            </text>
          </svg>

          <div className="rounded-lg bg-slate-900 border border-slate-800 px-3.5 py-2.5 font-mono text-xs text-emerald-300 flex items-center gap-2">
            <Cpu className="w-4 h-4 text-teal-400 shrink-0" aria-hidden="true" />
            <span className="truncate">{result.serialTelemetry}</span>
          </div>
        </section>
      </div>
    </div>
  );

  return (
    <TrackPrimmShell
      lang={lang}
      lessonId="L2-01"
      trackCode={{
        en: 'Track 2 · Robotics PRIMM Lab',
        ar: 'المسار 2 · مختبر PRIMM للروبوتات',
      }}
      hardwareLine="Arduino Uno 5V + L298N (~2.0V Drop) + 7.4V 2S LiPo + HC-SR04 + SG90"
      title={{
        en: 'Obstacle-Avoiding Rover & L298N Motor Isolation Lab',
        ar: 'روبوت تفادي العوائق وعزل طاقة جسر L298N',
      }}
      badgeName={{
        en: 'Servo & Sensor Integrator',
        ar: 'مكامل السيرفو والمجسات',
      }}
      sketchFilename="l298n_desert_rover.ino"
      modifyFilename="rover_safe_speed.ino"
      predictQuestions={ROVER_PREDICT_QUESTIONS}
      investigateSketch={ROVER_INVESTIGATE_SKETCH}
      hotspots={ROVER_HOTSPOTS}
      modifyTitle={{
        en: 'C++ Challenge: Desert Rover Brake & Timeout Safety',
        ar: 'تحدي C++: معايرة فرملة الروبوت ومهلة الموجات فوق الصوتية',
      }}
      modifyBody={{
        en: 'Raise BRAKE_LIMIT_CM to 25–40 cm, bound CRUISE_PWM (140–210) with constrain(), add a non-blocking pulseIn() timeout (15000–35000 µs), and print "MODE=" telemetry.',
        ar: 'ارفع BRAKE_LIMIT_CM إلى 25–40 سم، وقيّد CRUISE_PWM (140–210) عبر constrain()، وأضف مهلة pulseIn() (15000–35000 µs)، واطبع وسم "MODE=".',
      }}
      modifyStarterCode={ROVER_MODIFY_STARTER_CODE}
      modifySolutionCode={ROVER_MODIFY_SOLUTION_CODE}
      validateModify={validateRoverModifyCode}
      rubric={ROVER_RUBRIC}
      notebookPlaceholders={{
        title: {
          en: 'e.g., Isolated 7.4V L298N Rover & Ultrasonic Braking Verification',
          ar: 'مثال: التحقق من عزل بطارية 7.4V وفرملة الروبوت بالموجات فوق الصوتية',
        },
        hypothesis: {
          en: 'Predict how L298N ~2.0V drop and Gulf 42°C sound speed affect motor torque and braking margin...',
          ar: 'توقّع كيف يؤثر هبوط ~2.0V في L298N وحرارة الخليج 42°C على عزم المحركات ومسافة الفرملة...',
        },
        observations: {
          en: 'Record V_mot, RPM, echo µs, and FAULT_UNO_BROWNOUT behavior across normal and fault states...',
          ar: 'سجّل V_mot و RPM وزمن الصدى وسلوك FAULT_UNO_BROWNOUT في الوضع الطبيعي وحقن الأعطال...',
        },
        reflection: {
          en: 'How would you upgrade this rover with a MOSFET driver (TB6612FNG) or ROS 2 /cmd_vel watchdog?',
          ar: 'كيف ستطوّر الروبوت بمشغّل MOSFET (TB6612FNG) أو مراقب أمان ROS 2 /cmd_vel؟',
        },
      }}
      calibrationSummary={[
        { label: 'V_battery', value: `${batteryVoltageV.toFixed(1)}V (2S LiPo)` },
        { label: 'V_mot (−2.0V drop)', value: `${result.effectiveMotorVoltageV.toFixed(2)}V / ${result.motorRailAfterDropV.toFixed(1)}V` },
        { label: 'PWM / Drive FSM', value: `${pwmDuty}/255 · ${result.driveState}` },
        { label: 'Obstacle / v(T)', value: `${obstacleFrontCm} cm · ${result.speedOfSoundMs} m/s` },
      ]}
      primmRecord={primmRecord}
      mentorTier3Unlocked={mentorTier3Unlocked}
      onTrackPrimmStage={onTrackPrimmStage}
      onSaveNotebook={onSaveNotebook}
      onGoToPortfolio={onGoToPortfolio}
      onOpenReference={onOpenReference}
      onOpenMentor={(currentCode) =>
        onOpenMentor({
          id: 'track2-l298n-rover',
          title: {
            en: 'Obstacle-Avoiding Rover & L298N Motor Isolation Lab',
            ar: 'روبوت تفادي العوائق وعزل طاقة جسر L298N',
          },
          platform: 'Arduino Uno R3 + L298N',
          voltage: '5V Logic + 7.4V 2S LiPo Isolated',
          wiringSummary:
            'L298N +12V <- 7.4V LiPo; L298N GND <-> Uno GND; ENA/ENB -> ~D5/~D9; HC-SR04 D7/D8; SG90 -> D3 (isolated 5V).',
          defaultCode: currentCode || TRACK2_ROVER_SKETCH,
          quickSymptoms: [
            {
              en: 'Arduino Uno resets whenever both L298N DC motors spin up',
              ar: 'يعيد Arduino Uno التشغيل كلما بدأ محركا L298N بالدوران',
            },
            {
              en: 'Motors buzz faintly and refuse to turn on a 6V battery with L298N',
              ar: 'تصدر المحركات أزيزاً ولا تدور مع بطارية 6V عبر L298N',
            },
          ],
        })
      }
      runWorkbench={runWorkbench}
      footerTools={
        <HardwareBridgePanel
          lang={lang}
          projectId="track2-l298n-rover"
          titleEn="Track 2 Obstacle-Avoiding Rover (L298N)"
          platform="Arduino Uno R3"
          voltage="5V Logic + 7.4V Isolated"
          code={TRACK2_ROVER_SKETCH}
          labModuleId="rover"
          onVerifyRealSilicon={onVerifyHardwareSilicon}
        />
      }
    />
  );
};
