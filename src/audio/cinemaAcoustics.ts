/**
 * Cinema Acoustics & Echo Engine DSP Module
 * Procedural impulse response synthesis for authentic auditorium acoustic simulation.
 */
import { CinemaEchoConfig, CinemaRoomType } from './types';

export interface RoomProfile {
  name: string;
  description: string;
  defaultSize: number; // m³
  defaultDecay: number; // seconds
  defaultHfDamp: number; // Hz
  defaultDiffusion: number; // %
  defaultAbsorption: number; // %
  preDelay: number; // ms
}

export const CINEMA_ROOM_PROFILES: Record<CinemaRoomType, RoomProfile> = {
  imax_auditorium: {
    name: 'IMAX Auditorium',
    description: 'Massive geometric auditorium with steep stadium seating, colossal ceiling height, and powerful early specular reflections.',
    defaultSize: 2400,
    defaultDecay: 2.4,
    defaultHfDamp: 4800,
    defaultDiffusion: 85,
    defaultAbsorption: 30,
    preDelay: 32,
  },
  dolby_theater: {
    name: 'Dolby Atmos Cinema',
    description: 'Modern reference cinema acoustic design with heavy acoustic baffling, controlled reflections, and pinpoint spatial articulation.',
    defaultSize: 1200,
    defaultDecay: 1.3,
    defaultHfDamp: 7500,
    defaultDiffusion: 90,
    defaultAbsorption: 55,
    preDelay: 18,
  },
  classic_cinema: {
    name: 'Classic Movie Palace',
    description: 'Golden era cinema hall featuring velvet drapery, curved plaster proscenium, warm midrange resonance, and rich ambiance.',
    defaultSize: 1800,
    defaultDecay: 2.1,
    defaultHfDamp: 3600,
    defaultDiffusion: 75,
    defaultAbsorption: 40,
    preDelay: 25,
  },
  screening_room: {
    name: 'Director VIP Screening Room',
    description: 'Intimate studio environment with minimal reverberation, hyper-clean dialogue presence, and direct soundstage accuracy.',
    defaultSize: 350,
    defaultDecay: 0.6,
    defaultHfDamp: 10000,
    defaultDiffusion: 95,
    defaultAbsorption: 70,
    preDelay: 10,
  },
  grand_hall: {
    name: 'Grand Premiere Hall',
    description: 'Vast cinema amphitheater with cathedral-grade reverberation tail, ideal for epic symphonic film scores and fantasy blockbusters.',
    defaultSize: 3200,
    defaultDecay: 3.5,
    defaultHfDamp: 3200,
    defaultDiffusion: 70,
    defaultAbsorption: 25,
    preDelay: 45,
  },
  amphitheater: {
    name: 'Outdoor Cinema Amphitheater',
    description: 'Open-air cinema acoustics with wide lateral reflections, zero ceiling ceiling reflections, and distant boundary echoes.',
    defaultSize: 2800,
    defaultDecay: 1.8,
    defaultHfDamp: 5500,
    defaultDiffusion: 60,
    defaultAbsorption: 45,
    preDelay: 40,
  },
};

/**
 * Procedurally generates a true stereo impulse response modeling a cinema auditorium.
 * Incorporates:
 * - Room dimensions derived from volume (Length, Width, Height)
 * - Discrete early reflection clusters (front wall, sidewalls, ceiling, balcony, back row)
 * - Decaying diffuse reverberant tail with frequency-dependent air damping
 */
