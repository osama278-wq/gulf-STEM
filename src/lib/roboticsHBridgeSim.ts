/**
 * Track 2 Pure Simulation Engine: Obstacle-Avoiding Rover & L298N Motor Isolation Lab.
 * Models Arduino Uno R3 (5V TTL) + L298N H-Bridge (~2.0V Darlington drop) +
 * 7.4V 2S LiPo isolated supply + HC-SR04 ultrasonic sensor + SG90 servo scanner.
 */
import type { BilingualText, EncyclopediaRuleTag } from '../types';
import { speedOfSound } from './labSafety';

export const L298N_DARLINGTON_DROP_V = 2.0;
export const EMERGENCY_BRAKE_DISTANCE_CM = 25;
export const MIN_MOTOR_DRIVE_V = 4.4;

export type RoverDriveState =
  | 'CRUISE_FORWARD'
  | 'EMERGENCY_BRAKE'
  | 'SERVO_SCAN_EVADE'
  | 'IDLE'
  | 'FAULT_FLOATING_GND'
  | 'FAULT_UNO_BROWNOUT'
  | 'FAULT_UNDERVOLTAGE';

export interface RoboticsHBridgeInput {
  batteryVoltageV: number; // 4.5 - 9.0V (nominal 7.4V 2S LiPo)
  pwmDuty: number; // 0 - 255
  obstacleFrontCm: number; // 5 - 150 cm
  leftClearanceCm: number; // 5 - 150 cm
  rightClearanceCm: number; // 5 - 150 cm
  ambientTempC: number; // 20 - 50 C (Gulf ambient affects HC-SR04 speed of sound)
  commonGndConnected: boolean;
  motorPoweredFromUno5v: boolean;
}

export interface RoboticsHBridgeResult {
  driveState: RoverDriveState;
  batteryVoltageV: number;
  darlingtonDropV: number;
  motorRailAfterDropV: number;
  effectiveMotorVoltageV: number;
  dutyCyclePct: number;
  leftPwm: number;
  rightPwm: number;
  motorRpmEstimate: number;
  servoAngleDeg: number; // 90 = center, 150 = scan left, 30 = scan right
  evadeDirection: 'NONE' | 'TURN_LEFT' | 'TURN_RIGHT' | 'REVERSE_HALT';
  echoPulseUs: number;
  speedOfSoundMs: number;
  unoResetting: boolean;
  safetyViolation: {
    ruleTag: EncyclopediaRuleTag;
    message: BilingualText;
  } | null;
  serialTelemetry: string;
}

