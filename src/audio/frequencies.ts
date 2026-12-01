/**
 * Frequency definitions and band mappings for IMMERSIVE THEATER EQ
 */
import { EQBand, EQBandMode } from './types';

// The exact 31 ISO standard 1/3-octave frequency bands required
export const BANDS_31_HZ: number[] = [
  20, 25, 31.5, 40, 50, 63, 80, 100, 125, 160, 200, 250, 315, 400, 500,
  630, 800, 1000, 1250, 1600, 2000, 2500, 3150, 4000, 5000, 6300, 8000,
  10000, 12500, 16000, 20000
];

// Standard 2/3-octave 15 bands
export const BANDS_15_HZ: number[] = [
  25, 40, 63, 100, 160, 250, 400, 630, 1000, 1600, 2500, 4000, 6300, 10000, 16000
];

// Standard 1-octave 10 bands
export const BANDS_10_HZ: number[] = [
  31.5, 63, 125, 250, 500, 1000, 2000, 4000, 8000, 16000
];

// 5-band Parametric defaults (Sub, Low, Mid, Presence, Air)
export const BANDS_PARAMETRIC_HZ: number[] = [
  45, 180, 1200, 4500, 12000
];

export function formatFrequency(hz: number): string {
  if (hz >= 1000) {
    const khz = hz / 1000;
    return khz % 1 === 0 ? `${khz} kHz` : `${khz.toFixed(2).replace(/\.?0+$/, '')} kHz`;
  }
  return hz % 1 === 0 ? `${hz} Hz` : `${hz.toFixed(1)} Hz`;
}

export function getFrequenciesForMode(mode: EQBandMode): number[] {
  switch (mode) {
    case '10-band':
      return BANDS_10_HZ;
    case '15-band':
      return BANDS_15_HZ;
    case '31-band':
      return BANDS_31_HZ;
    case 'parametric':
      return BANDS_PARAMETRIC_HZ;
    default:
      return BANDS_31_HZ;
  }
}

export function getQFactorForMode(mode: EQBandMode): number {
  switch (mode) {
    case '31-band':
      return 4.318; // 1/3 octave
    case '15-band':
      return 2.145; // 2/3 octave
    case '10-band':
      return 1.414; // 1 octave
    case 'parametric':
      return 1.0;
    default:
      return 4.318;
  }
}

export function createDefaultBands(): Record<number, number> {
  const bands: Record<number, number> = {};
  for (const freq of BANDS_31_HZ) {
    bands[freq] = 0;
  }
  return bands;
}
