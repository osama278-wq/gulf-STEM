export type RoverCommand = 'FWD' | 'REV' | 'LEFT' | 'RIGHT' | 'STOP';
export type RoverBaudRate = 9600 | 38400 | 115200;
export type RoverMotorState =
  | 'DRIVING'
  | 'OBSTACLE_HALT'
  | 'IDLE'
  | 'CHECKSUM_REJECT';

export interface DualBrainRoverInput {
  command: RoverCommand;
  throttlePct: number; // 0 - 100%
  obstacleDistanceCm: number; // 5 - 200 cm
  baudRate: RoverBaudRate;
  wifiRttMs: number; // 8 - 120 ms
  uartCorrupted: boolean;
}

export interface DualBrainRoverTelemetry {
  command: RoverCommand;
  effectiveCommand: RoverCommand;
  leftPwm: number;
  rightPwm: number;
  leftDir: 'FWD' | 'REV' | 'STOP';
  rightDir: 'FWD' | 'REV' | 'STOP';
  motorState: RoverMotorState;
  obstacleDistanceCm: number;
  obstacleOverrideActive: boolean;
  uartDividerVoltageV: number;
  dividerSafe: boolean;
  baudRate: RoverBaudRate;
  cmdFrame: string;
  telemetryFrame: string;
  frameValid: boolean;
  uartWireTimeMs: number;
  unoLoopLatencyMs: number;
  endToEndLatencyMs: number;
  remoteStoppingDriftCm: number;
  localReflexDriftCm: number;
  telemetryJson: string;
}

export interface UartParseResult {
  valid: boolean;
  frameType: 'CMD' | 'TEL' | 'UNKNOWN';
  fields: string[];
  expectedChecksum: string;
  receivedChecksum: string;
  reason: 'OK' | 'MISSING_DELIMITERS' | 'MISSING_CHECKSUM' | 'CHECKSUM_MISMATCH';
}

export interface LatencySampleRow {
  seq: number;
  timestampMs: number;
  baudRate: RoverBaudRate;
  packetBytes: number;
  uartWireMs: number;
  unoParseMs: number;
  espJsonMs: number;
  wifiOneWayMs: number;
  totalLatencyMs: number;
  status: 'PASS' | 'WARN';
}

export interface LatencyBenchmarkSummary {
  baudRate: RoverBaudRate;
  packetBytes: number;
  minMs: number;
  avgMs: number;
  p95Ms: number;
  maxMs: number;
  uartWireMs: number;
  maxPacketRateHz: number;
  samples: LatencySampleRow[];
}

export interface TradeoffEvalResult {
  score: number;
  total: number;
  perQuestion: Record<string, boolean>;
}

export const OBSTACLE_STOP_THRESHOLD_CM = 25;
export const ROVER_CRUISE_SPEED_CM_S = 45; // 0.45 m/s inspection speed

/**
 * Computes the stepped-down voltage entering ESP32 RX2 (GPIO16)
 * from Arduino Uno 5V TX across R_top (1kΩ) and R_bottom (2kΩ).
 */
export function computeUartDividerVoltage(
  unoTxV = 5.0,
  rTopOhms = 1000,
  rBottomOhms = 2000,
): { voltageV: number; safeForEsp32: boolean } {
  const voltageV = Number(
    ((unoTxV * rBottomOhms) / (rTopOhms + rBottomOhms)).toFixed(2),
  );
  return {
    voltageV,
    safeForEsp32: voltageV <= 3.35,
  };
}

/**
 * Computes an 8-bit XOR checksum formatted as two uppercase hex characters.
 */
export function computeXorChecksum(payload: string): string {
  let xor = 0;
  for (let i = 0; i < payload.length; i++) {
    xor ^= payload.charCodeAt(i);
  }
  return xor.toString(16).toUpperCase().padStart(2, '0');
}

/**
 * Builds a delimited UART command frame from ESP32 -> Arduino Uno:
 * <CMD,FWD,180,180*XX>
 */
export function buildUartCommandFrame(
  command: RoverCommand,
  leftPwm: number,
  rightPwm: number,
): string {
  const body = `CMD,${command},${Math.round(leftPwm)},${Math.round(rightPwm)}`;
  const cs = computeXorChecksum(body);
  return `<${body}*${cs}>`;
}

/**
 * Builds a delimited UART telemetry frame from Arduino Uno -> ESP32:
 * <TEL,42,180,180,OK*XX>
 */
