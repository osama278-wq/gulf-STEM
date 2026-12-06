import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateRubricTotal,
  DEFAULT_SIM_CONFIG,
  MODIFY_STARTER_CODE,
  simulateLightLampCircuit,
  validateModifiedLampCode,
} from './circuitSim';

test('darkness produces low ADC and high PWM brightness', () => {
  const dark = simulateLightLampCircuit(5, DEFAULT_SIM_CONFIG);
  assert.ok(dark.adcValue < 200, `Expected low ADC in dark, got ${dark.adcValue}`);
  assert.ok(dark.pwmValue > 180, `Expected bright PWM in dark, got ${dark.pwmValue}`);
  assert.equal(dark.lampState, 'BRIGHT');
  assert.ok(dark.ledCurrentMa > 8 && dark.ledCurrentMa <= 15);
});

test('bright ambient light turns off standard adaptive lamp', () => {
  const bright = simulateLightLampCircuit(90, DEFAULT_SIM_CONFIG);
  assert.ok(bright.adcValue > 450, `Expected high ADC in bright light, got ${bright.adcValue}`);
  assert.equal(bright.pwmValue, 0);
  assert.equal(bright.ledCurrentMa, 0);
  assert.equal(bright.lampState, 'OFF');
});

test('nightlight floor keeps LED gently lit even in bright ambient light', () => {
  const brightWithFloor = simulateLightLampCircuit(95, {
    darkThreshold: 620,
    minPwm: 40,
    maxPwm: 255,
  });
  assert.equal(brightWithFloor.pwmValue, 40);
  assert.equal(brightWithFloor.lampState, 'NIGHTLIGHT');
  assert.ok(brightWithFloor.serialLine.includes('MODE=NIGHTLIGHT'));
});

test('starter modify code fails until student completes all challenge steps', () => {
  const result = validateModifiedLampCode(MODIFY_STARTER_CODE);
  assert.equal(result.passed, false);
  assert.equal(result.parsedThreshold, 450);
  assert.equal(result.parsedMinPwm, 0);
});

test('valid modified C++ code passes all four challenge checks', () => {
  const solvedCode = `
const int LDR_PIN = A0;
const int LED_PIN = 9;
const int DARK_THRESHOLD = 620;
const int MIN_PWM = 35;

void setup() {
  pinMode(LED_PIN, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int lightRaw = analogRead(LDR_PIN);
  int pwmOut = MIN_PWM;
  if (lightRaw < DARK_THRESHOLD) {
    pwmOut = map(lightRaw, 0, DARK_THRESHOLD, 255, MIN_PWM);
    pwmOut = constrain(pwmOut, MIN_PWM, 255);
  }
  analogWrite(LED_PIN, pwmOut);
  Serial.print("ADC=");
  Serial.print(lightRaw);
  Serial.print(" | PWM=");
  Serial.print(pwmOut);
  Serial.println(" | MODE=ACTIVE");
}`;

  const result = validateModifiedLampCode(solvedCode);
  assert.equal(result.passed, true);
  assert.equal(result.parsedThreshold, 620);
  assert.equal(result.parsedMinPwm, 35);
  assert.equal(result.usesSerialPrint, true);
});

test('rubric total calculates score and percentage accurately', () => {
  const tally = calculateRubricTotal({
    circuit: 4,
    code: 3,
    testing: 4,
    reflection: 3,
  });
  assert.equal(tally.total, 14);
  assert.equal(tally.max, 16);
  assert.equal(tally.percent, 88);
});
