import test from 'node:test';
import assert from 'node:assert/strict';
import {
  EMERGENCY_BRAKE_DISTANCE_CM,
  L298N_DARLINGTON_DROP_V,
  simulateRoboticsHBridge,
} from './roboticsHBridgeSim.ts';

test('L298N models ~2.0V Darlington voltage drop from 7.4V 2S LiPo and cruises smoothly', () => {
  const res = simulateRoboticsHBridge({
    batteryVoltageV: 7.4,
    pwmDuty: 204,
    obstacleFrontCm: 80,
    leftClearanceCm: 90,
    rightClearanceCm: 90,
    ambientTempC: 35,
    commonGndConnected: true,
    motorPoweredFromUno5v: false,
  });

  assert.equal(res.driveState, 'CRUISE_FORWARD');
  assert.equal(res.darlingtonDropV, L298N_DARLINGTON_DROP_V);
  assert.equal(res.motorRailAfterDropV, 5.4);
  assert.equal(res.dutyCyclePct, 80);
  assert.ok(res.effectiveMotorVoltageV > 4.2 && res.effectiveMotorVoltageV < 4.4);
  assert.equal(res.safetyViolation, null);
  assert.ok(res.serialTelemetry.includes('MODE=CRUISE'));
});

test('Obstacle < 25 cm triggers emergency brake and SG90 servo evasion scan', () => {
  const resLeft = simulateRoboticsHBridge({
    batteryVoltageV: 7.4,
    pwmDuty: 200,
    obstacleFrontCm: EMERGENCY_BRAKE_DISTANCE_CM - 7,
    leftClearanceCm: 95,
    rightClearanceCm: 30,
    ambientTempC: 30,
    commonGndConnected: true,
    motorPoweredFromUno5v: false,
  });
  assert.equal(resLeft.driveState, 'SERVO_SCAN_EVADE');
  assert.equal(resLeft.evadeDirection, 'TURN_LEFT');
  assert.equal(resLeft.servoAngleDeg, 150);

  const boxedIn = simulateRoboticsHBridge({
    batteryVoltageV: 7.4,
    pwmDuty: 200,
    obstacleFrontCm: 14,
    leftClearanceCm: 15,
    rightClearanceCm: 12,
    ambientTempC: 30,
    commonGndConnected: true,
    motorPoweredFromUno5v: false,
  });
  assert.equal(boxedIn.driveState, 'EMERGENCY_BRAKE');
  assert.equal(boxedIn.evadeDirection, 'REVERSE_HALT');
  assert.equal(boxedIn.leftPwm, 0);
});

test('Common-GND missing, Uno 5V motor brownout, and undervoltage faults enforce ISOLATED_POWER', () => {
  const brownout = simulateRoboticsHBridge({
    batteryVoltageV: 7.4,
    pwmDuty: 180,
    obstacleFrontCm: 80,
    leftClearanceCm: 80,
    rightClearanceCm: 80,
    ambientTempC: 30,
    commonGndConnected: true,
    motorPoweredFromUno5v: true,
  });
  assert.equal(brownout.driveState, 'FAULT_UNO_BROWNOUT');
  assert.equal(brownout.unoResetting, true);
  assert.equal(brownout.safetyViolation?.ruleTag, 'ISOLATED_POWER');

  const noGnd = simulateRoboticsHBridge({
    batteryVoltageV: 7.4,
    pwmDuty: 180,
    obstacleFrontCm: 80,
    leftClearanceCm: 80,
    rightClearanceCm: 80,
    ambientTempC: 30,
    commonGndConnected: false,
    motorPoweredFromUno5v: false,
  });
  assert.equal(noGnd.driveState, 'FAULT_FLOATING_GND');
  assert.equal(noGnd.safetyViolation?.ruleTag, 'ISOLATED_POWER');

  const lowBat = simulateRoboticsHBridge({
    batteryVoltageV: 5.8,
    pwmDuty: 200,
    obstacleFrontCm: 80,
    leftClearanceCm: 80,
    rightClearanceCm: 80,
    ambientTempC: 30,
    commonGndConnected: true,
    motorPoweredFromUno5v: false,
  });
  assert.equal(lowBat.driveState, 'FAULT_UNDERVOLTAGE');
  assert.equal(lowBat.motorRailAfterDropV, 3.8);
});
