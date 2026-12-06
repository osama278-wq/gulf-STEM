import type { BilingualText, RubricCriterion, WiringRow } from '../types';

/**
 * FLAGSHIP · Award-Winning Smart Auto-Irrigation System
 * 2nd Place — Arab Embedded Systems Competition 2024
 * Full Grade 10–12 PBL module (Arduino C++ firmware + Python pyserial telemetry controller).
 */

export interface FlagshipPhase {
  id: string;
  week: string;
  title: BilingualText;
  outcome: BilingualText;
  evidence: BilingualText;
}

export interface CalibrationStep {
  id: string;
  title: BilingualText;
  formula: string;
  explanation: BilingualText;
}

export const FLAGSHIP_IRRIGATION_META = {
  id: 'sig-flagship-irrigation',
  award: {
    en: '2nd Place — Arab Embedded Systems Competition 2024',
    ar: 'المركز الثاني — المسابقة العربية للأنظمة المدمجة 2024',
  },
  title: {
    en: 'Award-Winning Smart Auto-Irrigation & Falaj Controller',
    ar: 'نظام الري الذكي التلقائي ومتحكم الفلج الحائز على جائزة',
  },
  awardNote: {
    en: 'Modelled on the Python-controlled, Arduino-powered irrigation system whose student team Eng. Osama supervised to 2nd Place at the Arab Embedded Systems Competition 2024.',
    ar: 'مستوحى من نظام الري المتحكَّم به عبر Python والمبني على Arduino، الذي أشرف م. أسامة على فريقه الطلابي حتى نال المركز الثاني في المسابقة العربية للأنظمة المدمجة 2024.',
  },
  tagline: {
    en: 'Arduino/ESP32 + Capacitive Soil Moisture & DHT22 + Relay Pump Control + Python Telemetry — precision drip irrigation that cuts evaporation losses on Gulf farms and falaj-fed gardens.',
    ar: 'Arduino/ESP32 مع مجس رطوبة التربة السعوي و DHT22 والتحكم بالمضخة عبر المرحّل وقياس عن بُعد بلغة Python — ري بالتنقيط دقيق يقلل فاقد التبخر في مزارع الخليج والحدائق المروية بالأفلاج.',
  },
  gradeBand: 'Grades 10–12',
  gradeBandAr: 'الصفوف 10–12',
  durationHours: 16,
  platform: 'Arduino Uno R3 · 5V (ESP32 GPIO34 variant) + Python 3 (pyserial)',
  drivingQuestion: {
    en: 'How can a farm or school garden in Oman irrigate only when the root zone actually needs water — and prove, with data, how many litres were saved?',
    ar: 'كيف يمكن لمزرعة أو حديقة مدرسية في عُمان أن تروي فقط عندما تحتاج منطقة الجذور فعلاً إلى الماء — وأن تُثبت بالبيانات كم لتراً تم توفيره؟',
  },
  gulfChallenge: {
    en: 'Agriculture is the largest consumer of groundwater across the GCC, and many farms and home gardens still irrigate on fixed timers — often at midday when evaporation losses peak and aquifers are already under salinity pressure. A closed-loop controller waters by measured soil moisture, locks out the hottest hours, and logs every litre.',
    ar: 'تُعد الزراعة أكبر مستهلك للمياه الجوفية في دول مجلس التعاون، وما زالت مزارع وحدائق كثيرة تُروى بمؤقتات ثابتة — غالباً وقت الظهيرة حين يبلغ التبخر ذروته وتعاني الطبقات الجوفية من ضغط الملوحة. المتحكم ذو الحلقة المغلقة يروي حسب رطوبة التربة المقاسة، ويمنع الري في ساعات الحر الشديد، ويسجّل كل لتر.',
  },
  learningObjectives: [
    {
      en: 'Explain capacitive sensing physics: how the dielectric constant of water (εr ≈ 80) versus dry soil (εr ≈ 3–5) changes the sensor’s output voltage.',
      ar: 'تفسير فيزياء الاستشعار السعوي: كيف يغيّر ثابت العزل الكهربائي للماء (εr ≈ 80) مقارنة بالتربة الجافة (εr ≈ 3–5) جهد خرج المجس.',
    },
    {
      en: 'Convert a 10-bit ADC reading (0–1023) to volts and to a calibrated moisture percentage using a two-point (DRY/WET) linear model.',
      ar: 'تحويل قراءة ADC بدقة 10-bit (0–1023) إلى فولت ثم إلى نسبة رطوبة معايرة باستخدام نموذج خطي ثنائي النقاط (جاف/رطب).',
    },
    {
      en: 'Write non-blocking millis() firmware with hysteresis, a heat-lockout rule, and an independent safety layer (dry-run + max runtime).',
      ar: 'كتابة برنامج ثابت غير حاجز بدالة millis() يتضمن التخلف (Hysteresis) وقاعدة منع الري وقت الحر وطبقة أمان مستقلة (التشغيل الجاف + أقصى زمن).',
    },
    {
      en: 'Isolate actuator power: drive a pump through a relay with its own supply, flyback protection, and correct active-LOW logic.',
      ar: 'عزل طاقة المشغّلات: تشغيل المضخة عبر مرحّل بمصدر طاقة مستقل مع حماية من الجهد العكسي ومنطق التفعيل المنخفض الصحيح.',
    },
    {
      en: 'Build a Python desktop controller (pyserial) that parses JSON telemetry, sends commands, runs a calibration wizard, and logs CSV evidence of litres saved.',
      ar: 'بناء متحكم سطح مكتب بلغة Python (pyserial) يحلل بيانات JSON، ويرسل الأوامر، ويشغّل معالج المعايرة، ويسجل أدلة CSV على اللترات الموفّرة.',
    },
  ] as BilingualText[],
  highlights: [
    { value: '0–1023 → %', label: { en: 'Two-point calibration', ar: 'معايرة ثنائية النقاط' } },
    { value: '35% ⇄ 55%', label: { en: 'Hysteresis band', ar: 'نطاق التخلف' } },
    { value: '≥ 40 °C', label: { en: 'Evaporation lockout', ar: 'منع الري وقت الحر' } },
    { value: '115200 · JSON', label: { en: 'Python telemetry link', ar: 'رابط القياس عن بعد' } },
  ] as Array<{ value: string; label: BilingualText }>,
};