export function buildUartTelemetryFrame(
  obstacleDistanceCm: number,
  leftPwm: number,
  rightPwm: number,
  safetyFlag: 'OK' | 'HALT' | 'ERR',
): string {
  const body = `TEL,${Math.round(obstacleDistanceCm)},${Math.round(leftPwm)},${Math.round(rightPwm)},${safetyFlag}`;
  const cs = computeXorChecksum(body);
  return `<${body}*${cs}>`;
}

/**
 * Validates and parses a delimited UART packet (<PAYLOAD*XX>).
 */
export function parseUartFrame(rawFrame: string): UartParseResult {
  const trimmed = rawFrame.trim();
  if (!trimmed.startsWith('<') || !trimmed.endsWith('>')) {
    return {
      valid: false,
      frameType: 'UNKNOWN',
      fields: [],
      expectedChecksum: '--',
      receivedChecksum: '--',
      reason: 'MISSING_DELIMITERS',
    };
  }
  const inner = trimmed.slice(1, -1);
  const starIdx = inner.lastIndexOf('*');
  if (starIdx === -1 || starIdx + 3 !== inner.length) {
    return {
      valid: false,
      frameType: 'UNKNOWN',
      fields: [],
      expectedChecksum: '--',
      receivedChecksum: '--',
      reason: 'MISSING_CHECKSUM',
    };
  }

  const payload = inner.slice(0, starIdx);
  const receivedChecksum = inner.slice(starIdx + 1).toUpperCase();
  const expectedChecksum = computeXorChecksum(payload);
  const fields = payload.split(',');
  const frameType =
    fields[0] === 'CMD' ? 'CMD' : fields[0] === 'TEL' ? 'TEL' : 'UNKNOWN';

  if (receivedChecksum !== expectedChecksum) {
    return {
      valid: false,
      frameType,
      fields,
      expectedChecksum,
      receivedChecksum,
      reason: 'CHECKSUM_MISMATCH',
    };
  }

  return {
    valid: true,
    frameType,
    fields,
    expectedChecksum,
    receivedChecksum,
    reason: 'OK',
  };
}

/**
 * Calculates exact 8N1 UART transmission time in milliseconds.
 * Each UART byte requires 10 bits on the wire (1 start + 8 data + 1 stop).
 */
export function computeUartWireTimeMs(
  byteCount: number,
  baudRate: RoverBaudRate,
): number {
  return Number((((byteCount * 10) / baudRate) * 1000).toFixed(2));
}

/**
 * Core pure simulation model for the Dual-Brain Wi-Fi Telemetry Rover.
 * Arduino Uno enforces deterministic <25 cm obstacle halt locally even if
 * ESP32 Wi-Fi commands FWD.
 */
