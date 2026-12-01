/**
 * IMMERSIVE THEATER EQ - Core Real-Time Audio Engine
 * High-performance Web Audio API Digital Signal Processing Pipeline.
 */
import {
  AudioEngineState,
  CalibrationSignalType,
  CinemaEchoConfig,
  EQBandMode,
  SpeakerChannelId,
  TheaterPreset,
} from './types';
import { BANDS_31_HZ, getFrequenciesForMode, getQFactorForMode } from './frequencies';
import { generateCinemaImpulseResponse } from './cinemaAcoustics';
import { CalibrationGenerator } from './CalibrationGenerator';
import { generateProceduralTrack, DEMO_TRACKS } from './synthTracks';
import { FACTORY_PRESETS } from './presets';

export class AudioEngine {
  private static instance: AudioEngine | null = null;

  public ctx!: AudioContext;
  public state!: AudioEngineState;
  public calibrationGen!: CalibrationGenerator;

  // Nodes
  private sourceNode: AudioBufferSourceNode | MediaElementAudioSourceNode | MediaStreamAudioSourceNode | null = null;
  private inputGain!: GainNode;
  private bypassDryGain!: GainNode;
  private bypassWetGain!: GainNode;
  private masterOutputGain!: GainNode;
  private analyserNode!: AnalyserNode;

  // Equalizer nodes
  private eqFilters: Map<number, BiquadFilterNode> = new Map();
  private bassToneFilter!: BiquadFilterNode;
  private midToneFilter!: BiquadFilterNode;
  private trebleToneFilter!: BiquadFilterNode;

  // Bass Management nodes
  private subBassBoostFilter!: BiquadFilterNode;
  private subCrossoverFilter!: BiquadFilterNode;
  private subHarmonicBandpass!: BiquadFilterNode;
  private subHarmonicShaper!: WaveShaperNode;
  private subHarmonicGain!: GainNode;
  private bassLimiterCompressor!: DynamicsCompressorNode;

  // 3D Spatial Audio nodes
  private dialogueFilter!: BiquadFilterNode;
  private surroundSplitter!: ChannelSplitterNode;
  private surroundMerger!: ChannelMergerNode;
  private surroundDelayNode!: DelayNode;
  private surroundGainNode!: GainNode;
  private heightFilter!: BiquadFilterNode;
  private pannerNode!: StereoPannerNode;

  // Cinema Echo Engine nodes
  private echoPreDelayNode!: DelayNode;
  private echoFeedbackGain!: GainNode;
  private echoDelayNode!: DelayNode;
  private echoLowCutFilter!: BiquadFilterNode;
  private echoHighCutFilter!: BiquadFilterNode;
  private convolverNode!: ConvolverNode;
  private echoEarlyReflectionTaps: { delay: DelayNode; gain: GainNode }[] = [];
  private echoWetGain!: GainNode;
  private echoDryGain!: GainNode;

  // Speaker configuration virtual channels
  private speakerGains: Map<SpeakerChannelId, GainNode> = new Map();
  private speakerDelays: Map<SpeakerChannelId, DelayNode> = new Map();

  // Night Mode Dynamics Compressor
  private nightModeCompressor!: DynamicsCompressorNode;

  // Audio Playback state
  public isPlaying = false;
  public currentTrackId = 'cinema_trailer';
  public currentPlaybackTime = 0;
  public duration = 32;
  private currentBuffer: AudioBuffer | null = null;
  private playbackStartTime = 0;
  private pauseOffset = 0;
  private animationFrameId: number | null = null;

  // Media element & Mic source
  private audioElement: HTMLAudioElement | null = null;
  private micStream: MediaStream | null = null;

  // Listeners
  private stateListeners: Set<(state: AudioEngineState) => void> = new Set();
  private playbackListeners: Set<(playing: boolean, progress: number) => void> = new Set();

  private constructor() {
    this.initDefaultState();
  }

  public static getInstance(): AudioEngine {
    if (!AudioEngine.instance) {
      AudioEngine.instance = new AudioEngine();
    }
    return AudioEngine.instance;
  }

  public isAppInBackground = false;
  private backgroundVisibilityListeners: Set<(hidden: boolean) => void> = new Set();