export const FLAGSHIP_BOM: string[] = [
  'Arduino Uno R3 + USB-B cable (to laptop running Python 3)',
  'Capacitive Soil Moisture Sensor v1.2 (analog, corrosion-resistant)',
  'DHT22 / AM2302 temperature & humidity module (10kΩ pull-up)',
  '1-channel 5V relay module (opto-isolated, JD-VCC jumper)',
  '5V mini submersible DC pump (≈ 1.5–2 L/min) + silicone tubing',
  'Separate 5V 2A adapter (or 4×AA pack) for the pump ONLY',
  '1N4007 diode across the pump (flyback / snubber)',
  'Vertical float switch in the reservoir (dry-run interlock)',
  'Breadboard, jumper wires, 2-pin screw terminal, cable glands',
  'Python 3.10+ with pyserial (pip install pyserial)',
];

export const FLAGSHIP_PINOUT: WiringRow[] = [
  {
    componentPin: 'Soil Sensor VCC / GND',
    boardPin: '5V / GND',
    railOrSignal: 'Uno 5V rail',
    note: {
      en: 'Most v1.2 boards use a 555 timer that is happiest at 5V. Recalibrate if you change supply voltage — DRY/WET values move.',
      ar: 'تعمل معظم لوحات v1.2 بمؤقت 555 يفضّل جهد 5V. أعد المعايرة عند تغيير جهد التغذية لأن قيم الجاف/الرطب تتغير.',
    },
  },
  {
    componentPin: 'Soil Sensor AOUT',
    boardPin: 'A0',
    railOrSignal: 'Analog ≈ 1.2–2.8V',
    note: {
      en: 'Output FALLS as soil gets wetter. Average 8 samples to suppress noise from long cables.',
      ar: 'ينخفض الخرج كلما زادت رطوبة التربة. خذ متوسط 8 قراءات لتقليل الضوضاء في الأسلاك الطويلة.',
    },
  },
  {
    componentPin: 'DHT22 VCC / GND',
    boardPin: '5V / GND',
    railOrSignal: 'Uno 5V rail',
    note: {
      en: 'Mount in shade with airflow; direct Gulf sun on the housing can read 10 °C too high.',
      ar: 'ركّبه في الظل مع تهوية؛ أشعة الشمس المباشرة قد ترفع القراءة 10 °C فوق الحقيقة.',
    },
  },
  {
    componentPin: 'DHT22 DATA',
    boardPin: 'D2',
    railOrSignal: 'Single-wire · 10kΩ pull-up',
    note: {
      en: 'Read no faster than every 2 s; firmware uses 2.5 s. Bare sensors need an external 10kΩ pull-up to 5V.',
      ar: 'لا تقرأ أسرع من كل 2 ثانية؛ البرنامج يستخدم 2.5 ثانية. المجس المجرد يحتاج مقاومة سحب 10kΩ إلى 5V.',
    },
  },
  {
    componentPin: 'Relay VCC / GND / IN',
    boardPin: '5V / GND / D7',
    railOrSignal: 'Coil ≈ 70 mA · ACTIVE-LOW',
    note: {
      en: 'Most blue relay modules switch ON when IN = LOW. Firmware writes the OFF level BEFORE pinMode(OUTPUT) so the pump never pulses at boot.',
      ar: 'معظم وحدات المرحّل الزرقاء تعمل عندما يكون IN = LOW. البرنامج يكتب مستوى الإيقاف قبل pinMode(OUTPUT) حتى لا تنبض المضخة عند الإقلاع.',
    },
  },
  {
    componentPin: 'Relay COM → NO → Pump (+)',
    boardPin: 'Pump supply 5V (+)',
    railOrSignal: 'Isolated actuator loop',
    note: {
      en: 'The relay contacts galvanically isolate the pump loop. Never run pump current through the Uno 5V pin. Low-voltage DC only — no mains in the classroom.',
      ar: 'تعزل نقاط تلامس المرحّل دائرة المضخة كهربائياً. لا تمرر تيار المضخة عبر منفذ 5V في Uno. تيار مستمر منخفض الجهد فقط — لا كهرباء منزلية في الصف.',
    },
  },
  {
    componentPin: '1N4007 across pump',
    boardPin: 'Cathode → Pump (+) · Anode → Pump (−)',
    railOrSignal: 'Flyback clamp',
    note: {
      en: 'Clamps the inductive spike V = L·di/dt when the motor switches off, protecting relay contacts and reducing EMI resets.',
      ar: 'يحد من القفزة الحثية V = L·di/dt عند إيقاف المحرك، فيحمي نقاط المرحّل ويقلل إعادة التشغيل بسبب التداخل.',
    },
  },
  {
    componentPin: 'Float switch',
    boardPin: 'D5 ↔ GND',
    railOrSignal: 'INPUT_PULLUP · LOW = water OK',
    note: {
      en: 'Fail-safe: a broken wire reads HIGH = "empty", so the pump can never dry-run.',
      ar: 'تصميم آمن عند العطل: انقطاع السلك يُقرأ HIGH أي "فارغ"، فلا تعمل المضخة جافة أبداً.',
    },
  },
  {
    componentPin: 'ESP32 variant: Soil AOUT',
    boardPin: 'GPIO34 (ADC1_CH6)',
    railOrSignal: '3V3 supply · 12-bit 0–4095',
    note: {
      en: 'For the Wi-Fi (ESP32) upgrade, power the sensor from 3V3, wire AOUT to GPIO34 (ADC1 — works with Wi-Fi on), re-measure DRY/WET on the 0–4095 scale, and drive a 3.3V-trigger relay.',
      ar: 'في ترقية Wi-Fi (ESP32): غذِّ المجس من 3V3 ووصّل AOUT بـ GPIO34 (ADC1 — يعمل مع Wi-Fi)، وأعد قياس الجاف/الرطب على مقياس 0–4095، واستخدم مرحّلاً يعمل بـ 3.3V.',
    },
  },
  {
    componentPin: 'USB-B',
    boardPin: 'Laptop COM / /dev/ttyACM0',
    railOrSignal: '115200 baud · JSON lines',
    note: {
      en: 'Opening the port auto-resets the Uno; the Python script waits 2 s before talking.',
      ar: 'فتح المنفذ يعيد تشغيل Uno تلقائياً؛ ينتظر برنامج Python ثانيتين قبل الإرسال.',
    },
  },
];

