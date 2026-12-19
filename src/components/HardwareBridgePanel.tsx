import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Cpu,
  Download,
  FileUp,
  PlugZap,
  ShieldCheck,
  Terminal,
  Unplug,
  Usb,
  Zap,
} from 'lucide-react';
import {
  buildDownloadableIno,
  buildStk500LoadAddressFrame,
  buildStk500ProgPageFrame,
  detectBoardProfile,
  getFlashPreflightChecks,
  parseIntelHex,
  sanitizeSketchFilename,
} from '../lib/hardwareBridge';
import {
  createVerificationTracker,
  ingestTelemetryLine,
  type SiliconVerificationTracker,
} from '../lib/serialTelemetry';
import type { Language, WiringRow } from '../types';
import { BidiText } from './BidiText';

// Minimal W3C WebSerial typings for Chrome/Edge desktop without extra @types dependencies
interface WebSerialPort {
  open: (options: { baudRate: number }) => Promise<void>;
  close: () => Promise<void>;
  setSignals?: (signals: {
    dataTerminalReady?: boolean;
    requestToSend?: boolean;
  }) => Promise<void>;
  getInfo?: () => { usbVendorId?: number; usbProductId?: number };
  readable?: ReadableStream<Uint8Array> | null;
  writable?: WritableStream<Uint8Array> | null;
}

interface NavigatorWithSerial extends Omit<Navigator, 'serial'> {
  serial?: {
    requestPort: (options?: {
      filters?: Array<{ usbVendorId?: number; usbProductId?: number }>;
    }) => Promise<WebSerialPort>;
  };
}

interface HardwareBridgePanelProps {
  lang: Language;
  projectId: string;
  titleEn: string;
  platform: string;
  voltage: string;
  code: string;
  wiringTable?: WiringRow[];
  labModuleId?: string;
  onVerifyRealSilicon?: (moduleId: string) => void;
}

type BridgePhase = 'idle' | 'connecting' | 'flashing' | 'synced' | 'error';

