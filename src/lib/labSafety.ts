/**
 * Lab & Component Safety Encyclopedia — interactive checkers.
 * (1) 5 V → 3.3 V resistor-divider level-shift checker
 * (2) ESP32-WROOM-32E GPIO classifier (ADC1 vs ADC2 Wi-Fi rule, strapping, flash, input-only)
 */

export const ESP32_VDD = 3.3;
export const ESP32_ABS_MAX = 3.6;
/** ESP32 V_IH(min) = 0.75 × VDD */
export const ESP32_VIH_MIN = 0.75 * ESP32_VDD;

export type DividerVerdict = 'SAFE' | 'TOO_HIGH' | 'TOO_LOW_FOR_HIGH' | 'INVALID';

export interface DividerResult {
  vout: number;
  currentMa: number;
  verdict: DividerVerdict;
}

/**
 * Vin ──R1──┬── Vout (to ESP32 GPIO)
 *           R2
 *           GND
 * Vout = Vin × R2 / (R1 + R2)
 */
export function checkDivider(vin: number, r1Ohm: number, r2Ohm: number): DividerResult {
  if (!(vin > 0) || !(r1Ohm > 0) || !(r2Ohm > 0)) {
    return { vout: 0, currentMa: 0, verdict: 'INVALID' };
  }
  const vout = (vin * r2Ohm) / (r1Ohm + r2Ohm);
  const currentMa = (vin / (r1Ohm + r2Ohm)) * 1000;
  let verdict: DividerVerdict = 'SAFE';
  if (vout > ESP32_VDD + 0.05) verdict = 'TOO_HIGH';
  else if (vout < ESP32_VIH_MIN) verdict = 'TOO_LOW_FOR_HIGH';
  return { vout, currentMa, verdict };
}

export interface Esp32PinInfo {
  gpio: number;
  exists: boolean;
  adc: 'ADC1' | 'ADC2' | null;
  inputOnly: boolean;
  strapping: boolean;
  flash: boolean;
  uart0: boolean;
  /** Overall advice for an analog sensor while Wi-Fi is ON */
  analogWithWifi: 'OK' | 'BLOCKED' | 'NO_ADC';
  /** Overall advice as a general digital output */
  outputOk: boolean;
}

const ADC1 = [32, 33, 34, 35, 36, 39];
const ADC2 = [0, 2, 4, 12, 13, 14, 15, 25, 26, 27];
const INPUT_ONLY = [34, 35, 36, 39];
const STRAPPING = [0, 2, 5, 12, 15];
const FLASH = [6, 7, 8, 9, 10, 11];
const EXPOSED = [
  0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 21, 22, 23, 25, 26,
  27, 32, 33, 34, 35, 36, 39,
];

export const ESP32_EXPOSED_GPIOS = EXPOSED;

export function classifyEsp32Pin(gpio: number): Esp32PinInfo {
  const exists = EXPOSED.includes(gpio);
  const adc = ADC1.includes(gpio) ? 'ADC1' : ADC2.includes(gpio) ? 'ADC2' : null;
  const inputOnly = INPUT_ONLY.includes(gpio);
  const strapping = STRAPPING.includes(gpio);
  const flash = FLASH.includes(gpio);
  const uart0 = gpio === 1 || gpio === 3;
  return {
    gpio,
    exists,
    adc: exists ? adc : null,
    inputOnly,
    strapping,
    flash,
    uart0,
    analogWithWifi: !exists || adc === null ? 'NO_ADC' : adc === 'ADC1' ? 'OK' : 'BLOCKED',
    outputOk: exists && !inputOnly && !flash && !uart0,
  };
}

/** Speed of sound in air (m/s) — used by HC-SR04 cards: v ≈ 331.3 + 0.606·T */
export function speedOfSound(tempC: number): number {
  return 331.3 + 0.606 * tempC;
}