export const FLAGSHIP_FIRMWARE = `/*
 * Smart Auto-Irrigation System — Gulf Edition
 * 2nd Place · Arab Embedded Systems Competition 2024
 * Mentor: Osama Al-Sharif · Grades 10–12 PBL
 * Board: Arduino Uno R3 (5V)
 * Libraries: "DHT sensor library" + "Adafruit Unified Sensor" (Library Manager)
 *
 * Serial (115200): one JSON object per line → Python controller
 * Commands from Python: AUTO | MAN | P1 | P0 | L<pct> | H<pct> | D<adc> | W<adc>
 */
#include <DHT.h>

// ---------- Pin map ----------
const uint8_t PIN_SOIL  = A0;   // capacitive sensor AOUT
const uint8_t PIN_DHT   = 2;    // DHT22 DATA (10k pull-up)
const uint8_t PIN_FLOAT = 5;    // float switch to GND, INPUT_PULLUP
const uint8_t PIN_RELAY = 7;    // relay IN
const uint8_t PIN_LED   = 13;   // pump status LED
const bool RELAY_ACTIVE_LOW = true;

DHT dht(PIN_DHT, DHT22);

// ---------- Two-point calibration (measure YOUR sensor) ----------
int dryAdc = 560;   // sensor in open air / oven-dry soil
int wetAdc = 270;   // sensor in water up to the warning line

// ---------- Control band (% moisture) ----------
float lowPct  = 35.0;               // start watering below this
float highPct = 55.0;               // stop watering at/above this
const float CRITICAL_PCT   = 20.0;  // plants at risk: overrides heat lockout
const float HEAT_LOCKOUT_C = 40.0;  // skip midday evaporation losses

// ---------- Timing (non-blocking) ----------
const unsigned long SAMPLE_MS    = 1000;
const unsigned long DHT_MS       = 2500;   // DHT22 needs >= 2 s
const unsigned long MAX_PUMP_MS  = 20000;  // leak / dry-run cap
const unsigned long SOAK_MS      = 60000;  // let water spread before re-judging
const unsigned long TELEMETRY_MS = 1000;

enum Mode { AUTO, MANUAL };
Mode mode = AUTO;

bool pumpOn = false;
unsigned long pumpStartedAt = 0, pumpStoppedAt = 0;
unsigned long lastSample = 0, lastDht = 0, lastTelemetry = 0;

int   soilRaw  = 0;
float soilPct  = 0;
float tempC    = NAN, humidity = NAN;
const char* lastReason = "BOOT";

char rxBuf[24];
uint8_t rxLen = 0;

// ---------- Maths ----------
float adcToPercent(int raw) {
  if (dryAdc == wetAdc) return 0;
  float pct = (float)(dryAdc - raw) * 100.0 / (float)(dryAdc - wetAdc);
  return constrain(pct, 0.0, 100.0);
}

int readSoilAveraged() {
  long sum = 0;
  for (uint8_t i = 0; i < 8; i++) sum += analogRead(PIN_SOIL);
  return (int)(sum / 8);
}

bool reservoirOk() {
  return digitalRead(PIN_FLOAT) == LOW;   // broken wire = HIGH = "empty"
}

// ---------- Actuator ----------
void setPump(bool on, const char* reason) {
  if (on == pumpOn) return;
  pumpOn = on;
  digitalWrite(PIN_RELAY, (on ^ RELAY_ACTIVE_LOW) ? HIGH : LOW);
  digitalWrite(PIN_LED, on ? HIGH : LOW);
  if (on) pumpStartedAt = millis(); else pumpStoppedAt = millis();
  lastReason = reason;
}

// ---------- Control ----------
void autoControl() {
  unsigned long now = millis();
  if (pumpOn) {
    if (soilPct >= highPct) setPump(false, "TARGET_REACHED");
    return;
  }
  if (soilPct >= lowPct || !reservoirOk()) return;

  bool soaked   = (pumpStoppedAt == 0) || (now - pumpStoppedAt >= SOAK_MS);
  bool tooHot   = !isnan(tempC) && tempC >= HEAT_LOCKOUT_C;
  bool critical = soilPct < CRITICAL_PCT;

  if (soaked && (!tooHot || critical)) {
    setPump(true, critical ? "CRITICAL_DRY" : "BELOW_LOW");
  }
}

// Runs in EVERY mode — manual commands cannot bypass it.
void safetyLayer() {
  if (!pumpOn) return;
  if (!reservoirOk())                               setPump(false, "RESERVOIR_EMPTY");
  else if (millis() - pumpStartedAt >= MAX_PUMP_MS) setPump(false, "MAX_RUNTIME");
}

// ---------- Serial command parser ----------
void ack(const char* cmd) {
  Serial.print(F("{\\"ack\\":\\"")); Serial.print(cmd); Serial.println(F("\\"}"));
}

void handleCommand(char* cmd) {
  if (strcmp(cmd, "AUTO") == 0) { mode = AUTO; }
  else if (strcmp(cmd, "MAN") == 0) { mode = MANUAL; setPump(false, "MODE_MANUAL"); }
  else if (strcmp(cmd, "P1") == 0) {
    if (mode != MANUAL) { Serial.println(F("{\\"err\\":\\"send MAN first\\"}")); return; }
    setPump(true, "MANUAL_ON");
  }
  else if (strcmp(cmd, "P0") == 0) { setPump(false, "MANUAL_OFF"); }
  else if (cmd[0] == 'L') { lowPct  = constrain(atof(cmd + 1), 5.0, 90.0); }
  else if (cmd[0] == 'H') { highPct = constrain(atof(cmd + 1), 10.0, 95.0); }
  else if (cmd[0] == 'D') { dryAdc  = constrain(atoi(cmd + 1), 0, 1023); }
  else if (cmd[0] == 'W') { wetAdc  = constrain(atoi(cmd + 1), 0, 1023); }
  else { Serial.println(F("{\\"err\\":\\"unknown command\\"}")); return; }

  if (highPct < lowPct + 5) highPct = lowPct + 5;   // keep a hysteresis band
  ack(cmd);
}

void pollSerial() {
  while (Serial.available()) {
    char c = Serial.read();
    if (c == '\\n' || c == '\\r') {
      if (rxLen > 0) { rxBuf[rxLen] = '\\0'; handleCommand(rxBuf); rxLen = 0; }
    } else if (rxLen < sizeof(rxBuf) - 1) {
      rxBuf[rxLen++] = toupper(c);
    }
  }
}

// ---------- Telemetry: one JSON object per line ----------
void printFloatOrNull(float v) {
  if (isnan(v)) Serial.print(F("null")); else Serial.print(v, 1);
}

void sendTelemetry() {
  Serial.print(F("{\\"t\\":"));         Serial.print(millis());
  Serial.print(F(",\\"raw\\":"));       Serial.print(soilRaw);
  Serial.print(F(",\\"moist\\":"));     Serial.print(soilPct, 1);
  Serial.print(F(",\\"tempC\\":"));     printFloatOrNull(tempC);
  Serial.print(F(",\\"rh\\":"));        printFloatOrNull(humidity);
  Serial.print(F(",\\"pump\\":"));      Serial.print(pumpOn ? 1 : 0);
  Serial.print(F(",\\"mode\\":\\""));   Serial.print(mode == AUTO ? F("AUTO") : F("MAN"));
  Serial.print(F("\\",\\"reservoir\\":")); Serial.print(reservoirOk() ? 1 : 0);
  Serial.print(F(",\\"low\\":"));       Serial.print(lowPct, 0);
  Serial.print(F(",\\"high\\":"));      Serial.print(highPct, 0);
  Serial.print(F(",\\"reason\\":\\"")); Serial.print(lastReason);
  Serial.println(F("\\"}"));
}

void setup() {
  digitalWrite(PIN_RELAY, RELAY_ACTIVE_LOW ? HIGH : LOW);  // OFF level first
  pinMode(PIN_RELAY, OUTPUT);
  pinMode(PIN_LED, OUTPUT);
  pinMode(PIN_FLOAT, INPUT_PULLUP);

  Serial.begin(115200);
  dht.begin();
  soilRaw = readSoilAveraged();
  soilPct = adcToPercent(soilRaw);
  Serial.println(F("{\\"boot\\":\\"smart-irrigation v2.4\\"}"));
}

void loop() {
  unsigned long now = millis();
  pollSerial();

  if (now - lastSample >= SAMPLE_MS) {
    lastSample = now;
    soilRaw = readSoilAveraged();
    soilPct = adcToPercent(soilRaw);
  }

  if (now - lastDht >= DHT_MS) {
    lastDht = now;
    float t = dht.readTemperature();
    float h = dht.readHumidity();
    if (!isnan(t) && !isnan(h)) { tempC = t; humidity = h; }   // keep last good value
  }

  if (mode == AUTO) autoControl();
  safetyLayer();

  if (now - lastTelemetry >= TELEMETRY_MS) {
    lastTelemetry = now;
    sendTelemetry();
  }
}`;

