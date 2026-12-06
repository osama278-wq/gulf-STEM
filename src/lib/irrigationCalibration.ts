/**
 * Smart Auto-Irrigation (flagship module) — calibration & control maths.
 * Mirrors the Arduino firmware exactly so the in-browser Calibration Lab
 * and the real board produce identical numbers.
 */

export const UNO_ADC_MAX = 1023;
export const UNO_VREF = 5.0;

/** Raw 10-bit reading → pin voltage (Uno, 5 V reference). */
export function adcToVoltage(raw: number, vref = UNO_VREF, adcMax = UNO_ADC_MAX): number {
  const r = clamp(Math.round(raw), 0, adcMax);
  return (r * vref) / adcMax;
}

/** Naive (wrong) mapping students try first: raw / 1023 × 100. */
export function naivePercent(raw: number, adcMax = UNO_ADC_MAX): number {
  return (clamp(raw, 0, adcMax) / adcMax) * 100;
}

/**
 * Two-point calibration for a capacitive sensor (output FALLS as soil gets wetter):
 *   moisture% = (DRY − raw) / (DRY − WET) × 100, clamped to 0–100.
 */
export function moisturePercent(raw: number, dryAdc: number, wetAdc: number): number {
  if (dryAdc === wetAdc) return 0;
  const pct = ((dryAdc - raw) * 100) / (dryAdc - wetAdc);
  return clamp(pct, 0, 100);
}

/** Arduino map() equivalent: integer maths, truncation toward zero, then constrain. */
export function arduinoMapPercent(raw: number, dryAdc: number, wetAdc: number): number {
  if (dryAdc === wetAdc) return 0;
  const mapped = Math.trunc(((raw - dryAdc) * (100 - 0)) / (wetAdc - dryAdc) + 0);
  return clamp(mapped, 0, 100);
}

export interface PumpInputs {
  pumpOn: boolean;
  moisturePct: number;
  lowPct: number;
  highPct: number;
  tempC: number | null;
  reservoirOk: boolean;
  msSincePumpStart: number;
  msSincePumpStop: number | null; // null = never ran since boot
  heatLockoutC?: number;
  criticalPct?: number;
  maxPumpMs?: number;
  soakMs?: number;
}

export type PumpReason =
  | 'HOLD'
  | 'BELOW_LOW'
  | 'CRITICAL_DRY'
  | 'TARGET_REACHED'
  | 'MAX_RUNTIME'
  | 'RESERVOIR_EMPTY'
  | 'SOAKING'
  | 'HEAT_LOCKOUT';

export interface PumpDecision {
  pumpOn: boolean;
  reason: PumpReason;
}

/** Same decision tree as autoControl() + safetyLayer() in the firmware. */
export function decidePump(i: PumpInputs): PumpDecision {
  const heatLockoutC = i.heatLockoutC ?? 40;
  const criticalPct = i.criticalPct ?? 20;
  const maxPumpMs = i.maxPumpMs ?? 20000;
  const soakMs = i.soakMs ?? 60000;

  if (i.pumpOn) {
    if (!i.reservoirOk) return { pumpOn: false, reason: 'RESERVOIR_EMPTY' };
    if (i.msSincePumpStart >= maxPumpMs) return { pumpOn: false, reason: 'MAX_RUNTIME' };
    if (i.moisturePct >= i.highPct) return { pumpOn: false, reason: 'TARGET_REACHED' };
    return { pumpOn: true, reason: 'HOLD' };
  }

  if (i.moisturePct >= i.lowPct) return { pumpOn: false, reason: 'HOLD' };
  if (!i.reservoirOk) return { pumpOn: false, reason: 'RESERVOIR_EMPTY' };
  if (i.msSincePumpStop !== null && i.msSincePumpStop < soakMs) {
    return { pumpOn: false, reason: 'SOAKING' };
  }
  const critical = i.moisturePct < criticalPct;
  const tooHot = i.tempC !== null && i.tempC >= heatLockoutC;
  if (tooHot && !critical) return { pumpOn: false, reason: 'HEAT_LOCKOUT' };
  return { pumpOn: true, reason: critical ? 'CRITICAL_DRY' : 'BELOW_LOW' };
}

/** Litres pumped for a given on-time and pump flow rate (L/min). */
export function litresPumped(onSeconds: number, flowLpm: number): number {
  return (Math.max(0, onSeconds) * Math.max(0, flowLpm)) / 60;
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, v));
}