export function evaluateDualBrainRover(
  input: DualBrainRoverInput,
): DualBrainRoverTelemetry {
  const throttle = Math.min(100, Math.max(0, input.throttlePct));
  const obstacleDistanceCm = Math.min(200, Math.max(5, input.obstacleDistanceCm));
  const basePwm = Math.round((throttle / 100) * 255);
  const divider = computeUartDividerVoltage(5.0, 1000, 2000);

  let reqLeftPwm = 0;
  let reqRightPwm = 0;
  let leftDir: 'FWD' | 'REV' | 'STOP' = 'STOP';
  let rightDir: 'FWD' | 'REV' | 'STOP' = 'STOP';

  switch (input.command) {
    case 'FWD':
      reqLeftPwm = basePwm;
      reqRightPwm = basePwm;
      leftDir = basePwm > 0 ? 'FWD' : 'STOP';
      rightDir = basePwm > 0 ? 'FWD' : 'STOP';
      break;
    case 'REV':
      reqLeftPwm = basePwm;
      reqRightPwm = basePwm;
      leftDir = basePwm > 0 ? 'REV' : 'STOP';
      rightDir = basePwm > 0 ? 'REV' : 'STOP';
      break;
    case 'LEFT':
      reqLeftPwm = Math.round(basePwm * 0.75);
      reqRightPwm = Math.round(basePwm * 0.75);
      leftDir = basePwm > 0 ? 'REV' : 'STOP';
      rightDir = basePwm > 0 ? 'FWD' : 'STOP';
      break;
    case 'RIGHT':
      reqLeftPwm = Math.round(basePwm * 0.75);
      reqRightPwm = Math.round(basePwm * 0.75);
      leftDir = basePwm > 0 ? 'FWD' : 'STOP';
      rightDir = basePwm > 0 ? 'REV' : 'STOP';
      break;
    case 'STOP':
    default:
      reqLeftPwm = 0;
      reqRightPwm = 0;
      leftDir = 'STOP';
      rightDir = 'STOP';
      break;
  }

  const validCmdFrame = buildUartCommandFrame(
    input.command,
    reqLeftPwm,
    reqRightPwm,
  );
  // Corrupt the checksum byte if EMI fault is injected
  const transmittedCmdFrame = input.uartCorrupted
    ? `${validCmdFrame.slice(0, -3)}FF>`
    : validCmdFrame;
  const parsed = parseUartFrame(transmittedCmdFrame);

  const obstacleOverrideActive =
    input.command === 'FWD' && obstacleDistanceCm < OBSTACLE_STOP_THRESHOLD_CM;

  let leftPwm = reqLeftPwm;
  let rightPwm = reqRightPwm;
  let effectiveCommand: RoverCommand = input.command;
  let motorState: RoverMotorState = 'IDLE';

  if (!parsed.valid) {
    leftPwm = 0;
    rightPwm = 0;
    leftDir = 'STOP';
    rightDir = 'STOP';
    effectiveCommand = 'STOP';
    motorState = 'CHECKSUM_REJECT';
  } else if (obstacleOverrideActive) {
    leftPwm = 0;
    rightPwm = 0;
    leftDir = 'STOP';
    rightDir = 'STOP';
    effectiveCommand = 'STOP';
    motorState = 'OBSTACLE_HALT';
  } else if (input.command === 'STOP' || basePwm === 0) {
    leftPwm = 0;
    rightPwm = 0;
    leftDir = 'STOP';
    rightDir = 'STOP';
    motorState = 'IDLE';
  } else {
    motorState = 'DRIVING';
  }

  const safetyFlag: 'OK' | 'HALT' | 'ERR' = !parsed.valid
    ? 'ERR'
    : obstacleOverrideActive
    ? 'HALT'
    : 'OK';

  const telemetryFrame = buildUartTelemetryFrame(
    obstacleDistanceCm,
    leftPwm,
    rightPwm,
    safetyFlag,
  );

  // Latency budget calculation (8N1 serial wire + Uno ultrasonic/PWM loop + ESP32 Wi-Fi)
  const cmdBytes = transmittedCmdFrame.length + 1; // + \n
  const telBytes = telemetryFrame.length + 1;
  const uartWireTimeMs = computeUartWireTimeMs(
    cmdBytes + telBytes,
    input.baudRate,
  );
  const unoLoopLatencyMs = 14.5; // HC-SR04 ping (~11.6ms max) + PWM update + parser
  const espParseMs = 3.2;
  const endToEndLatencyMs = Number(
    (input.wifiRttMs * 0.5 + espParseMs + uartWireTimeMs + unoLoopLatencyMs).toFixed(1),
  );

  const speedFactor = throttle / 100;
  const remoteStoppingDriftCm = Number(
    ((ROVER_CRUISE_SPEED_CM_S * speedFactor * endToEndLatencyMs) / 1000).toFixed(2),
  );
  const localReflexDriftCm = Number(
    ((ROVER_CRUISE_SPEED_CM_S * speedFactor * unoLoopLatencyMs) / 1000).toFixed(2),
  );

  const telemetryJson = JSON.stringify({
    node: 'gulf-rover-02',
    cmd: effectiveCommand,
    state: motorState,
    dist_cm: obstacleDistanceCm,
    pwm: [leftPwm, rightPwm],
    baud: input.baudRate,
    uart_v: divider.voltageV,
    lat_ms: endToEndLatencyMs,
  });

  return {
    command: input.command,
    effectiveCommand,
    leftPwm,
    rightPwm,
    leftDir,
    rightDir,
    motorState,
    obstacleDistanceCm,
    obstacleOverrideActive,
    uartDividerVoltageV: divider.voltageV,
    dividerSafe: divider.safeForEsp32,
    baudRate: input.baudRate,
    cmdFrame: transmittedCmdFrame,
    telemetryFrame,
    frameValid: parsed.valid,
    uartWireTimeMs,
    unoLoopLatencyMs,
    endToEndLatencyMs,
    remoteStoppingDriftCm,
    localReflexDriftCm,
    telemetryJson,
  };
}