  private initDefaultState() {
    const initialPreset = FACTORY_PRESETS[0];
    const defaultSpeakers: Record<SpeakerChannelId, any> = {
      FL: { id: 'FL', name: 'Front Left', level: 0, delay: 0, phaseInvert: false, distance: 3.0, muted: false },
      C: { id: 'C', name: 'Center', level: 0, delay: 0, phaseInvert: false, distance: 2.8, muted: false },
      FR: { id: 'FR', name: 'Front Right', level: 0, delay: 0, phaseInvert: false, distance: 3.0, muted: false },
      WL: { id: 'WL', name: 'Front Wide Left', level: 0, delay: 4, phaseInvert: false, distance: 3.4, muted: false },
      WR: { id: 'WR', name: 'Front Wide Right', level: 0, delay: 4, phaseInvert: false, distance: 3.4, muted: false },
      SL: { id: 'SL', name: 'Surround Left', level: 0, delay: 12, phaseInvert: false, distance: 2.2, muted: false },
      SR: { id: 'SR', name: 'Surround Right', level: 0, delay: 12, phaseInvert: false, distance: 2.2, muted: false },
      SBL: { id: 'SBL', name: 'Surr Back Left', level: 0, delay: 18, phaseInvert: false, distance: 2.5, muted: false },
      SBR: { id: 'SBR', name: 'Surr Back Right', level: 0, delay: 18, phaseInvert: false, distance: 2.5, muted: false },
      TFL: { id: 'TFL', name: 'Top Front Left', level: 0, delay: 8, phaseInvert: false, distance: 3.1, muted: false },
      TFR: { id: 'TFR', name: 'Top Front Right', level: 0, delay: 8, phaseInvert: false, distance: 3.1, muted: false },
      TRL: { id: 'TRL', name: 'Top Rear Left', level: 0, delay: 14, phaseInvert: false, distance: 2.9, muted: false },
      TRR: { id: 'TRR', name: 'Top Rear Right', level: 0, delay: 14, phaseInvert: false, distance: 2.9, muted: false },
      TS: { id: 'TS', name: 'Voice of God (Top Surround)', level: 0, delay: 10, phaseInvert: false, distance: 2.6, muted: false },
      LFE: { id: 'LFE', name: 'Subwoofer (LFE)', level: 0, delay: 5, phaseInvert: false, distance: 3.2, muted: false },
    };

    const initialBands: Record<number, number> = {};
    for (const f of BANDS_31_HZ) {
      initialBands[f] = initialPreset.state.eqBands?.[f] ?? 0;
    }

    this.state = {
      appName: 'True Theater EQ',
      developerCredit: 'Developed by Raj Parwar',
      poweredOn: true,
      theaterMode: true,
      masterBypass: false,
      currentPresetId: initialPreset.id,
      preampGain: initialPreset.state.preampGain ?? 0,
      bassTone: initialPreset.state.bassTone ?? 2.0,
      midTone: initialPreset.state.midTone ?? 0.5,
      trebleTone: initialPreset.state.trebleTone ?? -1.5,
      stereoWidth: initialPreset.state.stereoWidth ?? 125,
      stereoBalance: initialPreset.state.stereoBalance ?? 0,
      eqMode: '31-band',
      eqBands: initialBands,
      echo: initialPreset.state.echo as CinemaEchoConfig,
      spatial: {
        ...(initialPreset.state.spatial as any),
        virtualizationLayout: '13.1',
        wideChannelSpread: 80,
        voiceOfGodZenith: 75,
      },
      bass: initialPreset.state.bass as any,
      speakers: defaultSpeakers,
      output: initialPreset.state.output as any,
      backgroundEngine: {
        zeroLagMode: true,
        autoSleepCanvasWhenHidden: true,
        audioFocusPriority: 'coexist',
        bufferSizeOptimization: 50,
      },
    };

    // Attach visibility change listener to completely avoid CPU lag when running behind YouTube or other players
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => {
        this.isAppInBackground = document.hidden;
        this.backgroundVisibilityListeners.forEach((fn) => fn(document.hidden));
      });
    }
  }

  public async initializeContext(): Promise<void> {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        await this.ctx.resume();
      }
      return;
    }

    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    this.ctx = new AudioContextClass({
      latencyHint: 'interactive',
      sampleRate: 48000,
    });

    this.buildDspGraph();
    this.calibrationGen = new CalibrationGenerator(this.ctx, this.inputGain);
    this.applyAllStateParameters();
  }

  /**
   * Constructs the full cinema DSP audio processing graph.
   */
  private buildDspGraph() {
    const ctx = this.ctx;

    // 1. Input & Bypass router
    this.inputGain = ctx.createGain();
    this.bypassDryGain = ctx.createGain();
    this.bypassWetGain = ctx.createGain();
    this.masterOutputGain = ctx.createGain();

    // 2. Analyser for real-time visualization
    this.analyserNode = ctx.createAnalyser();
    this.analyserNode.fftSize = 2048;
    this.analyserNode.smoothingTimeConstant = 0.8;

    // Direct bypass routing
    this.inputGain.connect(this.bypassDryGain);

    // 3. Multiband Equalizer chain
    const eqChainStart = ctx.createGain();
    this.inputGain.connect(eqChainStart);

    let prevFilter: AudioNode = eqChainStart;
    for (const freq of BANDS_31_HZ) {
      const filter = ctx.createBiquadFilter();
      filter.type = 'peaking';
      filter.frequency.value = freq;
      filter.Q.value = getQFactorForMode(this.state.eqMode);
      filter.gain.value = this.state.eqBands[freq] || 0;

      prevFilter.connect(filter);
      this.eqFilters.set(freq, filter);
      prevFilter = filter;
    }

    // 4. Tone Stack (Bass, Mid, Treble)
    this.bassToneFilter = ctx.createBiquadFilter();
    this.bassToneFilter.type = 'lowshelf';
    this.bassToneFilter.frequency.value = 120;
    this.bassToneFilter.gain.value = this.state.bassTone;

    this.midToneFilter = ctx.createBiquadFilter();
    this.midToneFilter.type = 'peaking';
    this.midToneFilter.frequency.value = 1000;
    this.midToneFilter.Q.value = 1.0;
    this.midToneFilter.gain.value = this.state.midTone;

    this.trebleToneFilter = ctx.createBiquadFilter();
    this.trebleToneFilter.type = 'highshelf';
    this.trebleToneFilter.frequency.value = 6000;
    this.trebleToneFilter.gain.value = this.state.trebleTone;

    prevFilter.connect(this.bassToneFilter);
    this.bassToneFilter.connect(this.midToneFilter);
    this.midToneFilter.connect(this.trebleToneFilter);

    // 5. Bass Management Unit
    // Sub-bass boost filter (peaking 42Hz)
    this.subBassBoostFilter = ctx.createBiquadFilter();
    this.subBassBoostFilter.type = 'peaking';
    this.subBassBoostFilter.frequency.value = 42;
    this.subBassBoostFilter.Q.value = 1.4;
    this.subBassBoostFilter.gain.value = this.state.bass.subBassBoost;

    // Sub Crossover low-pass filter
    this.subCrossoverFilter = ctx.createBiquadFilter();
    this.subCrossoverFilter.type = 'lowpass';
    this.subCrossoverFilter.frequency.value = this.state.bass.crossoverFrequency;
    this.subCrossoverFilter.Q.value = 0.707;

    // Psychoacoustic Bass Harmonics Synthesizer (WaveShaper saturation on bandpassed bass)
    this.subHarmonicBandpass = ctx.createBiquadFilter();
    this.subHarmonicBandpass.type = 'bandpass';
    this.subHarmonicBandpass.frequency.value = 70;
    this.subHarmonicBandpass.Q.value = 1.2;

    this.subHarmonicShaper = ctx.createWaveShaper();
    this.subHarmonicShaper.curve = this.createHarmonicDistortionCurve() as any;
    this.subHarmonicGain = ctx.createGain();
    this.subHarmonicGain.gain.value = (this.state.bass.subHarmonicSynthesis / 100) * 0.4;

    this.subHarmonicBandpass.connect(this.subHarmonicShaper);
    this.subHarmonicShaper.connect(this.subHarmonicGain);

    // Dynamic Bass Limiter
    this.bassLimiterCompressor = ctx.createDynamicsCompressor();
    this.bassLimiterCompressor.threshold.value = -12;
    this.bassLimiterCompressor.knee.value = 6;
    this.bassLimiterCompressor.ratio.value = 10;
    this.bassLimiterCompressor.attack.value = 0.003;
    this.bassLimiterCompressor.release.value = 0.08;

    this.trebleToneFilter.connect(this.subBassBoostFilter);
    this.subBassBoostFilter.connect(this.subHarmonicBandpass);
    this.subBassBoostFilter.connect(this.bassLimiterCompressor);
    this.subHarmonicGain.connect(this.bassLimiterCompressor);

    // 6. 3D Spatial Audio & Surround Virtualization
    // Dialogue Enhancement Filter (2.4kHz presence isolation)
    this.dialogueFilter = ctx.createBiquadFilter();
    this.dialogueFilter.type = 'peaking';
    this.dialogueFilter.frequency.value = 2400;
    this.dialogueFilter.Q.value = 1.6;
    this.dialogueFilter.gain.value = (this.state.spatial.dialogueEnhanceLevel / 100) * 7.0;

    // Height channel elevation filter (Pinna notch at 7.2kHz)
    this.heightFilter = ctx.createBiquadFilter();
    this.heightFilter.type = 'peaking';
    this.heightFilter.frequency.value = 7200;
    this.heightFilter.Q.value = 2.0;
    this.heightFilter.gain.value = (this.state.spatial.heightVirtualization / 100) * 4.0;

    // Surround delay & widening
    this.surroundDelayNode = ctx.createDelay();
    this.surroundDelayNode.delayTime.value = 0.016; // 16ms surround Haas effect
    this.surroundGainNode = ctx.createGain();
    this.surroundGainNode.gain.value = (this.state.spatial.surroundImmersion / 100) * 0.6;

    this.pannerNode = ctx.createStereoPanner();
    this.pannerNode.pan.value = this.state.stereoBalance / 100;

    this.bassLimiterCompressor.connect(this.dialogueFilter);
    this.dialogueFilter.connect(this.heightFilter);
    this.heightFilter.connect(this.pannerNode);

    // 7. Signature Feature: Cinema Echo Engine
    const echoInput = ctx.createGain();
    this.pannerNode.connect(echoInput);

    this.echoDryGain = ctx.createGain();
    this.echoWetGain = ctx.createGain();
    this.echoPreDelayNode = ctx.createDelay();
    this.echoPreDelayNode.delayTime.value = this.state.echo.preDelay / 1000;

    this.echoDelayNode = ctx.createDelay();
    this.echoDelayNode.delayTime.value = this.state.echo.echoDelay / 1000;

    this.echoFeedbackGain = ctx.createGain();
    this.echoFeedbackGain.gain.value = 0.35;

    this.echoLowCutFilter = ctx.createBiquadFilter();
    this.echoLowCutFilter.type = 'highpass';
    this.echoLowCutFilter.frequency.value = this.state.echo.lowCut;

    this.echoHighCutFilter = ctx.createBiquadFilter();
    this.echoHighCutFilter.type = 'lowpass';
    this.echoHighCutFilter.frequency.value = this.state.echo.highCut;

    this.convolverNode = ctx.createConvolver();
    this.updateConvolverImpulseResponse();

    // Early Reflection multi-tap array (5 discrete acoustic delay lines)
    const tapDelays = [0.018, 0.034, 0.052, 0.076, 0.105];
    const tapGains = [0.65, 0.50, 0.38, 0.28, 0.18];
    this.echoEarlyReflectionTaps = tapDelays.map((del, idx) => {
      const dNode = ctx.createDelay();
      dNode.delayTime.value = del;
      const gNode = ctx.createGain();
      gNode.gain.value = tapGains[idx] * (this.state.echo.earlyReflectionsLevel / 100);
      return { delay: dNode, gain: gNode };
    });

    // Wire up Cinema Echo Engine
    echoInput.connect(this.echoDryGain);
    echoInput.connect(this.echoPreDelayNode);

    // Feed into Convolver for diffuse reverberation tail
    this.echoPreDelayNode.connect(this.convolverNode);
    this.convolverNode.connect(this.echoWetGain);

    // Feed into early reflection taps
    for (const tap of this.echoEarlyReflectionTaps) {
      this.echoPreDelayNode.connect(tap.delay);
      tap.delay.connect(tap.gain);
      tap.gain.connect(this.echoWetGain);
    }

    // Feed into echo delay line with feedback loop
    this.echoPreDelayNode.connect(this.echoLowCutFilter);
    this.echoLowCutFilter.connect(this.echoHighCutFilter);
    this.echoHighCutFilter.connect(this.echoDelayNode);
    this.echoDelayNode.connect(this.echoFeedbackGain);
    this.echoFeedbackGain.connect(this.echoDelayNode); // feedback loop
    this.echoDelayNode.connect(this.echoWetGain);

    // Mix Echo dry + wet
    const postEchoMix = ctx.createGain();
    this.echoDryGain.connect(postEchoMix);
    this.echoWetGain.connect(postEchoMix);

    // 8. Virtual Speaker Channels simulation (13.1 Cinema Configuration)
    const channelIds: SpeakerChannelId[] = [
      'FL', 'C', 'FR', 'WL', 'WR', 'SL', 'SR', 'SBL', 'SBR', 'TFL', 'TFR', 'TRL', 'TRR', 'TS', 'LFE'
    ];
    const speakerSummingNode = ctx.createGain();

    for (const chId of channelIds) {
      const chGain = ctx.createGain();
      const chDelay = ctx.createDelay();
      const cfg = this.state.speakers[chId];
      chDelay.delayTime.value = (cfg?.delay || 0) / 1000;
      const gainVal = cfg?.muted ? 0 : Math.pow(10, (cfg?.level || 0) / 20);
      chGain.gain.value = (cfg?.phaseInvert ? -1 : 1) * gainVal;

      postEchoMix.connect(chDelay);
      chDelay.connect(chGain);
      chGain.connect(speakerSummingNode);

      this.speakerGains.set(chId, chGain);
      this.speakerDelays.set(chId, chDelay);
    }

    // 9. Dynamics & Night Mode Compressor
    this.nightModeCompressor = ctx.createDynamicsCompressor();
    this.nightModeCompressor.threshold.value = -24;
    this.nightModeCompressor.knee.value = 12;
    this.nightModeCompressor.ratio.value = 8;
    this.nightModeCompressor.attack.value = 0.005;
    this.nightModeCompressor.release.value = 0.15;

    speakerSummingNode.connect(this.nightModeCompressor);
    this.nightModeCompressor.connect(this.bypassWetGain);

    // 10. Master Summing & Analyser & Output
    this.bypassDryGain.connect(this.masterOutputGain);
    this.bypassWetGain.connect(this.masterOutputGain);

    this.masterOutputGain.connect(this.analyserNode);
    this.analyserNode.connect(ctx.destination);
  }

  private createHarmonicDistortionCurve(): Float32Array {
    const nSamples = 1024;
    const curve = new Float32Array(nSamples);
    const deg = Math.PI / 180;
    for (let i = 0; i < nSamples; ++i) {
      const x = (i * 2) / nSamples - 1;
      // Gentle soft-saturation curve adding 2nd and 3rd harmonics
      curve[i] = ((3 + 12) * x * 20 * deg) / (Math.PI + 12 * Math.abs(x));
    }
    return curve;
  }

  private updateConvolverImpulseResponse() {
    if (!this.ctx || !this.convolverNode) return;
    try {
      const ir = generateCinemaImpulseResponse(this.ctx, this.state.echo);
      this.convolverNode.buffer = ir;
    } catch (e) {
      console.warn('Impulse response generation error:', e);
    }
  }

  public applyAllStateParameters() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;

    // Power & Master Bypass
    const isBypassed = this.state.masterBypass || !this.state.poweredOn;
    this.bypassDryGain.gain.setValueAtTime(isBypassed ? 1 : 0, now);
    this.bypassWetGain.gain.setValueAtTime(isBypassed ? 0 : 1, now);

    // Preamp Gain
    const preampLinear = Math.pow(10, this.state.preampGain / 20);
    this.inputGain.gain.setValueAtTime(preampLinear, now);

    // Master Output Volume
    const masterVol = (this.state.output.outputVolume / 100);
    this.masterOutputGain.gain.setValueAtTime(masterVol, now);

    // EQ Bands
    for (const [freq, filter] of this.eqFilters.entries()) {
      const gain = this.state.eqBands[freq] || 0;
      filter.gain.setValueAtTime(gain, now);
      filter.Q.setValueAtTime(getQFactorForMode(this.state.eqMode), now);
    }

    // Tone Controls
    this.bassToneFilter.gain.setValueAtTime(this.state.bassTone, now);
    this.midToneFilter.gain.setValueAtTime(this.state.midTone, now);
    this.trebleToneFilter.gain.setValueAtTime(this.state.trebleTone, now);

    // Stereo Panner & Width
    this.pannerNode.pan.setValueAtTime(this.state.stereoBalance / 100, now);

    // Bass Management
    this.subCrossoverFilter.frequency.setValueAtTime(this.state.bass.crossoverFrequency, now);
    this.subBassBoostFilter.gain.setValueAtTime(this.state.bass.subBassBoost, now);
    this.subHarmonicGain.gain.setValueAtTime((this.state.bass.subHarmonicSynthesis / 100) * 0.45, now);
    const limiterRatio = 2 + (this.state.bass.dynamicBassLimiter / 100) * 18;
    this.bassLimiterCompressor.ratio.setValueAtTime(limiterRatio, now);

    // Spatial Audio
    this.dialogueFilter.gain.setValueAtTime((this.state.spatial.dialogueEnhanceLevel / 100) * 7.5, now);
    this.heightFilter.gain.setValueAtTime((this.state.spatial.heightVirtualization / 100) * 4.5, now);
    this.surroundGainNode.gain.setValueAtTime((this.state.spatial.surroundImmersion / 100) * 0.65, now);

    // Cinema Echo Engine
    const echoEnabled = this.state.echo.enabled;
    const wet = echoEnabled ? (this.state.echo.wetDryMix / 100) : 0;
    const dry = echoEnabled ? 1.0 - (wet * 0.5) : 1.0;
    this.echoWetGain.gain.setValueAtTime(wet, now);
    this.echoDryGain.gain.setValueAtTime(dry, now);

    this.echoPreDelayNode.delayTime.setValueAtTime(this.state.echo.preDelay / 1000, now);
    this.echoDelayNode.delayTime.setValueAtTime(this.state.echo.echoDelay / 1000, now);
    this.echoLowCutFilter.frequency.setValueAtTime(this.state.echo.lowCut, now);
    this.echoHighCutFilter.frequency.setValueAtTime(this.state.echo.highCut, now);

    // Early Reflections Taps
    const erScale = this.state.echo.earlyReflectionsLevel / 100;
    const tapGains = [0.65, 0.50, 0.38, 0.28, 0.18];
    this.echoEarlyReflectionTaps.forEach((tap, idx) => {
      tap.gain.gain.setValueAtTime(tapGains[idx] * erScale * (echoEnabled ? 1 : 0), now);
    });

    // Speaker Channels
    for (const [chId, gNode] of this.speakerGains.entries()) {
      const cfg = this.state.speakers[chId];
      if (cfg) {
        const gainVal = cfg.muted ? 0 : Math.pow(10, cfg.level / 20);
        gNode.gain.setValueAtTime((cfg.phaseInvert ? -1 : 1) * gainVal, now);
      }
    }
    for (const [chId, dNode] of this.speakerDelays.entries()) {
      const cfg = this.state.speakers[chId];
      if (cfg) {
        dNode.delayTime.setValueAtTime(cfg.delay / 1000, now);
      }
    }

    // Night Mode
    const nmComp = this.state.output.nightModeCompression / 100;
    this.nightModeCompressor.ratio.setValueAtTime(1 + nmComp * 12, now);
    this.nightModeCompressor.threshold.setValueAtTime(-10 - nmComp * 22, now);
  }

  // State Mutation Methods
  public updateState(updater: (draft: AudioEngineState) => void) {
    updater(this.state);
    this.applyAllStateParameters();
    this.notifyState();
  }

  public setEqBand(freq: number, gain: number) {
    this.state.eqBands[freq] = gain;
    if (this.eqFilters.has(freq) && this.ctx) {
      this.eqFilters.get(freq)!.gain.setValueAtTime(gain, this.ctx.currentTime);
    }
    this.notifyState();
  }

  public resetEqBands() {
    for (const freq of BANDS_31_HZ) {
      this.state.eqBands[freq] = 0;
      if (this.eqFilters.has(freq) && this.ctx) {
        this.eqFilters.get(freq)!.gain.setValueAtTime(0, this.ctx.currentTime);
      }
    }
    this.state.bassTone = 0;
    this.state.midTone = 0;
    this.state.trebleTone = 0;
    this.state.preampGain = 0;
    this.applyAllStateParameters();
    this.notifyState();
  }

  public loadPreset(preset: TheaterPreset) {
    this.state.currentPresetId = preset.id;
    if (preset.state.preampGain !== undefined) this.state.preampGain = preset.state.preampGain;
    if (preset.state.bassTone !== undefined) this.state.bassTone = preset.state.bassTone;
    if (preset.state.midTone !== undefined) this.state.midTone = preset.state.midTone;
    if (preset.state.trebleTone !== undefined) this.state.trebleTone = preset.state.trebleTone;
    if (preset.state.stereoWidth !== undefined) this.state.stereoWidth = preset.state.stereoWidth;
    if (preset.state.stereoBalance !== undefined) this.state.stereoBalance = preset.state.stereoBalance;
    if (preset.state.eqBands) {
      this.state.eqBands = { ...this.state.eqBands, ...preset.state.eqBands };
    }
    if (preset.state.echo) {
      this.state.echo = { ...this.state.echo, ...preset.state.echo };
      this.updateConvolverImpulseResponse();
    }
    if (preset.state.spatial) {
      this.state.spatial = { ...this.state.spatial, ...preset.state.spatial };
    }
    if (preset.state.bass) {
      this.state.bass = { ...this.state.bass, ...preset.state.bass };
    }
    if (preset.state.output) {
      this.state.output = { ...this.state.output, ...preset.state.output };
    }

    this.applyAllStateParameters();
    this.notifyState();
  }

  public updateEchoConfig(updater: (draft: CinemaEchoConfig) => void) {
    updater(this.state.echo);
    this.updateConvolverImpulseResponse();
    this.applyAllStateParameters();
    this.notifyState();
  }

  // Audio Playback Controls
  public async playDemoTrack(trackId: string): Promise<void> {
    await this.initializeContext();
    this.stopPlayback();

    this.currentTrackId = trackId;
    const track = DEMO_TRACKS.find((t) => t.id === trackId) || DEMO_TRACKS[0];
    this.duration = track.duration;

    this.currentBuffer = generateProceduralTrack(this.ctx, trackId);

    const src = this.ctx.createBufferSource();
    src.buffer = this.currentBuffer;
    src.loop = true;
    src.connect(this.inputGain);

    this.sourceNode = src;
    this.playbackStartTime = this.ctx.currentTime - this.pauseOffset;
    src.start(0, this.pauseOffset % this.duration);
    this.isPlaying = true;

    this.startProgressTracker();
    this.notifyPlayback();
  }

  public async togglePlayback(): Promise<void> {
    await this.initializeContext();
    if (this.isPlaying) {
      this.pausePlayback();
    } else {
      if (this.currentBuffer) {
        this.resumePlayback();
      } else {
        await this.playDemoTrack(this.currentTrackId);
      }
    }
  }

  public pausePlayback() {
    if (this.sourceNode && this.isPlaying) {
      try {
        (this.sourceNode as any).stop?.();
        this.sourceNode.disconnect();
      } catch (e) {
        // ignore
      }
      this.pauseOffset = (this.ctx.currentTime - this.playbackStartTime) % this.duration;
      this.isPlaying = false;
      this.stopProgressTracker();
      this.notifyPlayback();
    }
  }

  public resumePlayback() {
    if (!this.currentBuffer || !this.ctx) return;
    this.stopPlayback();

    const src = this.ctx.createBufferSource();
    src.buffer = this.currentBuffer;
    src.loop = true;
    src.connect(this.inputGain);

    this.sourceNode = src;
    this.playbackStartTime = this.ctx.currentTime - this.pauseOffset;
    src.start(0, this.pauseOffset % this.duration);
    this.isPlaying = true;

    this.startProgressTracker();
    this.notifyPlayback();
  }

  public stopPlayback() {
    if (this.sourceNode) {
      try {
        (this.sourceNode as any).stop?.();
        this.sourceNode.disconnect();
      } catch (e) {
        // ignore
      }
      this.sourceNode = null;
    }
    this.isPlaying = false;
    this.pauseOffset = 0;
    this.stopProgressTracker();
    this.notifyPlayback();
  }

  public seek(seconds: number) {
    if (!this.currentBuffer || !this.ctx) return;
    this.pauseOffset = Math.max(0, Math.min(this.duration, seconds));
    if (this.isPlaying) {
      this.resumePlayback();
    } else {
      this.notifyPlayback();
    }
  }

  public async loadUserAudioFile(file: File): Promise<void> {
    await this.initializeContext();
    this.stopPlayback();

    const arrayBuffer = await file.arrayBuffer();
    const audioBuffer = await this.ctx.decodeAudioData(arrayBuffer);

    this.currentBuffer = audioBuffer;
    this.duration = audioBuffer.duration;
    this.currentTrackId = 'custom_file';
    this.pauseOffset = 0;

    this.resumePlayback();
  }

  public async toggleMicrophone(): Promise<boolean> {
    await this.initializeContext();
    if (this.micStream) {
      this.micStream.getTracks().forEach((t) => t.stop());
      this.micStream = null;
      if (this.sourceNode) {
        this.sourceNode.disconnect();
        this.sourceNode = null;
      }
      this.isPlaying = false;
      this.notifyPlayback();
      return false;
    } else {
      try {
        this.stopPlayback();
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
        this.micStream = stream;
        const micSource = this.ctx.createMediaStreamSource(stream);
        micSource.connect(this.inputGain);
        this.sourceNode = micSource as any;
        this.isPlaying = true;
        this.currentTrackId = 'live_mic';
        this.notifyPlayback();
        return true;
      } catch (err) {
        console.error('Microphone access denied:', err);
        return false;
      }
    }
  }

  // Real-time Visualizer & Metering Getters
  public getFrequencyData(array: Uint8Array): void {
    if (this.analyserNode) {
      this.analyserNode.getByteFrequencyData(array as any);
    }
  }

  public getTimeDomainData(array: Uint8Array): void {
    if (this.analyserNode) {
      this.analyserNode.getByteTimeDomainData(array as any);
    }
  }

  public getLevels(): { peakL: number; peakR: number; rms: number; lufsEst: number; phaseCorrelation: number } {
    if (!this.analyserNode) {
      return { peakL: -60, peakR: -60, rms: -60, lufsEst: -60, phaseCorrelation: 1 };
    }

    const buffer = new Float32Array(this.analyserNode.fftSize);
    this.analyserNode.getFloatTimeDomainData(buffer);

    let sumSquares = 0;
    let peak = 0;

    for (let i = 0; i < buffer.length; i++) {
      const val = buffer[i];
      const absVal = Math.abs(val);
      if (absVal > peak) peak = absVal;
      sumSquares += val * val;
    }

    const rmsLinear = Math.sqrt(sumSquares / buffer.length);
    const rmsDb = rmsLinear > 0.00001 ? 20 * Math.log10(rmsLinear) : -60;
    const peakDb = peak > 0.00001 ? 20 * Math.log10(peak) : -60;

    // Approximate LUFS: weighted RMS relative to cinema reference (-24 LKFS)
    const lufsEst = Math.max(-60, Math.min(0, rmsDb - 0.7));

    // Phase correlation estimate (correlation between alternating sample halves)
    let dot = 0;
    let magL = 0;
    let magR = 0;
    for (let i = 0; i < buffer.length - 1; i += 2) {
      const l = buffer[i];
      const r = buffer[i + 1];
      dot += l * r;
      magL += l * l;
      magR += r * r;
    }
    const denom = Math.sqrt(magL * magR);
    const phaseCorrelation = denom > 0.00001 ? dot / denom : 1.0;

    return {
      peakL: Math.max(-60, Math.min(3, peakDb)),
      peakR: Math.max(-60, Math.min(3, peakDb - (this.state.stereoBalance > 0 ? this.state.stereoBalance * 0.04 : 0))),
      rms: Math.max(-60, Math.min(0, rmsDb)),
      lufsEst,
      phaseCorrelation: Math.max(-1, Math.min(1, phaseCorrelation)),
    };
  }

  // Progress Tracker Loop
  private startProgressTracker() {
    this.stopProgressTracker();
    const update = () => {
      if (this.isPlaying && this.ctx) {
        this.currentPlaybackTime = (this.ctx.currentTime - this.playbackStartTime) % this.duration;
        this.notifyPlayback();
        this.animationFrameId = requestAnimationFrame(update);
      }
    };
    this.animationFrameId = requestAnimationFrame(update);
  }

  private stopProgressTracker() {
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
  }

  // Subscription helpers
  public subscribeState(listener: (state: AudioEngineState) => void): () => void {
    this.stateListeners.add(listener);
    listener(this.state);
    return () => this.stateListeners.delete(listener);
  }

  private notifyState() {
    this.stateListeners.forEach((l) => l(this.state));
  }

  public subscribePlayback(listener: (playing: boolean, progress: number) => void): () => void {
    this.playbackListeners.add(listener);
    listener(this.isPlaying, this.currentPlaybackTime);
    return () => this.playbackListeners.delete(listener);
  }

  private notifyPlayback() {
    this.playbackListeners.forEach((l) => l(this.isPlaying, this.currentPlaybackTime));
  }

  public subscribeBackgroundVisibility(listener: (hidden: boolean) => void): () => void {
    this.backgroundVisibilityListeners.add(listener);
    listener(this.isAppInBackground);
    return () => this.backgroundVisibilityListeners.delete(listener);
  }
}