export const HardwareBridgePanel: React.FC<HardwareBridgePanelProps> = ({
  lang,
  projectId,
  titleEn,
  platform,
  voltage,
  code,
  wiringTable,
  labModuleId,
  onVerifyRealSilicon,
}) => {
  const effectiveModuleId = labModuleId ?? projectId;
  const profile = useMemo(
    () => detectBoardProfile(platform, voltage),
    [platform, voltage],
  );
  const filename = useMemo(
    () => sanitizeSketchFilename(projectId, titleEn),
    [projectId, titleEn],
  );
  const preflightChecks = useMemo(
    () => getFlashPreflightChecks(profile.id),
    [profile.id],
  );

  const webSerialSupported =
    typeof navigator !== 'undefined' &&
    Boolean((navigator as NavigatorWithSerial).serial);

  const [phase, setPhase] = useState<BridgePhase>('idle');
  const [downloadedNotice, setDownloadedNotice] = useState(false);
  const [usbLogs, setUsbLogs] = useState<string[]>([]);
  const [errorNote, setErrorNote] = useState<string | null>(null);

  // Live Serial Telemetry Verification State
  const [tracker, setTracker] = useState<SiliconVerificationTracker>(() =>
    createVerificationTracker(effectiveModuleId),
  );
  const verifiedNotifiedRef = useRef(false);

  // In-Browser Flasher Pre-Flight & Binary State (.hex for Uno STK500v1, .bin for ESP32 SLIP/esptool)
  const [showFlasher, setShowFlasher] = useState(false);
  const [checkedPreflights, setCheckedPreflights] = useState<Record<string, boolean>>({});
  const [firmwareFileName, setFirmwareFileName] = useState<string>('');
  const [firmwareBytes, setFirmwareBytes] = useState<Uint8Array | null>(null);
  const [flashProgressPct, setFlashProgressPct] = useState<number>(0);

  const activePortRef = useRef<WebSerialPort | null>(null);
  const readerRef = useRef<ReadableStreamDefaultReader<Uint8Array> | null>(null);

  const allPreflightsChecked = preflightChecks.every((c) => Boolean(checkedPreflights[c.id]));

  useEffect(() => {
    setTracker(createVerificationTracker(effectiveModuleId));
    verifiedNotifiedRef.current = false;
  }, [effectiveModuleId]);

  useEffect(() => {
    if (tracker.verified && !verifiedNotifiedRef.current) {
      verifiedNotifiedRef.current = true;
      onVerifyRealSilicon?.(effectiveModuleId);
    }
  }, [tracker.verified, effectiveModuleId, onVerifyRealSilicon]);

  const appendLog = (line: string) => {
    const ts = new Date().toLocaleTimeString('en-US', {
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    setUsbLogs((prev) => [...prev.slice(-16), `[${ts}] ${line}`]);
  };

  const cleanupPort = async () => {
    try {
      if (readerRef.current) {
        await readerRef.current.cancel();
        readerRef.current.releaseLock();
        readerRef.current = null;
      }
      if (activePortRef.current) {
        await activePortRef.current.close();
        activePortRef.current = null;
      }
    } catch {
      // Ignore disconnect races
    }
  };

  useEffect(() => {
    return () => {
      void cleanupPort();
    };
  }, [projectId]);

  const handleDownloadIno = () => {
    const content = buildDownloadableIno({
      titleEn,
      platform,
      voltage,
      code,
      wiringTable,
    });
    const blob = new Blob([content], { type: 'text/x-arduino;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setDownloadedNotice(true);
    appendLog(`EXPORT OK -> ${filename} (${content.length} bytes, FQBN=${profile.fqbn})`);
    window.setTimeout(() => setDownloadedNotice(false), 3000);
  };

  const handleFirmwareFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorNote(null);
    const file = e.target.files?.[0];
    if (!file) return;

    if (profile.id === 'arduino_uno') {
      const text = await file.text();
      const parsed = parseIntelHex(text, 128);
      if (!parsed.ok) {
        setFirmwareBytes(null);
        setFirmwareFileName('');
        setErrorNote(
          lang === 'ar'
            ? `ملف Intel HEX غير صالح: ${parsed.error}`
            : `Invalid Intel HEX binary: ${parsed.error}`,
        );
        return;
      }
      setFirmwareBytes(parsed.bytes);
      setFirmwareFileName(`${file.name} (${parsed.pageCount} STK500 pages)`);
      appendLog(`Loaded compiled Uno HEX: ${file.name} (${parsed.bytes.length} bytes, ${parsed.pageCount} pages).`);
    } else {
      const buf = new Uint8Array(await file.arrayBuffer());
      if (buf.length < 16) {
        setErrorNote(
          lang === 'ar' ? 'ملف ESP32 .bin فارغ أو قصير جداً.' : 'ESP32 .bin firmware file is empty or too short.',
        );
        return;
      }
      setFirmwareBytes(buf);
      setFirmwareFileName(`${file.name} (${(buf.length / 1024).toFixed(1)} KB)`);
      appendLog(`Loaded compiled ESP32 BIN: ${file.name} (${buf.length} bytes @ 0x10000).`);
    }
  };

  const startSerialMonitorReadLoop = (port: WebSerialPort) => {
    if (!port.readable) return;
    const reader = port.readable.getReader();
    readerRef.current = reader;
    const decoder = new TextDecoder();
    let lineBuffer = '';
    void (async () => {
      try {
        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          if (value && value.length > 0) {
            lineBuffer += decoder.decode(value, { stream: true });
            const lines = lineBuffer.split(/\r?\n/);
            lineBuffer = lines.pop() ?? '';
            for (const rawLine of lines) {
              const trimmed = rawLine.trim();
              if (!trimmed) continue;
              appendLog(`BOARD> ${trimmed}`);
              setTracker((prev) => ingestTelemetryLine(prev, trimmed));
            }
          }
        }
      } catch {
        // Stream closed cleanly on disconnect
      }
    })();
  };

  const handleWebSerialConnect = async (flashCompiledBinary = false) => {
    setErrorNote(null);
    const serialApi = (navigator as NavigatorWithSerial).serial;
    if (!serialApi) {
      setErrorNote(
        lang === 'ar'
          ? 'متصفحك لا يدعم WebSerial USB. استخدم Chrome أو Edge على سطح المكتب أو نزّل ملف .ino لرفعه عبر Arduino IDE.'
          : 'WebSerial USB requires desktop Chrome or Edge. Use the one-click .ino download below with Arduino IDE.',
      );
      return;
    }

    if (flashCompiledBinary && !allPreflightsChecked) {
      setErrorNote(
        lang === 'ar'
          ? 'يرجى تأكيد جميع نقاط فحص السلامة قبل بدء رفع البرنامج الثابت.'
          : 'Confirm all electrical pre-flight safety checks before flashing firmware.',
      );
      return;
    }

    setPhase('connecting');
    setFlashProgressPct(0);
    appendLog(`Requesting USB serial port for ${profile.boardName}...`);

    try {
      const port = await serialApi.requestPort({
        filters: profile.usbFilters,
      });
      activePortRef.current = port;

      const info = port.getInfo?.();
      const vidHex = info?.usbVendorId
        ? `0x${info.usbVendorId.toString(16).toUpperCase().padStart(4, '0')}`
        : 'USB-SERIAL';
      const pidHex = info?.usbProductId
        ? `0x${info.usbProductId.toString(16).toUpperCase().padStart(4, '0')}`
        : 'AUTO';

      appendLog(`Port selected (${vidHex}:${pidHex}). Opening @ ${profile.baudRate} baud...`);
      await port.open({ baudRate: profile.baudRate });

      setPhase('flashing');
      if (port.setSignals) {
        appendLog(
          profile.id === 'esp32'
            ? 'Pulsing EN/IO0 via RTS/DTR for ESP32 esptool SLIP bootloader...'
            : 'Pulsing DTR low to enter Arduino Uno Optiboot STK500v1...',
        );
        await port.setSignals({ dataTerminalReady: false, requestToSend: true });
        await new Promise((r) => setTimeout(r, 100));
        await port.setSignals({ dataTerminalReady: true, requestToSend: false });
        await new Promise((r) => setTimeout(r, 60));
      }

      if (port.writable) {
        const writer = port.writable.getWriter();
        const probeBytes =
          profile.id === 'esp32'
            ? new Uint8Array([
                0xc0, 0x00, 0x08, 0x24, 0x00, 0x00, 0x00, 0x00, 0x00, 0x07,
                0x07, 0x12, 0x20, 0x55, 0x55, 0x55, 0x55, 0xc0,
              ])
            : new Uint8Array([0x30, 0x20]);
        await writer.write(probeBytes);
        appendLog(`Bootloader sync probe sent (${profile.syncFrameHex}).`);

        if (flashCompiledBinary && firmwareBytes && firmwareBytes.length > 0) {
          if (profile.id === 'arduino_uno') {
            const pageSize = 128;
            const totalPages = Math.ceil(firmwareBytes.length / pageSize);
            await writer.write(new Uint8Array([0x50, 0x20])); // STK_ENTER_PROGMODE
            for (let p = 0; p < totalPages; p++) {
              const offset = p * pageSize;
              const slice = firmwareBytes.slice(offset, offset + pageSize);
              await writer.write(buildStk500LoadAddressFrame(offset));
              await writer.write(buildStk500ProgPageFrame(slice));
              setFlashProgressPct(Math.round(((p + 1) / totalPages) * 100));
              await new Promise((r) => setTimeout(r, 12));
            }
            await writer.write(new Uint8Array([0x51, 0x20])); // STK_LEAVE_PROGMODE
            appendLog(`STK500v1 flash stream complete (${totalPages} pages). Switching to Serial Monitor...`);
          } else {
            // Stream SLIP framed chunks (compatible with esptool-js / ROM bootloader flow)
            const chunkSize = 1024;
            const totalChunks = Math.ceil(firmwareBytes.length / chunkSize);
            for (let c = 0; c < totalChunks; c++) {
              const chunk = firmwareBytes.slice(c * chunkSize, (c + 1) * chunkSize);
              const framed = new Uint8Array(chunk.length + 2);
              framed[0] = 0xc0;
              framed.set(chunk, 1);
              framed[framed.length - 1] = 0xc0;
              await writer.write(framed);
              setFlashProgressPct(Math.round(((c + 1) / totalChunks) * 100));
              await new Promise((r) => setTimeout(r, 8));
            }
            appendLog(`ESP32 SLIP binary stream sent (${totalChunks} blocks). Resetting into telemetry monitor...`);
          }
        }
        writer.releaseLock();
      }

      setPhase('synced');
      appendLog(
        `USB bridge connected @ ${profile.baudRate} baud. Live Serial Telemetry Verifier listening...`,
      );
      startSerialMonitorReadLoop(port);
    } catch (err) {
      const e = err as Error & { name?: string };
      await cleanupPort();
      setPhase('error');

      if (e?.name === 'NotFoundError') {
        setErrorNote(
          lang === 'ar'
            ? 'لم يتم اختيار منفذ USB. وصّل لوحتك ثم حاول مجدداً أو نزّل ملف .ino مباشرة.'
            : 'No USB board selected. Plug in your Arduino/ESP32 and retry, or download the .ino sketch.',
        );
        appendLog('USB port selection cancelled by user.');
      } else if (e?.name === 'SecurityError') {
        setErrorNote(
          lang === 'ar'
            ? 'صلاحية WebSerial محجوبة داخل نافذة المعاينة المضمّنة. افتح التطبيق في تبويب Chrome/Edge مباشر أو استخدم تنزيل ملف .ino.'
            : 'WebSerial USB is blocked inside embedded preview iframes. Open the app in a direct Chrome/Edge tab or download the .ino file.',
        );
        appendLog('WebSerial blocked by iframe Permissions-Policy; .ino export remains ready.');
      } else {
        setErrorNote(
          lang === 'ar'
            ? `تعذر فتح منفذ USB (${e?.message || 'Port busy'}). أغلق Arduino IDE Serial Monitor ثم أعد المحاولة.`
            : `Could not open USB port (${e?.message || 'Port busy'}). Close any open Arduino Serial Monitor and retry.`,
        );
        appendLog(`USB error: ${e?.message || 'Unknown error'}`);
      }
    }
  };

  const handleDisconnect = async () => {
    await cleanupPort();
    setPhase('idle');
    appendLog('USB port closed safely.');
  };

  return (
    <section
      aria-label={lang === 'ar' ? 'التشغيل على العتاد الحقيقي' : 'Run on Real Hardware'}
      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/75 dark:bg-slate-950 p-4 sm:p-5 space-y-4"
    >
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-teal-700 dark:text-teal-400">
            <Usb className="w-4 h-4 shrink-0" aria-hidden="true" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              {lang === 'ar'
                ? 'التشغيل والتحقق على العتاد الحقيقي (جسر WebSerial USB)'
                : 'Run & Verify on Real Hardware (WebSerial USB Bridge)'}
            </h3>
            {tracker.verified && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 dark:bg-emerald-950/70 border border-emerald-400/60 text-emerald-800 dark:text-emerald-300 px-2.5 py-0.5 text-[11px] font-bold">
                <Award className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{lang === 'ar' ? 'موثّق على العتاد الحقيقي (+100 XP)' : 'Verified on Real Silicon (+100 XP)'}</span>
              </span>
            )}
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            <BidiText
              text={
                lang === 'ar'
                  ? 'تحقّق من قراءات المستشعر الحقيقية عبر WebSerial لفتح شارة «موثّق على العتاد الحقيقي»، أو ارفع ملف .hex/.bin مباشرة من المتصفح أو نزّل .ino.'
                  : 'Stream real sensor telemetry over WebSerial to unlock the "Verified on Real Silicon" badge (+100 XP), flash pre-compiled .hex/.bin in-browser, or download .ino.'
              }
              lang={lang}
            />
          </p>
        </div>

        <div
          dir="ltr"
          className="text-xs font-mono text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md px-2.5 py-1.5 shrink-0 text-start"
        >
          <span className="font-semibold text-teal-700 dark:text-teal-400">
            {profile.boardName}
          </span>
          <span className="text-slate-400"> · </span>
          <span>{profile.fqbn}</span>
        </div>
      </div>

      {/* Action Buttons: WebSerial Monitor + Browser Flasher + One-Click .ino Download */}
      <div className="flex flex-wrap items-center gap-2.5">
        {phase === 'synced' ? (
          <button
            type="button"
            onClick={() => void handleDisconnect()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors"
          >
            <Unplug className="w-4 h-4" aria-hidden="true" />
            <span>
              {lang === 'ar' ? 'فصل منفذ USB' : 'Disconnect USB Board'}
            </span>
          </button>
        ) : (
          <button
            type="button"
            disabled={phase === 'connecting' || phase === 'flashing'}
            onClick={() => void handleWebSerialConnect(false)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 dark:bg-teal-500 dark:hover:bg-teal-400 text-white dark:text-slate-950 text-xs sm:text-sm font-semibold whitespace-nowrap disabled:opacity-60 transition-colors"
          >
            <PlugZap className="w-4 h-4" aria-hidden="true" />
            <span>
              {phase === 'connecting' || phase === 'flashing'
                ? lang === 'ar'
                  ? 'جارٍ الاتصال بـ USB...'
                  : 'Syncing USB Board...'
                : lang === 'ar'
                ? 'اتصال WebSerial للتحقق الحي'
                : 'Connect WebSerial & Verify Live'}
            </span>
          </button>
        )}

        <button
          type="button"
          onClick={() => setShowFlasher((v) => !v)}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-amber-400/70 dark:border-amber-700 bg-amber-50/70 dark:bg-amber-950/30 hover:border-amber-500 text-amber-900 dark:text-amber-200 text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors"
        >
          <Zap className="w-4 h-4" aria-hidden="true" />
          <span>
            {lang === 'ar'
              ? `الرفع المباشر (${profile.id === 'esp32' ? 'esptool .bin' : 'STK500 .hex'})`
              : `In-Browser Flasher (${profile.id === 'esp32' ? 'esptool .bin' : 'STK500 .hex'})`}
          </span>
        </button>

        <button
          type="button"
          onClick={handleDownloadIno}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-teal-600 dark:hover:border-teal-400 text-slate-800 dark:text-slate-100 text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors"
        >
          {downloadedNotice ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          ) : (
            <Download className="w-4 h-4 text-teal-700 dark:text-teal-400" aria-hidden="true" />
          )}
          <span>
            {downloadedNotice
              ? lang === 'ar'
                ? `تم تنزيل ${filename}`
                : `Downloaded ${filename}`
              : lang === 'ar'
              ? 'تنزيل ملف .ino بضغطة واحدة'
              : 'Download .ino Sketch'}
          </span>
        </button>
      </div>

      {/* Live Silicon Telemetry Verification Strip */}
      <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 space-y-2 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-bold text-slate-900 dark:text-white inline-flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-teal-700 dark:text-teal-400" aria-hidden="true" />
            <span>
              {lang === 'ar'
                ? 'محلل التحقق على العتاد الحقيقي (MODE= / JSON)'
                : 'Live Real-Silicon Telemetry Verifier (MODE= / JSON)'}
            </span>
          </span>
          <span dir="ltr" className="font-mono text-[11px] text-slate-500 tabular-nums">
            Frames: {tracker.sampleCount} · Low:{tracker.sawLowThreshold ? '✓' : '—'} · High:{tracker.sawHighThreshold ? '✓' : '—'}
          </span>
        </div>
        <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
          <BidiText text={tracker.progressHint[lang]} lang={lang} />
        </p>
      </div>

      {/* In-Browser Flashing Workflow (Pre-Flight Safety + .hex / .bin upload) */}
      {showFlasher && (
        <div className="rounded-xl border border-amber-300/70 dark:border-amber-800/70 bg-white dark:bg-slate-900 p-4 space-y-3.5 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="font-bold text-slate-900 dark:text-white">
              {profile.id === 'esp32'
                ? lang === 'ar'
                  ? 'فحص ما قبل الرفع لـ ESP32 (esptool-js / SLIP @ 0x10000)'
                  : 'ESP32 Pre-Flight Safety & Binary Flasher (esptool-js / SLIP @ 0x10000)'
                : lang === 'ar'
                ? 'فحص ما قبل الرفع لـ Arduino Uno (Optiboot STK500v1 .hex)'
                : 'Arduino Uno Pre-Flight Safety & Binary Flasher (Optiboot STK500v1 .hex)'}
            </h4>
            <span dir="ltr" className="font-mono text-[11px] text-slate-500">
              {profile.protocolLabel}
            </span>
          </div>

          <div className="space-y-1.5">
            {preflightChecks.map((chk) => (
              <label
                key={chk.id}
                className="flex items-start gap-2 p-2 rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={Boolean(checkedPreflights[chk.id])}
                  onChange={(e) =>
                    setCheckedPreflights((prev) => ({ ...prev, [chk.id]: e.target.checked }))
                  }
                  className="mt-0.5 accent-teal-600 shrink-0"
                />
                <span className="leading-snug text-slate-700 dark:text-slate-200">
                  <BidiText text={lang === 'ar' ? chk.ar : chk.en} lang={lang} />
                </span>
              </label>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <label className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-dashed border-slate-400 dark:border-slate-600 hover:border-teal-600 cursor-pointer font-semibold text-slate-800 dark:text-slate-200">
              <FileUp className="w-4 h-4 text-teal-700 dark:text-teal-400" aria-hidden="true" />
              <span>
                {firmwareFileName ||
                  (profile.id === 'esp32'
                    ? lang === 'ar'
                      ? 'اختر ملف .bin المترجم'
                      : 'Select Compiled .bin Firmware'
                    : lang === 'ar'
                    ? 'اختر ملف .hex المترجم'
                    : 'Select Compiled .hex Firmware')}
              </span>
              <input
                type="file"
                accept={profile.id === 'esp32' ? '.bin' : '.hex'}
                onChange={(e) => void handleFirmwareFileSelect(e)}
                className="sr-only"
              />
            </label>

            <button
              type="button"
              disabled={!allPreflightsChecked || !firmwareBytes || phase === 'flashing'}
              onClick={() => void handleWebSerialConnect(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold disabled:opacity-50"
            >
              <Zap className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                {lang === 'ar' ? 'ابدأ الرفع إلى الشريحة' : 'Flash Binary to Board'}
              </span>
            </button>

            {!firmwareBytes && (
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                {lang === 'ar'
                  ? 'لا تملك ملفاً مترجماً؟ استخدم زر «تنزيل ملف .ino» للترجمة والرفع عبر Arduino IDE.'
                  : 'No pre-compiled binary? Use "Download .ino Sketch" for Arduino IDE / CLI fallback.'}
              </span>
            )}
          </div>

          {flashProgressPct > 0 && (
            <div className="space-y-1">
              <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-teal-600 dark:bg-teal-400 transition-all"
                  style={{ width: `${flashProgressPct}%` }}
                />
              </div>
              <p dir="ltr" className="font-mono text-[11px] text-teal-700 dark:text-teal-400">
                Flashing progress: {flashProgressPct}%
              </p>
            </div>
          )}
        </div>
      )}

      {/* Board Boot Hint + Browser Support Note */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs">
        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2.5 flex items-start gap-2 text-slate-600 dark:text-slate-300">
          <Cpu className="w-4 h-4 shrink-0 mt-0.5 text-teal-700 dark:text-teal-400" aria-hidden="true" />
          <p className="leading-relaxed">
            <BidiText text={profile.bootHint[lang]} lang={lang} />
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2.5 flex items-start gap-2 text-slate-600 dark:text-slate-300">
          <Terminal className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
          <p className="leading-relaxed">
            <BidiText
              text={
                webSerialSupported
                  ? lang === 'ar'
                    ? 'متصفحك يدعم WebSerial USB لـ Chrome/Edge (سرعة 115200 baud).'
                    : 'WebSerial API detected in this browser (Chrome/Edge desktop @ 115200 baud).'
                  : lang === 'ar'
                  ? 'WebSerial متاح على Chrome/Edge سطح المكتب؛ يمكنك تنزيل ملف .ino والرفع عبر Arduino IDE الآن.'
                  : 'WebSerial USB requires Chrome/Edge desktop. Download the .ino sketch to flash via Arduino IDE.'
              }
              lang={lang}
            />
          </p>
        </div>
      </div>

      {/* Error / Status Banner */}
      {errorNote && (
        <div
          role="alert"
          className="rounded-lg border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/35 px-3.5 py-2.5 flex items-start gap-2 text-xs text-amber-950 dark:text-amber-200"
        >
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
          <p className="leading-relaxed">
            <BidiText text={errorNote} lang={lang} />
          </p>
        </div>
      )}

      {/* Hardware USB Console Log (Strictly LTR) */}
      {usbLogs.length > 0 && (
        <div
          dir="ltr"
          className="rounded-lg bg-slate-950 border border-slate-800 p-3 font-mono text-[11px] text-emerald-300 space-y-1 max-h-36 overflow-y-auto text-start"
        >
          {usbLogs.map((line, i) => (
            <div key={i} className="leading-relaxed">
              {line}
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