export function simulateRoboticsHBridge(
  input: RoboticsHBridgeInput,
): RoboticsHBridgeResult {
  const batteryVoltageV = Number(
    Math.min(12.0, Math.max(4.0, input.batteryVoltageV)).toFixed(2),
  );
  const pwmDuty = Math.round(Math.min(255, Math.max(0, input.pwmDuty)));
  const obstacleFrontCm = Math.round(Math.min(200, Math.max(4, input.obstacleFrontCm)));
  const leftClearanceCm = Math.round(Math.min(200, Math.max(4, input.leftClearanceCm)));
  const rightClearanceCm = Math.round(Math.min(200, Math.max(4, input.rightClearanceCm)));
  const ambientTempC = Math.min(55, Math.max(15, input.ambientTempC));

  const soundSpeed = Number(speedOfSound(ambientTempC).toFixed(1));
  const echoPulseUs = Math.round(((obstacleFrontCm / 100) * 2 * 1_000_000) / soundSpeed);

  const darlingtonDropV = L298N_DARLINGTON_DROP_V;
  const supplySourceV = input.motorPoweredFromUno5v ? 5.0 : batteryVoltageV;
  const motorRailAfterDropV = Number(
    Math.max(0, supplySourceV - darlingtonDropV).toFixed(2),
  );

  // Check Golden Electrical Safety Rules before energizing motors
  if (input.motorPoweredFromUno5v) {
    return {
      driveState: 'FAULT_UNO_BROWNOUT',
      batteryVoltageV,
      darlingtonDropV,
      motorRailAfterDropV,
      effectiveMotorVoltageV: 0,
      dutyCyclePct: 0,
      leftPwm: 0,
      rightPwm: 0,
      motorRpmEstimate: 0,
      servoAngleDeg: 90,
      evadeDirection: 'NONE',
      echoPulseUs,
      speedOfSoundMs: soundSpeed,
      unoResetting: true,
      safetyViolation: {
        ruleTag: 'ISOLATED_POWER',
        message: {
          en: 'BROWNOUT FAULT: Never power L298N motors from Arduino Uno 5V pin! Stall current (>1A) trips the 500 mA USB fuse and resets ATmega328P. Use an isolated 7.4V 2S LiPo pack.',
          ar: 'عطل هبوط جهد (Brownout): لا تغذِّ محركات L298N من منفذ 5V في Arduino Uno أبداً! تيار البدء (>1A) يفصل الحماية ويعيد تشغيل المعالج. استخدم بطارية 7.4V 2S LiPo معزولة.',
        },
      },
      serialTelemetry: `ERR=UNO_BROWNOUT | V_RAIL=5.0V | I_STALL>1000mA | MODE=HALT`,
    };
  }

  if (!input.commonGndConnected) {
    return {
      driveState: 'FAULT_FLOATING_GND',
      batteryVoltageV,
      darlingtonDropV,
      motorRailAfterDropV,
      effectiveMotorVoltageV: 0,
      dutyCyclePct: 0,
      leftPwm: 0,
      rightPwm: 0,
      motorRpmEstimate: 0,
      servoAngleDeg: 90,
      evadeDirection: 'NONE',
      echoPulseUs,
      speedOfSoundMs: soundSpeed,
      unoResetting: false,
      safetyViolation: {
        ruleTag: 'ISOLATED_POWER',
        message: {
          en: 'FLOATING REFERENCE FAULT: Missing Common GND wire between Arduino Uno GND and L298N GND! IN1–IN4 logic signals have no return reference path.',
          ar: 'عطل مرجع عائم: سلك GND المشترك مفقود بين Arduino Uno ومشغّل L298N! لا تستطيع إشارات IN1–IN4 القراءة دون خط أرضي مشترك.',
        },
      },
      serialTelemetry: `ERR=MISSING_COMMON_GND | V_BAT=${batteryVoltageV.toFixed(1)}V | MODE=FLOATING`,
    };
  }

  if (motorRailAfterDropV < MIN_MOTOR_DRIVE_V && pwmDuty > 0) {
    return {
      driveState: 'FAULT_UNDERVOLTAGE',
      batteryVoltageV,
      darlingtonDropV,
      motorRailAfterDropV,
      effectiveMotorVoltageV: Number(((motorRailAfterDropV * pwmDuty) / 255).toFixed(2)),
      dutyCyclePct: Math.round((pwmDuty / 255) * 100),
      leftPwm: 0,
      rightPwm: 0,
      motorRpmEstimate: 0,
      servoAngleDeg: 90,
      evadeDirection: 'NONE',
      echoPulseUs,
      speedOfSoundMs: soundSpeed,
      unoResetting: false,
      safetyViolation: {
        ruleTag: 'ISOLATED_POWER',
        message: {
          en: `L298N UNDERVOLTAGE: ${batteryVoltageV.toFixed(1)}V − 2.0V Darlington drop leaves only ${motorRailAfterDropV.toFixed(2)}V (< ${MIN_MOTOR_DRIVE_V}V needed to overcome gearmotor stall). Supply ≥ 7.4V.`,
          ar: `انخفاض جهد L298N: طرح هبوط Darlington (2.0V) من ${batteryVoltageV.toFixed(1)}V يبقي ${motorRailAfterDropV.toFixed(2)}V فقط (أقل من ${MIN_MOTOR_DRIVE_V}V اللازمة لعزم المحركات). استخدم ≥ 7.4V.`,
        },
      },
      serialTelemetry: `WARN=L298N_UNDERVOLT | V_BAT=${batteryVoltageV.toFixed(1)}V | V_MOT=${motorRailAfterDropV.toFixed(2)}V | MODE=STALL`,
    };
  }

  if (pwmDuty === 0) {
    return {
      driveState: 'IDLE',
      batteryVoltageV,
      darlingtonDropV,
      motorRailAfterDropV,
      effectiveMotorVoltageV: 0,
      dutyCyclePct: 0,
      leftPwm: 0,
      rightPwm: 0,
      motorRpmEstimate: 0,
      servoAngleDeg: 90,
      evadeDirection: 'NONE',
      echoPulseUs,
      speedOfSoundMs: soundSpeed,
      unoResetting: false,
      safetyViolation: null,
      serialTelemetry: `DIST=${obstacleFrontCm}cm | PWM=0 | V_MOT=0.00V | SERVO=90deg | MODE=IDLE`,
    };
  }

  // Deterministic <25 cm emergency braking & SG90 servo scan state machine
  if (obstacleFrontCm < EMERGENCY_BRAKE_DISTANCE_CM) {
    const canGoLeft = leftClearanceCm >= EMERGENCY_BRAKE_DISTANCE_CM;
    const canGoRight = rightClearanceCm >= EMERGENCY_BRAKE_DISTANCE_CM;
    let evadeDirection: RoboticsHBridgeResult['evadeDirection'] = 'REVERSE_HALT';
    let servoAngleDeg = 90;
    let driveState: RoverDriveState = 'EMERGENCY_BRAKE';
    let leftPwm = 0;
    let rightPwm = 0;

    if (canGoLeft && leftClearanceCm >= rightClearanceCm) {
      evadeDirection = 'TURN_LEFT';
      servoAngleDeg = 150;
      driveState = 'SERVO_SCAN_EVADE';
      leftPwm = Math.round(pwmDuty * 0.65);
      rightPwm = Math.round(pwmDuty * 0.65);
    } else if (canGoRight) {
      evadeDirection = 'TURN_RIGHT';
      servoAngleDeg = 30;
      driveState = 'SERVO_SCAN_EVADE';
      leftPwm = Math.round(pwmDuty * 0.65);
      rightPwm = Math.round(pwmDuty * 0.65);
    }

    const effPwm = Math.max(leftPwm, rightPwm);
    const effectiveMotorVoltageV = Number(((motorRailAfterDropV * effPwm) / 255).toFixed(2));
    const motorRpmEstimate = Math.round((effectiveMotorVoltageV / 6.0) * 180);

    return {
      driveState,
      batteryVoltageV,
      darlingtonDropV,
      motorRailAfterDropV,
      effectiveMotorVoltageV,
      dutyCyclePct: Math.round((effPwm / 255) * 100),
      leftPwm,
      rightPwm,
      motorRpmEstimate,
      servoAngleDeg,
      evadeDirection,
      echoPulseUs,
      speedOfSoundMs: soundSpeed,
      unoResetting: false,
      safetyViolation: null,
      serialTelemetry: `DIST=${obstacleFrontCm}cm | PWM=${effPwm} | V_MOT=${effectiveMotorVoltageV.toFixed(2)}V | SERVO=${servoAngleDeg}deg | MODE=${evadeDirection}`,
    };
  }

  const effectiveMotorVoltageV = Number(((motorRailAfterDropV * pwmDuty) / 255).toFixed(2));
  const dutyCyclePct = Math.round((pwmDuty / 255) * 100);
  const motorRpmEstimate = Math.round((effectiveMotorVoltageV / 6.0) * 200);

  return {
    driveState: 'CRUISE_FORWARD',
    batteryVoltageV,
    darlingtonDropV,
    motorRailAfterDropV,
    effectiveMotorVoltageV,
    dutyCyclePct,
    leftPwm: pwmDuty,
    rightPwm: pwmDuty,
    motorRpmEstimate,
    servoAngleDeg: 90,
    evadeDirection: 'NONE',
    echoPulseUs,
    speedOfSoundMs: soundSpeed,
    unoResetting: false,
    safetyViolation: null,
    serialTelemetry: `DIST=${obstacleFrontCm}cm | PWM=${pwmDuty} | V_MOT=${effectiveMotorVoltageV.toFixed(2)}V | SERVO=90deg | MODE=CRUISE`,
  };
}

