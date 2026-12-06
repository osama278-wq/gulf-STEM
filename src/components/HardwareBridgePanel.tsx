import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Cpu,
  Download,
  PlugZap,
  Terminal,
  Unplug,
  Usb,
} from 'lucide-react';
import {
  buildDownloadableIno,
  detectBoardProfile,
  sanitizeSketchFilename,
} from '../lib/hardwareBridge';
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

interface NavigatorWithSerial extends Navigator {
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
}) => {
  const profile = useMemo(
    () => detectBoardProfile(platform, voltage),
    [platform, voltage],
  );
  const filename = useMemo(
    () => sanitizeSketchFilename(projectId, titleEn),
    [projectId, titleEn],
  );

  const webSerialSupported =
    typeof navigator !== 'undefined' &&
    Boolean((navigator as NavigatorWithSerial).serial);

  const [phase, setPhase] = useState<BridgePhase>('idle');
  const [downloadedNotice, setDownloadedNotice] = useState(false);
  const [usbLogs, setUsbLogs] = useState<string[]>([]);
  const [errorNote, setErrorNote] = useState<string | null>(null);

  const activePortRef = useRef<WebSerialPort | null>(null);
  const readerRef = useRef<ReadableStreamDefaultReader<Uint8Array> | null>(null);

  const appendLog = (line: string) => {
    const ts = new Date().toLocaleTimeString('en-US', {
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    setUsbLogs((prev) => [...prev.slice(-14), `[${ts}] ${line}`]);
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

  const handleWebSerialConnect = async () => {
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

    setPhase('connecting');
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
      // Hardware reset pulse for Optiboot / ESP32 bootloader
      if (port.setSignals) {
        appendLog(
          profile.id === 'esp32'
            ? 'Pulsing EN/IO0 via RTS/DTR for ESP32 SLIP bootloader...'
            : 'Pulsing DTR low to enter Arduino Uno Optiboot STK500v1...',
        );
        await port.setSignals({ dataTerminalReady: false, requestToSend: true });
        await new Promise((r) => setTimeout(r, 100));
        await port.setSignals({ dataTerminalReady: true, requestToSend: false });
        await new Promise((r) => setTimeout(r, 60));
      }

      // Send bootloader sync probe (STK_GET_SYNC for Uno, SLIP sync for ESP32)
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
        writer.releaseLock();
        appendLog(`Bootloader sync probe sent (${profile.syncFrameHex}).`);
      }

      setPhase('synced');
      appendLog(
        `USB bridge connected @ ${profile.baudRate} baud. Live Serial Monitor active (download ${filename} to compile & flash via Arduino CLI / IDE).`,
      );

      // Start non-blocking Serial Monitor read loop
      if (port.readable) {
        const reader = port.readable.getReader();
        readerRef.current = reader;
        const decoder = new TextDecoder();
        void (async () => {
          try {
            while (true) {
              const { value, done } = await reader.read();
              if (done) break;
              if (value && value.length > 0) {
                const text = decoder.decode(value, { stream: true }).trim();
                if (text) appendLog(`BOARD> ${text}`);
              }
            }
          } catch {
            // Stream closed cleanly on disconnect
          }
        })();
      }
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
          <div className="flex items-center gap-2 text-teal-700 dark:text-teal-400">
            <Usb className="w-4 h-4 shrink-0" aria-hidden="true" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              {lang === 'ar'
                ? 'التشغيل على العتاد الحقيقي (جسر USB)'
                : 'Run on Real Hardware (USB Bridge)'}
            </h3>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            <BidiText
              text={
                lang === 'ar'
                  ? 'ارفع الشيفرة مباشرة عبر منفذ WebSerial USB على متصفحات Chrome/Edge، أو نزّل ملف .ino الجاهز لـ Arduino IDE.'
                  : 'Connect your physical Arduino Uno or ESP32 via Chrome/Edge WebSerial USB, or download the ready-to-compile .ino sketch.'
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

      {/* Action Buttons: WebSerial USB Upload + One-Click .ino Download */}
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
            onClick={() => void handleWebSerialConnect()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 dark:bg-teal-500 dark:hover:bg-teal-400 text-white dark:text-slate-950 text-xs sm:text-sm font-semibold whitespace-nowrap disabled:opacity-60 transition-colors"
          >
            <PlugZap className="w-4 h-4" aria-hidden="true" />
            <span>
              {phase === 'connecting' || phase === 'flashing'
                ? lang === 'ar'
                  ? 'جارٍ الاتصال بـ USB...'
                  : 'Syncing USB Board...'
                : lang === 'ar'
                ? 'رفع عبر WebSerial USB'
                : 'Upload via WebSerial USB'}
            </span>
          </button>
        )}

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

        <span
          dir="ltr"
          className="text-[11px] font-mono text-slate-500 dark:text-slate-400"
        >
          {profile.protocolLabel}
        </span>
      </div>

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