export function generateCinemaImpulseResponse(
  ctx: AudioContext,
  config: CinemaEchoConfig
): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const decayTime = Math.max(0.2, config.reverbDecayTime);
  const totalLength = Math.ceil(sampleRate * (decayTime + (config.preDelay / 1000) + 0.2));
  const buffer = ctx.createBuffer(2, totalLength, sampleRate);

  const leftChannel = buffer.getChannelData(0);
  const rightChannel = buffer.getChannelData(1);

  // Compute estimated room dimensions from volume (assuming standard cinema ratio L:2.5, W:1.6, H:1.0)
  const volume = config.roomSize;
  const unitH = Math.cbrt(volume / (2.5 * 1.6 * 1.0));
  const height = Math.max(5, unitH);
  const width = Math.max(8, unitH * 1.6);
  const length = Math.max(12, unitH * 2.5);

  const speedOfSound = 343; // m/s
  const preDelaySamples = Math.floor((config.preDelay / 1000) * sampleRate);

  // Early Reflections: 10 discrete auditorium surface reflections
  const earlyReflections = [
    { delay: (2 * height / speedOfSound), gain: 0.75, pan: -0.2 }, // Floor-ceiling bounce
    { delay: (width / speedOfSound), gain: 0.65, pan: -0.7 },      // Left wall
    { delay: (width * 1.05 / speedOfSound), gain: 0.62, pan: 0.7 }, // Right wall
    { delay: (length * 0.4 / speedOfSound), gain: 0.50, pan: -0.3 },// Mid proscenium
    { delay: (length * 0.45 / speedOfSound), gain: 0.48, pan: 0.35},// Mid proscenium R
    { delay: (length * 0.7 / speedOfSound), gain: 0.38, pan: 0.8 }, // Rear side wall
    { delay: (length * 0.75 / speedOfSound), gain: 0.35, pan: -0.8 },// Rear side wall L
    { delay: (length / speedOfSound), gain: 0.30, pan: 0.1 },       // Distant back wall
    { delay: (length * 1.15 / speedOfSound), gain: 0.22, pan: -0.4 },// Balcony undercut
    { delay: (length * 1.3 / speedOfSound), gain: 0.18, pan: 0.5 }, // Corner trap bounce
  ];

  const erGain = (config.earlyReflectionsLevel / 100);

  // Render early reflections
  for (const er of earlyReflections) {
    const sampleOffset = preDelaySamples + Math.floor(er.delay * sampleRate);
    if (sampleOffset < totalLength) {
      const leftWeight = er.gain * erGain * (1 - er.pan) * 0.5;
      const rightWeight = er.gain * erGain * (1 + er.pan) * 0.5;
      leftChannel[sampleOffset] += leftWeight;
      rightChannel[sampleOffset] += rightWeight;
    }
  }

  // Render Diffuse Reverberation Tail (Late Reflections)
  // Higher frequencies decay much faster in air (hfDamping parameter)
  const absorption = config.wallAbsorption / 100;
  const decayRate = -6.91 / decayTime; // ln(0.001) for RT60
  const hfFilterPole = Math.exp(-2 * Math.PI * (config.hfDamping / sampleRate));

  let prevLeftFilter = 0;
  let prevRightFilter = 0;

  for (let i = preDelaySamples; i < totalLength; i++) {
    const t = (i - preDelaySamples) / sampleRate;
    const envelope = Math.exp(decayRate * t * (1 + absorption * 0.3));

    // Gaussian noise for diffuse tail
    const rawNoiseL = (Math.random() * 2 - 1) * envelope;
    const rawNoiseR = (Math.random() * 2 - 1) * envelope;

    // Apply high-frequency air absorption filter (one-pole low-pass)
    prevLeftFilter = rawNoiseL * (1 - hfFilterPole) + prevLeftFilter * hfFilterPole;
    prevRightFilter = rawNoiseR * (1 - hfFilterPole) + prevRightFilter * hfFilterPole;

    // Spatial spread blend
    const spread = config.spatialEchoSpread / 100;
    const mid = (prevLeftFilter + prevRightFilter) * 0.5;
    const sideL = prevLeftFilter - mid;
    const sideR = prevRightFilter - mid;

    leftChannel[i] += mid + sideL * spread;
    rightChannel[i] += mid + sideR * spread;
  }

  // Normalize buffer to avoid clipping
  let peak = 0;
  for (let i = 0; i < totalLength; i++) {
    const absL = Math.abs(leftChannel[i]);
    const absR = Math.abs(rightChannel[i]);
    if (absL > peak) peak = absL;
    if (absR > peak) peak = absR;
  }

  if (peak > 0.0001) {
    const normFactor = 0.85 / peak;
    for (let i = 0; i < totalLength; i++) {
      leftChannel[i] *= normFactor;
      rightChannel[i] *= normFactor;
    }
  }

  return buffer;
}