export const FLAGSHIP_PYTHON = `#!/usr/bin/env python3
"""
Smart Auto-Irrigation — Desktop Telemetry Controller (Gulf Edition)
Flagship case study (2nd Place · Arab Embedded Systems Competition 2024) · Arab Gulf STEM Lab

Install:  pip install pyserial
Run:      python irrigation_controller.py            (auto-detects the Uno)
          python irrigation_controller.py --port COM5 --flow 1.8

Keyboard commands while running:
  auto | man | p1 | p0 | l35 | h55 | cal | status | quit
"""
import argparse
import csv
import json
import statistics
import sys
import threading
import time
from collections import deque
from datetime import datetime

import serial
from serial.tools import list_ports


def find_arduino_port():
    """Return the first port that looks like an Uno / CH340 clone, else None."""
    keywords = ("arduino", "ch340", "usb serial", "usb-serial", "acm")
    for p in list_ports.comports():
        text = f"{p.device} {p.description} {p.manufacturer or ''}".lower()
        if any(k in text for k in keywords):
            return p.device
    return None


class TelemetryState:
    def __init__(self, flow_lpm):
        self.lock = threading.Lock()
        self.latest = {}
        self.raw_history = deque(maxlen=60)
        self.flow_lpm = flow_lpm
        self.pump_seconds = 0.0
        self._last_t_ms = None

    def update(self, frame):
        with self.lock:
            t_ms = frame.get("t")
            # Integrate pump on-time from the board clock (robust to USB jitter)
            if self._last_t_ms is not None and t_ms is not None and t_ms > self._last_t_ms:
                if self.latest.get("pump") == 1:
                    self.pump_seconds += (t_ms - self._last_t_ms) / 1000.0
            self._last_t_ms = t_ms
            self.latest = frame
            if "raw" in frame:
                self.raw_history.append(frame["raw"])

    def litres_used(self):
        return self.pump_seconds * self.flow_lpm / 60.0


class IrrigationLink:
    def __init__(self, port, baud=115200):
        self.ser = serial.Serial(port, baud, timeout=1)
        time.sleep(2.0)                    # Uno auto-resets when the port opens
        self.ser.reset_input_buffer()
        self.write_lock = threading.Lock()

    def send(self, cmd):
        with self.write_lock:
            self.ser.write((cmd.strip().upper() + "\\n").encode("ascii"))

    def read_frame(self):
        line = self.ser.readline().decode("utf-8", errors="replace").strip()
        if not line.startswith("{"):
            return None
        try:
            return json.loads(line)
        except json.JSONDecodeError:
            return None                    # half-received line after reset

    def close(self):
        self.ser.close()


def reader_loop(link, state, writer, stop_event):
    while not stop_event.is_set():
        try:
            frame = link.read_frame()
        except serial.SerialException as exc:
            print(f"\\n[ERROR] Serial link lost: {exc}")
            stop_event.set()
            break
        if not frame:
            continue
        if "ack" in frame or "err" in frame or "boot" in frame:
            print(f"\\n[BOARD] {frame}")
            continue
        state.update(frame)
        writer.writerow([
            datetime.now().isoformat(timespec="seconds"),
            frame.get("raw"), frame.get("moist"), frame.get("tempC"), frame.get("rh"),
            frame.get("pump"), frame.get("mode"), frame.get("reservoir"), frame.get("reason"),
        ])


def collect_raw(state, n=10, timeout_s=20):
    with state.lock:
        state.raw_history.clear()
    deadline = time.time() + timeout_s
    while time.time() < deadline:
        with state.lock:
            if len(state.raw_history) >= n:
                return int(statistics.median(state.raw_history))
        time.sleep(0.2)
    return None


def calibration_wizard(link, state):
    print("\\n=== Two-point calibration ===")
    results = {}
    for key, label in (("D", "DRY: hold the sensor in open air"),
                       ("W", "WET: dip the sensor in water up to the line")):
        input(f"[CAL] {label}, then press Enter...")
        print("      sampling 10 readings...")
        value = collect_raw(state)
        if value is None:
            print("      [!] No telemetry received — check the cable/port.")
            return
        results[key] = value
        print(f"      median raw = {value}")
    if results["D"] - results["W"] < 100:
        print("      [!] DRY and WET are too close (<100 counts). Re-seat the sensor and retry.")
        return
    link.send(f"D{results['D']}")
    link.send(f"W{results['W']}")
    print(f"[CAL] Sent DRY={results['D']}  WET={results['W']} to the board. "
          "Copy them into the firmware to make them permanent.")


def print_status(state):
    with state.lock:
        f = dict(state.latest)
    if not f:
        print("[status] waiting for telemetry...")
        return
    pump = "ON " if f.get("pump") == 1 else "OFF"
    tank = "OK" if f.get("reservoir") == 1 else "EMPTY"
    print(f"[{f.get('mode')}] moisture {f.get('moist')}% (raw {f.get('raw')}) | "
          f"{f.get('tempC')} °C {f.get('rh')} %RH | pump {pump} | tank {tank} | "
          f"band {f.get('low')}–{f.get('high')}% | why: {f.get('reason')} | "
          f"water used {state.litres_used():.2f} L")


def main():
    parser = argparse.ArgumentParser(description="Smart Auto-Irrigation telemetry controller")
    parser.add_argument("--port", help="Serial port, e.g. COM5 or /dev/ttyACM0")
    parser.add_argument("--baud", type=int, default=115200)
    parser.add_argument("--flow", type=float, default=1.8, help="Pump flow rate in L/min (measure it!)")
    parser.add_argument("--log", default=f"irrigation_{datetime.now():%Y%m%d_%H%M}.csv")
    args = parser.parse_args()

    port = args.port or find_arduino_port()
    if not port:
        sys.exit("No Arduino found. Use --port. Available: "
                 + ", ".join(p.device for p in list_ports.comports()))

    print(f"Connecting to {port} @ {args.baud}...")
    link = IrrigationLink(port, args.baud)
    state = TelemetryState(args.flow)
    stop_event = threading.Event()

    with open(args.log, "w", newline="", encoding="utf-8") as fh:
        writer = csv.writer(fh)
        writer.writerow(["time", "raw", "moisture_pct", "temp_c", "rh_pct",
                         "pump", "mode", "reservoir", "reason"])
        reader = threading.Thread(target=reader_loop, args=(link, state, writer, stop_event), daemon=True)
        reader.start()
        print("Connected. Type: auto | man | p1 | p0 | l35 | h55 | cal | status | quit")

        try:
            while not stop_event.is_set():
                cmd = input("> ").strip().lower()
                if cmd in ("quit", "exit", "q"):
                    break
                if cmd == "status":
                    print_status(state)
                elif cmd == "cal":
                    calibration_wizard(link, state)
                elif cmd in ("auto", "man", "p1", "p0") or (cmd[:1] in "lh" and cmd[1:].replace(".", "", 1).isdigit()):
                    link.send(cmd)
                elif cmd:
                    print("Unknown command.")
        except (KeyboardInterrupt, EOFError):
            pass
        finally:
            link.send("p0")                       # never leave the pump running
            stop_event.set()
            reader.join(timeout=2)
            link.close()

    print(f"\\nSession summary: pump ran {state.pump_seconds:.0f} s → "
          f"{state.litres_used():.2f} L at {args.flow} L/min. Log saved to {args.log}")


if __name__ == "__main__":
    main()
`;