/**
 * Generates deterministic 10-packet serial latency test bench logs
 * so students can compare 9600 vs 38400 vs 115200 baud empirically.
 */
export function runSerialLatencyBenchmark(
  baudRate: RoverBaudRate,
  packetBytes = 44,
  sampleCount = 10,
  baseWifiOneWayMs = 12,
): LatencyBenchmarkSummary {
  const uartWireMs = computeUartWireTimeMs(packetBytes, baudRate);
  // Deterministic realistic jitter pattern (ms) across 10 packets
  const wifiJitterPattern = [0.4, 1.8, -0.6, 2.9, 0.9, 5.4, 1.1, -0.3, 3.2, 0.7];
  const unoJitterPattern = [0.2, 0.5, 0.1, 0.8, 0.3, 1.1, 0.4, 0.2, 0.6, 0.3];

  const samples: LatencySampleRow[] = [];
  for (let i = 0; i < sampleCount; i++) {
    const unoParseMs = Number((12.4 + unoJitterPattern[i % unoJitterPattern.length]).toFixed(2));
    const espJsonMs = Number((2.8 + (i % 3) * 0.35).toFixed(2));
    const wifiOneWayMs = Number(
      Math.max(5.0, baseWifiOneWayMs + wifiJitterPattern[i % wifiJitterPattern.length]).toFixed(2),
    );
    const totalLatencyMs = Number(
      (uartWireMs + unoParseMs + espJsonMs + wifiOneWayMs).toFixed(2),
    );
    samples.push({
      seq: i + 1,
      timestampMs: (i + 1) * 100,
      baudRate,
      packetBytes,
      uartWireMs,
      unoParseMs,
      espJsonMs,
      wifiOneWayMs,
      totalLatencyMs,
      status: totalLatencyMs <= 50 ? 'PASS' : 'WARN',
    });
  }

  const totals = samples.map((s) => s.totalLatencyMs).sort((a, b) => a - b);
  const minMs = totals[0];
  const maxMs = totals[totals.length - 1];
  const avgMs = Number(
    (totals.reduce((sum, v) => sum + v, 0) / totals.length).toFixed(2),
  );
  const p95Index = Math.min(totals.length - 1, Math.floor(totals.length * 0.95));
  const p95Ms = totals[p95Index];
  const maxPacketRateHz = Number(
    Math.min(100, 1000 / Math.max(1, uartWireMs + 12.5)).toFixed(1),
  );

  return {
    baudRate,
    packetBytes,
    minMs,
    avgMs,
    p95Ms,
    maxMs,
    uartWireMs,
    maxPacketRateHz,
    samples,
  };
}

export const TRADEOFF_CORRECT_ANSWERS: Record<string, string> = {
  partition: 'b',
  levelShift: 'a',
  baudChoice: 'c',
  safetyLoop: 'b',
};

export function evaluateTradeoffDefense(
  selected: Record<string, string>,
): TradeoffEvalResult {
  const keys = Object.keys(TRADEOFF_CORRECT_ANSWERS);
  const perQuestion: Record<string, boolean> = {};
  let score = 0;
  for (const key of keys) {
    const ok = selected[key] === TRADEOFF_CORRECT_ANSWERS[key];
    perQuestion[key] = ok;
    if (ok) score++;
  }
  return {
    score,
    total: keys.length,
    perQuestion,
  };
}

