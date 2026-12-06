import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateHvacThermalSavings,
  computeHeatIndexC,
  evaluateHvacController,
  validateHvacMathAnswers,
} from './hvacSim';

test('heat index increases with Gulf humidity and DHT11 failure triggers above 50C while DHT22 stays valid', () => {
  const hiHotHumid = computeHeatIndexC(38, 65);
  assert.ok(hiHotHumid > 50, `Expected oppressive heat index > 50C, got ${hiHotHumid}`);

  const extreme = evaluateHvacController({
    tempC: 52.0,
    humidityPct: 45,
    pirOccupied: true,
    doorClosed: true,
    unoccupiedElapsedSec: 0,
    doorOpenElapsedSec: 0,
  });
  assert.equal(extreme.dht11Failed, true);
  assert.equal(extreme.dht22Valid, true);
});

test('non-blocking 2-minute (120s) setback timer transitions COOLING_COMFORT -> SETBACK_COUNTDOWN -> ECO_SETBACK', () => {
  const occupied = evaluateHvacController({
    tempC: 25.0,
    humidityPct: 50,
    pirOccupied: true,
    doorClosed: true,
    unoccupiedElapsedSec: 0,
    doorOpenElapsedSec: 0,
  });
  assert.equal(occupied.mode, 'COOLING_COMFORT');
  assert.equal(occupied.compressorActive, true);
  assert.equal(occupied.targetSetpointC, 23.0);

  const countdown = evaluateHvacController({
    tempC: 25.0,
    humidityPct: 50,
    pirOccupied: false,
    doorClosed: true,
    unoccupiedElapsedSec: 75,
    doorOpenElapsedSec: 0,
  });
  assert.equal(countdown.mode, 'SETBACK_COUNTDOWN');
  assert.equal(countdown.setbackRemainingSec, 45);
  assert.equal(countdown.compressorActive, true);

  const eco = evaluateHvacController({
    tempC: 25.0,
    humidityPct: 50,
    pirOccupied: false,
    doorClosed: true,
    unoccupiedElapsedSec: 120,
    doorOpenElapsedSec: 0,
  });
  assert.equal(eco.mode, 'ECO_SETBACK');
  assert.equal(eco.targetSetpointC, 27.0);
  assert.equal(eco.compressorActive, false);
  assert.equal(eco.setbackRemainingSec, 0);
});

test('door reed switch (GPIO32 INPUT_PULLUP) pauses AC cooling after 30s grace window', () => {
  const openLong = evaluateHvacController({
    tempC: 26.5,
    humidityPct: 55,
    pirOccupied: true,
    doorClosed: false,
    unoccupiedElapsedSec: 0,
    doorOpenElapsedSec: 35,
  });
  assert.equal(openLong.doorPinLogic, 'HIGH (OPEN)');
  assert.equal(openLong.mode, 'DOOR_OPEN_PAUSE');
  assert.equal(openLong.compressorActive, false);
  assert.ok(openLong.oledLines.some((line) => line.includes('DOOR')));
});

test('Gulf classroom thermal energy calculation and 3-question validator match exact values', () => {
  const calc = calculateHvacThermalSavings({
    acPowerKw: 3.5,
    cop: 3.0,
    setbackReductionPct: 50,
    emptyHoursPerDay: 4.0,
    classroomsCount: 24,
    schoolDaysPerMonth: 22,
  });
  assert.equal(calc.coolingCapacityKw, 10.5);
  assert.equal(calc.dailyKwhPerRoom, 7.0);
  assert.equal(calc.dailyKwhSchool, 168);
  assert.equal(calc.monthlyKwhSchool, 3696);

  const valid = validateHvacMathAnswers({
    q1RoomDailyKwh: '7.0',
    q2SchoolDailyKwh: '168',
    q3MonthlyKwh: '3696',
  });
  assert.equal(valid.allCorrect, true);
  assert.equal(valid.score, 3);

  const partial = validateHvacMathAnswers({
    q1RoomDailyKwh: '7',
    q2SchoolDailyKwh: '100',
    q3MonthlyKwh: '3696',
  });
  assert.equal(partial.score, 2);
  assert.equal(partial.allCorrect, false);
});

test('live fault injection reproduces DHT22 NaN, floating reed EMI, blocking delay, and blank 0x3C OLED', () => {
  const base = {
    tempC: 26.0,
    humidityPct: 50,
    pirOccupied: true,
    doorClosed: true,
    unoccupiedElapsedSec: 0,
    doorOpenElapsedSec: 0,
  };

  const nanFault = evaluateHvacController({ ...base, injectedFault: 'fault-dht-nan' });
  assert.equal(nanFault.compressorActive, false);
  assert.ok(nanFault.oledLines[0].includes('nan'));
  assert.ok(nanFault.serialLine.includes('10kOhm'));

  const reedFault = evaluateHvacController({ ...base, injectedFault: 'fault-floating-reed' });
  assert.equal(reedFault.mode, 'DOOR_OPEN_PAUSE');
  assert.ok(reedFault.serialLine.includes('INPUT_PULLUP'));

  const delayFault = evaluateHvacController({ ...base, injectedFault: 'fault-blocking-delay' });
  assert.ok(delayFault.oledLines[0].includes('FROZEN'));
  assert.ok(delayFault.serialLine.includes('delay(120000)'));

  const oledFault = evaluateHvacController({ ...base, injectedFault: 'fault-oled-i2c' });
  assert.equal(oledFault.oledOnline, false);
  assert.ok(oledFault.serialLine.includes('0x3C'));
});