export const FLAGSHIP_CALIBRATION_STEPS: CalibrationStep[] = [
  {
    id: 'cal-adc',
    title: { en: '1 · ADC counts → volts', ar: '1 · من عدّات ADC إلى فولت' },
    formula: 'V = raw × 5.0 V / 1023',
    explanation: {
      en: 'The Uno’s 10-bit converter splits 0–5 V into 1024 steps (≈ 4.9 mV each). raw = 415 → 2.03 V.',
      ar: 'يقسم محوّل Uno ذو 10-bit المدى 0–5V إلى 1024 خطوة (≈ 4.9 mV لكل خطوة). القراءة 415 تعني 2.03V.',
    },
  },
  {
    id: 'cal-naive',
    title: { en: '2 · Why raw/1023 × 100 is WRONG', ar: '2 · لماذا المعادلة raw/1023 × 100 خاطئة' },
    formula: 'naive% = raw / 1023 × 100   ✗',
    explanation: {
      en: 'A capacitive sensor’s output DROPS when wet and only spans ≈ 270–560 counts, so the naive formula reads "high moisture" for dry soil and never reaches 0% or 100%.',
      ar: 'خرج المجس السعوي ينخفض عند البلل ولا يغطي إلا ≈ 270–560 عدّة، فتعطي المعادلة البسيطة "رطوبة عالية" للتربة الجافة ولا تصل أبداً إلى 0% أو 100%.',
    },
  },
  {
    id: 'cal-two-point',
    title: { en: '3 · Two-point linear calibration', ar: '3 · المعايرة الخطية ثنائية النقاط' },
    formula: 'moisture% = (DRY − raw) / (DRY − WET) × 100',
    explanation: {
      en: 'Measure DRY (open air) and WET (in water). With DRY = 560, WET = 270 and raw = 415: (560 − 415) / 290 × 100 = 50 %. Clamp to 0–100.',
      ar: 'قِس القيمة الجافة (في الهواء) والرطبة (في الماء). مع DRY = 560 و WET = 270 و raw = 415: ‏(560 − 415) / 290 × 100 = 50%. ثم قيّد الناتج بين 0 و 100.',
    },
  },
  {
    id: 'cal-map',
    title: { en: '4 · The Arduino map() shortcut', ar: '4 · اختصار map() في Arduino' },
    formula: 'pct = constrain(map(raw, DRY, WET, 0, 100), 0, 100);',
    explanation: {
      en: 'map() uses integer maths and truncates (50.34 → 50). It does not clamp, so always wrap it in constrain().',
      ar: 'تستخدم map() حساباً صحيحاً وتحذف الكسور (50.34 → 50)، ولا تقيّد المدى، لذا غلّفها دائماً بـ constrain().',
    },
  },
  {
    id: 'cal-hysteresis',
    title: { en: '5 · Hysteresis band', ar: '5 · نطاق التخلف (Hysteresis)' },
    formula: 'ON if m < LOW ;  OFF if m ≥ HIGH ;  else keep state',
    explanation: {
      en: 'A single threshold makes the relay chatter as readings jitter around it. A 35 % ⇄ 55 % band gives one clean watering cycle and protects relay contacts.',
      ar: 'العتبة الواحدة تجعل المرحّل يطقطق مع تذبذب القراءة حولها. النطاق 35% ⇄ 55% يعطي دورة ري نظيفة ويحمي نقاط المرحّل.',
    },
  },
  {
    id: 'cal-water',
    title: { en: '6 · Proving water saved', ar: '6 · إثبات كمية المياه الموفّرة' },
    formula: 'Litres = pump_on_seconds × flow (L/min) / 60',
    explanation: {
      en: 'Measure flow by timing how long the pump takes to fill a 1 L bottle. Compare a week of sensor-driven litres against the old fixed-timer schedule.',
      ar: 'قِس التدفق بحساب زمن ملء قارورة 1 لتر. قارن لترات أسبوع من الري الذكي مع جدول المؤقت الثابت السابق.',
    },
  },
];