export const UNO_REALTIME_MOTOR_CODE = `// Brain A: Arduino Uno R3 (5V Real-Time Safety & Differential Motor Controller)
// UART Link: Uno TX (D1) -> 1kΩ / 2kΩ Divider (3.33V) -> ESP32 RX2 (GPIO16)
//            ESP32 TX2 (GPIO17, 3.3V) -> Uno RX (D0) | Shared GND REQUIRED!
#include <Arduino.h>

constexpr int ENA = 5, IN1 = 4, IN2 = 6;
constexpr int ENB = 9, IN3 = 10, IN4 = 11;
constexpr int TRIG_PIN = 7, ECHO_PIN = 8;
constexpr int OBSTACLE_LIMIT_CM = 25;
constexpr unsigned long WATCHDOG_MS = 500UL;

char rxBuf[48];
uint8_t rxIdx = 0;
bool inFrame = false;
unsigned long lastCmdMs = 0;
unsigned long lastTelemetryMs = 0;

String activeCmd = "STOP";
int curLeftPwm = 0, curRightPwm = 0;

uint8_t xorChecksum(const char* s) {
  uint8_t cs = 0;
  while (*s) cs ^= (uint8_t)(*s++);
  return cs;
}

int readObstacleCm() {
  digitalWrite(TRIG_PIN, LOW); delayMicroseconds(2);
  digitalWrite(TRIG_PIN, HIGH); delayMicroseconds(10);
  digitalWrite(TRIG_PIN, LOW);
  unsigned long us = pulseIn(ECHO_PIN, HIGH, 15000UL);
  return (us == 0) ? 200 : (int)((us * 0.0343f) / 2.0f);
}

void setMotors(const String& cmd, int lPwm, int rPwm) {
  if (cmd == "FWD") {
    digitalWrite(IN1, HIGH); digitalWrite(IN2, LOW);
    digitalWrite(IN3, HIGH); digitalWrite(IN4, LOW);
  } else if (cmd == "REV") {
    digitalWrite(IN1, LOW); digitalWrite(IN2, HIGH);
    digitalWrite(IN3, LOW); digitalWrite(IN4, HIGH);
  } else if (cmd == "LEFT") {
    digitalWrite(IN1, LOW); digitalWrite(IN2, HIGH);
    digitalWrite(IN3, HIGH); digitalWrite(IN4, LOW);
  } else if (cmd == "RIGHT") {
    digitalWrite(IN1, HIGH); digitalWrite(IN2, LOW);
    digitalWrite(IN3, LOW); digitalWrite(IN4, HIGH);
  } else {
    lPwm = 0; rPwm = 0;
    digitalWrite(IN1, LOW); digitalWrite(IN2, LOW);
    digitalWrite(IN3, LOW); digitalWrite(IN4, LOW);
  }
  analogWrite(ENA, constrain(lPwm, 0, 255));
  analogWrite(ENB, constrain(rPwm, 0, 255));
  curLeftPwm = lPwm; curRightPwm = rPwm;
}

void parseCommandFrame(char* frame) {
  char* star = strrchr(frame, '*');
  if (!star) return;
  *star = '\\0';
  uint8_t expected = xorChecksum(frame);
  uint8_t received = (uint8_t)strtol(star + 1, nullptr, 16);
  if (expected != received) return; // Reject EMI-corrupted packet

  char* tok = strtok(frame, ",");
  if (!tok || strcmp(tok, "CMD") != 0) return;
  char* cmdTok = strtok(nullptr, ",");
  char* lTok = strtok(nullptr, ",");
  char* rTok = strtok(nullptr, ",");
  if (!cmdTok || !lTok || !rTok) return;

  activeCmd = String(cmdTok);
  curLeftPwm = atoi(lTok);
  curRightPwm = atoi(rTok);
  lastCmdMs = millis();
}

void setup() {
  Serial.begin(115200); // 8N1 high-speed link to ESP32 UART2
  pinMode(ENA, OUTPUT); pinMode(IN1, OUTPUT); pinMode(IN2, OUTPUT);
  pinMode(ENB, OUTPUT); pinMode(IN3, OUTPUT); pinMode(IN4, OUTPUT);
  pinMode(TRIG_PIN, OUTPUT); pinMode(ECHO_PIN, INPUT);
  setMotors("STOP", 0, 0);
}

void loop() {
  // 1. Non-blocking UART frame reader
  while (Serial.available() > 0) {
    char c = (char)Serial.read();
    if (c == '<') { inFrame = true; rxIdx = 0; }
    else if (c == '>' && inFrame) { rxBuf[rxIdx] = '\\0'; inFrame = false; parseCommandFrame(rxBuf); }
    else if (inFrame && rxIdx < sizeof(rxBuf) - 1) { rxBuf[rxIdx++] = c; }
  }

  // 2. Deterministic local safety loop (runs even if Wi-Fi drops!)
  int distCm = readObstacleCm();
  bool watchdogExpired = (millis() - lastCmdMs) > WATCHDOG_MS;
  bool obstacleHalt = (activeCmd == "FWD") && (distCm < OBSTACLE_LIMIT_CM);

  if (watchdogExpired || obstacleHalt) {
    setMotors("STOP", 0, 0);
  } else {
    setMotors(activeCmd, curLeftPwm, curRightPwm);
  }

  // 3. Stream framed telemetry at 10 Hz back to ESP32
  if (millis() - lastTelemetryMs >= 100UL) {
    lastTelemetryMs = millis();
    char payload[40];
    snprintf(payload, sizeof(payload), "TEL,%d,%d,%d,%s",
             distCm, curLeftPwm, curRightPwm, obstacleHalt ? "HALT" : "OK");
    uint8_t cs = xorChecksum(payload);
    Serial.print('<'); Serial.print(payload); Serial.print('*');
    if (cs < 16) Serial.print('0');
    Serial.print(cs, HEX); Serial.println('>');
  }
}`;

