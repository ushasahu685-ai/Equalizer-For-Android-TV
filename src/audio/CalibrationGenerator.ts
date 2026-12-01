/**
 * Procedural Calibration Signal Generator for Home Theater Calibration
 * Generates Pink Noise, White Noise, 20Hz-20kHz Sweeps, 1kHz Reference, and Channel Voice Identifiers.
 */
import { CalibrationSignalType, SpeakerChannelId } from './types';

export class CalibrationGenerator {
  private ctx: AudioContext;
  private currentSource: AudioNode | null = null;
  private gainNode: GainNode;
  private isPlaying = false;

  constructor(ctx: AudioContext, destinationNode: AudioNode) {
    this.ctx = ctx;
    this.gainNode = ctx.createGain();
    this.gainNode.gain.value = 0.25; // Safe default calibration level (-12 dBFS)
    this.gainNode.connect(destinationNode);
  }

  public setVolume(vol: number) {
    this.gainNode.gain.setValueAtTime(Math.max(0, Math.min(1, vol)), this.ctx.currentTime);
  }

  public stop() {
    if (this.currentSource) {
      try {
        (this.currentSource as any).stop?.();
        this.currentSource.disconnect();
      } catch (e) {
        // ignore already stopped
      }
      this.currentSource = null;
    }
    this.isPlaying = false;
  }

  public play(type: CalibrationSignalType, targetChannel?: SpeakerChannelId) {
    this.stop();
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    switch (type) {
      case 'pink_noise':
        this.startPinkNoise();
        break;
      case 'white_noise':
        this.startWhiteNoise();
        break;
      case 'sine_sweep':
        this.startSineSweep();
        break;
      case 'reference_1khz':
        this.start1kHzTone();
        break;
      case 'channel_voice':
        this.speakChannel(targetChannel || 'C');
        break;
    }
    this.isPlaying = true;
  }

  private startWhiteNoise() {
    const bufferSize = this.ctx.sampleRate * 2;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const whiteNoise = this.ctx.createBufferSource();
    whiteNoise.buffer = buffer;
    whiteNoise.loop = true;
    whiteNoise.connect(this.gainNode);
    whiteNoise.start();
    this.currentSource = whiteNoise;
  }

  /**
   * Generates authentic Pink Noise via Paul Kellet's filtered white noise algorithm (-3dB/octave)
   * The gold standard for room EQ analysis and acoustic calibration.
   */
  private startPinkNoise() {
    const bufferSize = this.ctx.sampleRate * 4;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);

    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
      b6 = white * 0.115926;
    }

    const pinkNoise = this.ctx.createBufferSource();
    pinkNoise.buffer = buffer;
    pinkNoise.loop = true;
    pinkNoise.connect(this.gainNode);
    pinkNoise.start();
    this.currentSource = pinkNoise;
  }

  private startSineSweep() {
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    const now = this.ctx.currentTime;
    const sweepDuration = 6.0;

    // Exponential frequency ramp from 20 Hz to 20,000 Hz
    osc.frequency.setValueAtTime(20, now);
    osc.frequency.exponentialRampToValueAtTime(20000, now + sweepDuration);

    osc.connect(this.gainNode);
    osc.start(now);
    osc.stop(now + sweepDuration);

    osc.onended = () => {
      if (this.isPlaying) {
        this.startSineSweep();
      }
    };
    this.currentSource = osc;
  }

  private start1kHzTone() {
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1000, this.ctx.currentTime);
    osc.connect(this.gainNode);
    osc.start();
    this.currentSource = osc;
  }

  public speakChannel(channel: SpeakerChannelId) {
    const names: Record<SpeakerChannelId, string> = {
      FL: 'Front Left',
      C: 'Center Channel',
      FR: 'Front Right',
      WL: 'Front Wide Left',
      WR: 'Front Wide Right',
      SL: 'Surround Left',
      SR: 'Surround Right',
      SBL: 'Surround Back Left',
      SBR: 'Surround Back Right',
      TFL: 'Top Front Left Height',
      TFR: 'Top Front Right Height',
      TRL: 'Top Rear Left Height',
      TRR: 'Top Rear Right Height',
      TS: 'Top Surround Voice of God',
      LFE: 'Subwoofer Low Frequency Effects',
    };

    const text = names[channel] || channel;

    // Use Web Speech Synthesis if available
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.0;
      utterance.pitch = 0.9;
      window.speechSynthesis.speak(utterance);
    } else {
      // Fallback: Formant synthesized beep pattern
      this.playFormantBeep(channel);
    }
  }

  private playFormantBeep(channel: SpeakerChannelId) {
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    const pitch = channel === 'LFE' ? 60 : channel.startsWith('T') ? 1200 : 440;
    osc.frequency.setValueAtTime(pitch, this.ctx.currentTime);
    osc.connect(this.gainNode);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.8);
  }
}