export const FLAGSHIP_PHASES: FlagshipPhase[] = [
  {
    id: 'ph-1',
    week: 'Week 1',
    title: { en: 'Launch & Gulf water audit', ar: 'الانطلاق وتدقيق استهلاك المياه' },
    outcome: {
      en: 'Interview the school gardener/farm owner, measure current fixed-timer watering, frame the driving question.',
      ar: 'مقابلة مسؤول الحديقة أو صاحب المزرعة، وقياس الري الحالي بالمؤقت الثابت، وصياغة السؤال المحفّز.',
    },
    evidence: { en: 'Baseline litres/day table', ar: 'جدول خط الأساس باللتر/يوم' },
  },
  {
    id: 'ph-2',
    week: 'Week 2',
    title: { en: 'Physics of sensing', ar: 'فيزياء الاستشعار' },
    outcome: {
      en: 'Capacitance & dielectric constant lab; ADC resolution; DHT22 timing; why resistive probes corrode in saline Gulf soil.',
      ar: 'تجربة السعة وثابت العزل؛ دقة ADC؛ توقيت DHT22؛ ولماذا تتآكل المجسات المقاومية في تربة الخليج المالحة.',
    },
    evidence: { en: 'Sensor physics lab sheet', ar: 'ورقة تجربة فيزياء المجس' },
  },
  {
    id: 'ph-3',
    week: 'Week 3',
    title: { en: 'Safe circuit build', ar: 'بناء الدائرة الآمنة' },
    outcome: {
      en: 'Wire sensors, active-LOW relay, isolated pump supply, flyback diode, fail-safe float switch. Teacher sign-off before power-on.',
      ar: 'توصيل المجسات والمرحّل منخفض التفعيل ومصدر المضخة المعزول وثنائي الحماية ومفتاح العوامة الآمن. توقيع المعلم قبل التشغيل.',
    },
    evidence: { en: 'Signed wiring checklist + photo', ar: 'قائمة توصيل موقّعة + صورة' },
  },
  {
    id: 'ph-4',
    week: 'Week 4',
    title: { en: 'Firmware: millis(), hysteresis, safety', ar: 'البرنامج الثابت: millis() والتخلف والأمان' },
    outcome: {
      en: 'Implement non-blocking scheduler, two-point calibration, hysteresis, heat lockout, and an always-on safety layer.',
      ar: 'تنفيذ مجدول غير حاجز، ومعايرة ثنائية، وتخلف، ومنع الري وقت الحر، وطبقة أمان تعمل دائماً.',
    },
    evidence: { en: 'Commented sketch + test log', ar: 'برنامج مع تعليقات + سجل اختبار' },
  },
  {
    id: 'ph-5',
    week: 'Week 5',
    title: { en: 'Python telemetry controller', ar: 'متحكم القياس عن بعد بلغة Python' },
    outcome: {
      en: 'pyserial link, JSON parsing, threaded reader, command console, calibration wizard, CSV logging.',
      ar: 'ربط pyserial، وتحليل JSON، وقارئ متعدد الخيوط، وواجهة أوامر، ومعالج معايرة، وتسجيل CSV.',
    },
    evidence: { en: 'CSV log of ≥ 24 h', ar: 'سجل CSV لمدة 24 ساعة على الأقل' },
  },
  {
    id: 'ph-6',
    week: 'Week 6',
    title: { en: 'Field trial & data story', ar: 'التجربة الميدانية وقصة البيانات' },
    outcome: {
      en: 'Run beside a timer-watered control bed; chart moisture vs time and litres used; refine thresholds per crop.',
      ar: 'التشغيل بجانب حوض ضابط يُروى بالمؤقت؛ رسم الرطوبة مقابل الزمن واللترات المستهلكة؛ ضبط العتبات حسب المحصول.',
    },
    evidence: { en: 'Moisture & litres chart', ar: 'مخطط الرطوبة واللترات' },
  },
  {
    id: 'ph-7',
    week: 'Week 7',
    title: { en: 'Competition-style showcase', ar: 'عرض بأسلوب المسابقات' },
    outcome: {
      en: 'Present to a panel in Arabic and English: problem, design, safety, evidence, and next iteration (ESP32 + MQTT, solar power).',
      ar: 'العرض أمام لجنة بالعربية والإنجليزية: المشكلة، التصميم، السلامة، الأدلة، والتطوير القادم (ESP32 + MQTT، طاقة شمسية).',
    },
    evidence: { en: 'Pitch deck + live demo', ar: 'عرض تقديمي + تجربة حية' },
  },
];