export const ESP32_WIFI_GATEWAY_CODE = `// Brain B: ESP32-WROOM-32E (3.3V Wi-Fi Telemetry & Teleop Gateway)
// UART2: GPIO16 (RX2) <- Uno 5V TX via 1kΩ/2kΩ Divider (3.33V SAFE!)
//        GPIO17 (TX2) -> Uno RX (3.3V logic HIGH exceeds Uno 3.0V V_IH)
#include <Arduino.h>
#include <WiFi.h>
#include <WebServer.h>
#include "secrets.h" // Store WIFI_SSID & WIFI_PASS outside Git!

constexpr int UART2_RX = 16;
constexpr int UART2_TX = 17;
WebServer server(80);

String latestJson = "{\\"state\\":\\"BOOT\\",\\"dist_cm\\":200,\\"pwm\\":[0,0]}";
char uartBuf[64];
uint8_t uartIdx = 0;
bool inFrame = false;

uint8_t xorChecksum(const char* s) {
  uint8_t cs = 0;
  while (*s) cs ^= (uint8_t)(*s++);
  return cs;
}

void sendFramedCommand(const String& cmd, int lPwm, int rPwm) {
  char payload[36];
  snprintf(payload, sizeof(payload), "CMD,%s,%d,%d", cmd.c_str(), lPwm, rPwm);
  uint8_t cs = xorChecksum(payload);
  Serial2.print('<'); Serial2.print(payload); Serial2.print('*');
  if (cs < 16) Serial2.print('0');
  Serial2.print(cs, HEX); Serial2.println('>');
}

void handleTelemetryFrame(char* frame) {
  char* star = strrchr(frame, '*');
  if (!star) return;
  *star = '\\0';
  if (xorChecksum(frame) != (uint8_t)strtol(star + 1, nullptr, 16)) return;

  char* tok = strtok(frame, ",");
  if (!tok || strcmp(tok, "TEL") != 0) return;
  int distCm = atoi(strtok(nullptr, ","));
  int lPwm   = atoi(strtok(nullptr, ","));
  int rPwm   = atoi(strtok(nullptr, ","));
  char* flag = strtok(nullptr, ",");

  latestJson = "{\\"node\\":\\"gulf-rover-02\\",\\"dist_cm\\":" + String(distCm) +
               ",\\"pwm\\":[" + String(lPwm) + "," + String(rPwm) +
               "],\\"safety\\":\\"" + String(flag ? flag : "OK") + "\\"}";
}

void setup() {
  Serial.begin(115200);
  Serial2.begin(115200, SERIAL_8N1, UART2_RX, UART2_TX);
  WiFi.begin(WIFI_SSID, WIFI_PASS);
  while (WiFi.status() != WL_CONNECTED) delay(250);

  server.on("/api/telemetry", HTTP_GET, []() {
    server.send(200, "application/json", latestJson);
  });
  server.on("/api/drive", HTTP_POST, []() {
    String cmd = server.hasArg("cmd") ? server.arg("cmd") : "STOP";
    int pwm = server.hasArg("pwm") ? server.arg("pwm").toInt() : 180;
    sendFramedCommand(cmd, pwm, pwm);
    server.send(200, "application/json", "{\\"queued\\":true}");
  });
  server.begin();
}

void loop() {
  server.handleClient();
  while (Serial2.available() > 0) {
    char c = (char)Serial2.read();
    if (c == '<') { inFrame = true; uartIdx = 0; }
    else if (c == '>' && inFrame) { uartBuf[uartIdx] = '\\0'; inFrame = false; handleTelemetryFrame(uartBuf); }
    else if (inFrame && uartIdx < sizeof(uartBuf) - 1) { uartBuf[uartIdx++] = c; }
  }
}`;
