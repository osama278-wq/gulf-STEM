import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildUartCommandFrame,
  computeUartDividerVoltage,
  computeUartWireTimeMs,
  evaluateDualBrainRover,
  evaluateTradeoffDefense,
  parseUartFrame,
  runSerialLatencyBenchmark,
  TRADEOFF_CORRECT_ANSWERS,
} from './roverSim';

test('1kΩ / 2kΩ UART level-shifter clamps Arduino Uno 5V TX safely to 3.33V for ESP32 RX2', () => {
  const safe = computeUartDividerVoltage(5.0, 1000, 2000);
  assert.equal(safe.voltageV, 3.33);
  assert.equal(safe.safeForEsp32, true);

  const unsafe = computeUartDividerVoltage(5.0, 0, 2000);
  assert.equal(unsafe.voltageV, 5.0);
  assert.equal(unsafe.safeForEsp32, false);
});

test('UART XOR framing protocol validates clean packets and rejects EMI-corrupted packets', () => {
  const frame = buildUartCommandFrame('FWD', 200, 200);
  const clean = parseUartFrame(frame);
  assert.equal(clean.valid, true);
  assert.equal(clean.frameType, 'CMD');
  assert.equal(clean.fields[1], 'FWD');

  // Flip a character inside the payload without updating XOR checksum
  const corrupted = frame.replace('FWD', 'REV');
  const rejected = parseUartFrame(corrupted);
  assert.equal(rejected.valid, false);
  assert.equal(rejected.reason, 'CHECKSUM_MISMATCH');
});

test('Arduino Uno enforces local <25cm HC-SR04 obstacle halt even when ESP32 commands FWD', () => {
  const blocked = evaluateDualBrainRover({
    command: 'FWD',
    throttlePct: 80,
    obstacleDistanceCm: 18,
    baudRate: 115200,
    wifiRttMs: 24,
    uartCorrupted: false,
  });
  assert.equal(blocked.obstacleOverrideActive, true);
  assert.equal(blocked.motorState, 'OBSTACLE_HALT');
  assert.equal(blocked.leftPwm, 0);
  assert.equal(blocked.rightPwm, 0);
  assert.ok(blocked.localReflexDriftCm < blocked.remoteStoppingDriftCm);

  // Reverse remains allowed when obstacle is in front so rover can back away
  const backingOut = evaluateDualBrainRover({
    command: 'REV',
    throttlePct: 60,
    obstacleDistanceCm: 18,
    baudRate: 115200,
    wifiRttMs: 24,
    uartCorrupted: false,
  });
  assert.equal(backingOut.obstacleOverrideActive, false);
  assert.equal(backingOut.motorState, 'DRIVING');
  assert.ok(backingOut.leftPwm > 0);
});

test('Corrupted UART packet triggers CHECKSUM_REJECT failsafe stop on Arduino Uno', () => {
  const result = evaluateDualBrainRover({
    command: 'FWD',
    throttlePct: 75,
    obstacleDistanceCm: 90,
    baudRate: 115200,
    wifiRttMs: 20,
    uartCorrupted: true,
  });
  assert.equal(result.frameValid, false);
  assert.equal(result.motorState, 'CHECKSUM_REJECT');
  assert.equal(result.leftPwm, 0);
  assert.equal(result.rightPwm, 0);
});

test('8N1 serial latency benchmark proves 115200 baud cuts UART wire time ~12x vs 9600 baud', () => {
  const wire9600 = computeUartWireTimeMs(44, 9600);
  const wire115200 = computeUartWireTimeMs(44, 115200);
  assert.ok(wire9600 > 45 && wire9600 < 47); // 44*10/9600*1000 = 45.83 ms
  assert.ok(wire115200 > 3.7 && wire115200 < 4.0); // 44*10/115200*1000 = 3.82 ms

  const bench9600 = runSerialLatencyBenchmark(9600, 44, 10);
  const bench115200 = runSerialLatencyBenchmark(115200, 44, 10);
  assert.equal(bench9600.samples.length, 10);
  assert.equal(bench115200.samples.length, 10);
  assert.ok(bench115200.avgMs < bench9600.avgMs - 35);
  assert.ok(bench115200.samples.every((s) => s.status === 'PASS'));
});

test('Engineering trade-off defense worksheet scores 4/4 for optimal architectural choices', () => {
  const full = evaluateTradeoffDefense(TRADEOFF_CORRECT_ANSWERS);
  assert.equal(full.score, 4);
  assert.equal(full.total, 4);

  const partial = evaluateTradeoffDefense({
    partition: 'a',
    levelShift: 'a',
    baudChoice: 'a',
    safetyLoop: 'b',
  });
  assert.equal(partial.score, 2);
  assert.equal(partial.perQuestion.levelShift, true);
  assert.equal(partial.perQuestion.partition, false);
});