export const FLAGSHIP_REALITY_CHECKS: BilingualText[] = [
  {
    en: 'Seal the capacitive sensor’s exposed top edge and electronics (conformal coat or heat-shrink) — Gulf irrigation water is often brackish and will creep up the PCB.',
    ar: 'اعزل الحافة العلوية المكشوفة للمجس السعوي والإلكترونيات (طلاء عازل أو أنبوب حراري) — مياه الري في الخليج غالباً مالحة وستزحف على اللوحة.',
  },
  {
    en: 'Some cheap v1.2 sensors ship with a missing regulator or wrong timer chip and read nearly constant. Test DRY vs WET (difference > 100 counts) before installing.',
    ar: 'بعض مجسات v1.2 الرخيصة تصل بدون منظم جهد أو بشريحة مؤقت خاطئة فتعطي قراءة شبه ثابتة. اختبر الفرق بين الجاف والرطب (أكثر من 100 عدّة) قبل التركيب.',
  },
  {
    en: 'Never power the pump from the Uno 5V pin: motor inrush can exceed 1 A and brown-out the board, corrupting telemetry and leaving the relay in an unknown state.',
    ar: 'لا تغذِّ المضخة من منفذ 5V في Uno: تيار البدء قد يتجاوز 1A فيُسقط جهد اللوحة ويفسد البيانات ويترك المرحّل في حالة مجهولة.',
  },
  {
    en: 'Sensor depth matters: place the probe in the root zone (≈ 5–10 cm for vegetables), not at the surface where Gulf sun dries the top 1 cm in minutes.',
    ar: 'عمق المجس مهم: ضعه في منطقة الجذور (≈ 5–10 cm للخضروات) لا على السطح الذي تجففه شمس الخليج خلال دقائق.',
  },
  {
    en: 'Keep all wiring low-voltage DC. Switching mains (230 V) pumps requires a licensed electrician and enclosed contactors — out of scope for the classroom.',
    ar: 'اجعل جميع التوصيلات تياراً مستمراً منخفض الجهد. تشغيل مضخات الكهرباء المنزلية (230V) يتطلب كهربائياً مرخصاً وقواطع مغلقة — خارج نطاق الصف.',
  },
];

