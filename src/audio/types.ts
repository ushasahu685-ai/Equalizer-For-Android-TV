/**
 * True Theater EQ - Audio System Type Definitions
 * Developed by Raj Parwar
 * Includes full 13.1 Channel Cinema Speaker Configuration and Zero-Lag Background Media Engine.
 */

export type EQBandMode = '10-band' | '15-band' | '31-band' | 'parametric';

export interface EQBand {
  frequency: number;
  label: string;
  gain: number; // -12 to +12 dB
  q?: number;
}

// Full 13.1 Channel Cinema Configuration (13 Satellite Speakers + 1 LFE Subwoofer)
export type SpeakerChannelId =
  | 'FL'  // Front Left
  | 'C'   // Center
  | 'FR'  // Front Right
  | 'WL'  // Front Wide Left
  | 'WR'  // Front Wide Right
  | 'SL'  // Surround Left
  | 'SR'  // Surround Right
  | 'SBL' // Surround Back Left
  | 'SBR' // Surround Back Right
  | 'TFL' // Top Front Left (Height Atmos 1)
  | 'TFR' // Top Front Right (Height Atmos 1)
  | 'TRL' // Top Rear Left (Height Surround 2)
  | 'TRR' // Top Rear Right (Height Surround 2)
  | 'TS'  // Top Surround / Voice of God (Ceiling Zenith)
  | 'LFE'; // Low Frequency Effects / Subwoofer (.1)

export interface SpeakerChannelConfig {
  id: SpeakerChannelId;
  name: string;
  level: number; // -12 to +12 dB
  delay: number; // 0 to 50 ms
  phaseInvert: boolean; // 0 or 180 degrees
  distance: number; // 0.5 to 10.0 meters
  muted: boolean;
}

export type CinemaRoomType =
  | 'imax_auditorium'
  | 'dolby_theater'
  | 'classic_cinema'
  | 'screening_room'
  | 'grand_hall'
  | 'amphitheater';

export interface CinemaEchoConfig {
  enabled: boolean;
  roomType: CinemaRoomType;
  roomSize: number; // 200 to 2500 m³
  earlyReflectionsLevel: number; // 0 to 100 %
  echoDelay: number; // 10 to 400 ms
  reverbDecayTime: number; // 0.3 to 6.0 seconds
  diffusion: number; // 0 to 100 %
  hfDamping: number; // 1000 to 16000 Hz
  lowCut: number; // 20 to 500 Hz
  highCut: number; // 2000 to 20000 Hz
  wetDryMix: number; // 0 to 100 %
  preDelay: number; // 0 to 120 ms
  spatialEchoSpread: number; // 0 to 100 %
  wallAbsorption: number; // 10 to 90 %
}

export interface SpatialAudioConfig {
  enabled: boolean;
  virtualizationLayout: 'stereo' | '2.1' | '5.1' | '7.1' | '7.1.4' | '13.1';
  surroundImmersion: number; // 0 to 100 %
  dialogueEnhanceLevel: number; // 0 to 100 %
  heightVirtualization: number; // 0 to 100 %
  soundstageWidth: number; // 0 to 200 %
  listenerDistance: number; // 1 to 5 meters
  wideChannelSpread?: number; // 0 to 100 % (Width extension)
  voiceOfGodZenith?: number; // 0 to 100 % (Overhead center)
}

export interface BassManagementConfig {
  enabled: boolean;
  crossoverFrequency: number; // 40 to 200 Hz
  subBassBoost: number; // 0 to 12 dB
  subHarmonicSynthesis: number; // 0 to 100 % (psychoacoustic bass harmonics)
  dynamicBassLimiter: number; // 0 to 100 %
  lfeTrim: number; // -12 to +6 dB
}

export interface AudioOutputConfig {
  deviceType: 'tv_speakers' | 'soundbar_arc' | 'av_receiver' | 'headphones' | 'bluetooth_ldac' | 'usb_dac';
  latencyCompensation: number; // 0 to 200 ms
  nightModeCompression: number; // 0 to 100 %
  bitPerfectMode: boolean;
  outputVolume: number; // 0 to 100 %
  stereoBalance: number; // -100 to +100 %
}

export interface BackgroundEngineConfig {
  zeroLagMode: boolean; // Stops canvas loops and heavy FFT in background so YouTube / music players run at full 60-120fps with zero stutter
  autoSleepCanvasWhenHidden: boolean;
  audioFocusPriority: 'high' | 'coexist' | 'background';
  bufferSizeOptimization: number; // 0 to 100 %
}

export interface AudioEngineState {
  appName: string;
  developerCredit: string;
  poweredOn: boolean;
  theaterMode: boolean;
  masterBypass: boolean;
  currentPresetId: string;
  preampGain: number; // -12 to +12 dB
  bassTone: number; // -12 to +12 dB
  midTone: number; // -12 to +12 dB
  trebleTone: number; // -12 to +12 dB
  stereoWidth: number; // 0 to 200 %
  stereoBalance: number; // -100 to +100 %
  eqMode: EQBandMode;
  eqBands: Record<number, number>; // frequency in Hz -> gain in dB
  echo: CinemaEchoConfig;
  spatial: SpatialAudioConfig;
  bass: BassManagementConfig;
  speakers: Record<SpeakerChannelId, SpeakerChannelConfig>;
  output: AudioOutputConfig;
  backgroundEngine: BackgroundEngineConfig;
}

export interface TheaterPreset {
  id: string;
  name: string;
  category: string;
  description: string;
  isCustom?: boolean;
  createdAt?: string;
  state: Partial<AudioEngineState>;
}

export type CalibrationSignalType =
  | 'pink_noise'
  | 'white_noise'
  | 'sine_sweep'
  | 'reference_1khz'
  | 'channel_voice';