export const TRACK2_ROVER_SKETCH = `// Track 2: Obstacle-Avoiding Rover (Arduino Uno 5V + L298N + 7.4V Isolated Pack)
// Golden Rule: Power L298N 12V terminal from 7.4V 2S LiPo & share Common GND with Uno!
#include <Servo.h>

const int ENA = 5, IN1 = 4, IN2 = 6;
const int ENB = 9, IN3 = 10, IN4 = 11;
const int TRIG_PIN = 7, ECHO_PIN = 8, SERVO_PIN = 3;
const int BRAKE_LIMIT_CM = 25;
const int CRUISE_PWM = 185;

Servo scanner;

int measureDistanceCm() {
  digitalWrite(TRIG_PIN, LOW); delayMicroseconds(2);
  digitalWrite(TRIG_PIN, HIGH); delayMicroseconds(10);
  digitalWrite(TRIG_PIN, LOW);
  unsigned long us = pulseIn(ECHO_PIN, HIGH, 20000UL);
  return (us == 0) ? 150 : (int)((us * 0.0343f) / 2.0f);
}

void driveMotors(int lPwm, int rPwm, bool revLeft, bool revRight) {
  digitalWrite(IN1, revLeft ? LOW : HIGH);  digitalWrite(IN2, revLeft ? HIGH : LOW);
  digitalWrite(IN3, revRight ? LOW : HIGH); digitalWrite(IN4, revRight ? HIGH : LOW);
  analogWrite(ENA, constrain(lPwm, 0, 255));
  analogWrite(ENB, constrain(rPwm, 0, 255));
}

void setup() {
  Serial.begin(115200);
  int pins[] = {ENA, IN1, IN2, ENB, IN3, IN4, TRIG_PIN};
  for (int p : pins) pinMode(p, OUTPUT);
  pinMode(ECHO_PIN, INPUT);
  scanner.attach(SERVO_PIN);
  scanner.write(90);
}

void loop() {
  int frontCm = measureDistanceCm();
  if (frontCm < BRAKE_LIMIT_CM) {
    driveMotors(0, 0, false, false);
    scanner.write(150); delay(250); int leftCm = measureDistanceCm();
    scanner.write(30);  delay(250); int rightCm = measureDistanceCm();
    scanner.write(90);
    Serial.print("DIST="); Serial.print(frontCm);
    Serial.println(leftCm >= rightCm ? " | MODE=TURN_LEFT" : " | MODE=TURN_RIGHT");
    driveMotors(130, 130, leftCm >= rightCm, leftCm < rightCm);
    delay(320);
  } else {
    driveMotors(CRUISE_PWM, CRUISE_PWM, false, false);
    Serial.print("DIST="); Serial.print(frontCm);
    Serial.println(" | MODE=CRUISE");
  }
  delay(80);
}`;