export const FLAGSHIP_RUBRIC: RubricCriterion[] = [
  {
    id: 'circuit',
    title: { en: 'Circuit Design & Electrical Safety', ar: 'تصميم الدائرة والسلامة الكهربائية' },
    levels: [
      { level: 1, label: { en: 'Emerging', ar: 'مبتدئ' }, descriptor: { en: 'Sensors read values, but the pump is powered from the Uno or the relay pulses at boot.', ar: 'المجسات تقرأ قيماً، لكن المضخة تتغذى من Uno أو ينبض المرحّل عند الإقلاع.' } },
      { level: 2, label: { en: 'Developing', ar: 'نامٍ' }, descriptor: { en: 'Pump on a separate supply through the relay; active-LOW logic understood but no flyback or dry-run protection.', ar: 'المضخة على مصدر منفصل عبر المرحّل وفهم منطق التفعيل المنخفض، لكن دون ثنائي حماية أو حماية من التشغيل الجاف.' } },
      { level: 3, label: { en: 'Proficient', ar: 'متقن' }, descriptor: { en: 'Isolated pump loop, 1N4007 flyback, fail-safe float switch, safe boot state, tidy labelled wiring.', ar: 'دائرة مضخة معزولة، ثنائي 1N4007، مفتاح عوامة آمن عند العطل، حالة إقلاع آمنة، وتوصيل مرتب ومُعلَّم.' } },
      { level: 4, label: { en: 'Exemplary', ar: 'متميز' }, descriptor: { en: 'Level 3 plus sealed enclosure, cable glands, JD-VCC opto-isolation, and a measured current budget for every rail.', ar: 'المستوى 3 مع صندوق محكم، ومنافذ كوابل، وعزل ضوئي JD-VCC، وميزانية تيار مقاسة لكل خط تغذية.' } },
    ],
  },
  {
    id: 'firmware',
    title: { en: 'Firmware Logic (C++)', ar: 'منطق البرنامج الثابت (C++)' },
    levels: [
      { level: 1, label: { en: 'Emerging', ar: 'مبتدئ' }, descriptor: { en: 'Single threshold with delay(); relay chatters around the setpoint.', ar: 'عتبة واحدة مع delay()؛ يطقطق المرحّل حول نقطة الضبط.' } },
      { level: 2, label: { en: 'Developing', ar: 'نامٍ' }, descriptor: { en: 'Hysteresis band works but code still blocks; no maximum pump runtime.', ar: 'نطاق التخلف يعمل لكن البرنامج ما زال حاجزاً؛ دون حد أقصى لزمن المضخة.' } },
      { level: 3, label: { en: 'Proficient', ar: 'متقن' }, descriptor: { en: 'Non-blocking millis() scheduler, hysteresis, soak delay, max runtime, and a safety layer that runs in every mode.', ar: 'مجدول millis() غير حاجز، وتخلف، وزمن تشرّب، وحد أقصى للتشغيل، وطبقة أمان تعمل في كل الأوضاع.' } },
      { level: 4, label: { en: 'Exemplary', ar: 'متميز' }, descriptor: { en: 'Adds heat lockout with critical override, robust serial command parser, and explains every reason code in telemetry.', ar: 'يضيف منع الري وقت الحر مع استثناء الجفاف الحرج، ومحلل أوامر متين، ويشرح كل رمز سبب في البيانات.' } },
    ],
  },
  {
    id: 'python',
    title: { en: 'Python Telemetry & Data', ar: 'القياس عن بعد والبيانات بلغة Python' },
    levels: [
      { level: 1, label: { en: 'Emerging', ar: 'مبتدئ' }, descriptor: { en: 'Prints raw serial lines to the console only.', ar: 'يطبع أسطر المنفذ التسلسلي الخام فقط.' } },
      { level: 2, label: { en: 'Developing', ar: 'نامٍ' }, descriptor: { en: 'Parses JSON and logs CSV, but crashes on malformed lines or blocks while waiting for input.', ar: 'يحلل JSON ويسجل CSV لكنه يتعطل مع الأسطر التالفة أو يتجمد أثناء انتظار الإدخال.' } },
      { level: 3, label: { en: 'Proficient', ar: 'متقن' }, descriptor: { en: 'Threaded reader, safe JSON parsing, command console, calibration wizard, pump forced OFF on exit.', ar: 'قارئ متعدد الخيوط، تحليل JSON آمن، واجهة أوامر، معالج معايرة، وإيقاف المضخة إجبارياً عند الخروج.' } },
      { level: 4, label: { en: 'Exemplary', ar: 'متميز' }, descriptor: { en: 'Level 3 plus charts (matplotlib/pandas) comparing smart vs timer irrigation in litres and % saved.', ar: 'المستوى 3 مع مخططات (matplotlib/pandas) تقارن الري الذكي بالمؤقت باللتر ونسبة التوفير.' } },
    ],
  },
  {
    id: 'calibration',
    title: { en: 'Calibration & Scientific Method', ar: 'المعايرة والمنهج العلمي' },
    levels: [
      { level: 1, label: { en: 'Emerging', ar: 'مبتدئ' }, descriptor: { en: 'Uses raw/1023 × 100 or copied constants without measuring.', ar: 'يستخدم raw/1023 × 100 أو ثوابت منسوخة دون قياس.' } },
      { level: 2, label: { en: 'Developing', ar: 'نامٍ' }, descriptor: { en: 'Measures DRY/WET once and applies the two-point formula.', ar: 'يقيس الجاف/الرطب مرة واحدة ويطبق المعادلة ثنائية النقاط.' } },
      { level: 3, label: { en: 'Proficient', ar: 'متقن' }, descriptor: { en: 'Repeats calibration (median of ≥ 10 samples), validates against a gravimetric soil sample, states error.', ar: 'يكرر المعايرة (وسيط ≥ 10 قراءات)، ويتحقق مقابل عينة تربة موزونة، ويذكر نسبة الخطأ.' } },
      { level: 4, label: { en: 'Exemplary', ar: 'متميز' }, descriptor: { en: 'Investigates temperature and salinity drift, and justifies LOW/HIGH thresholds per crop with evidence.', ar: 'يدرس انحراف القراءة مع الحرارة والملوحة، ويبرر عتبات LOW/HIGH لكل محصول بالأدلة.' } },
    ],
  },
  {
    id: 'impact',
    title: { en: 'Gulf Impact & Communication', ar: 'الأثر الخليجي والتواصل' },
    levels: [
      { level: 1, label: { en: 'Emerging', ar: 'مبتدئ' }, descriptor: { en: 'Describes the device but not the water problem.', ar: 'يصف الجهاز دون مشكلة المياه.' } },
      { level: 2, label: { en: 'Developing', ar: 'نامٍ' }, descriptor: { en: 'Links the design to Gulf water scarcity in general terms.', ar: 'يربط التصميم بندرة المياه في الخليج بعبارات عامة.' } },
      { level: 3, label: { en: 'Proficient', ar: 'متقن' }, descriptor: { en: 'Quantifies litres saved versus a baseline and presents clearly in Arabic and English.', ar: 'يحسب اللترات الموفّرة مقارنة بخط الأساس ويعرض بوضوح بالعربية والإنجليزية.' } },
      { level: 4, label: { en: 'Exemplary', ar: 'متميز' }, descriptor: { en: 'Competition-ready pitch with cost analysis, scale-up plan (ESP32/MQTT, solar), and stakeholder feedback.', ar: 'عرض جاهز للمسابقات مع تحليل التكلفة وخطة التوسع (ESP32/MQTT، طاقة شمسية) وآراء المستفيدين.' } },
    ],
  },
];
