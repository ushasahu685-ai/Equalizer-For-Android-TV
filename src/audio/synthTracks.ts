/**
 * High-Fidelity Procedural Cinema Audio Tracks for Real-Time DSP Testing
 * Generates rich cinematic audio clips natively in Web Audio API.
 */

export interface DemoTrack {
  id: string;
  title: string;
  category: string;
  duration: number; // in seconds
  description: string;
}

export const DEMO_TRACKS: DemoTrack[] = [
  {
    id: 'cinema_trailer',
    title: 'Sci-Fi Trailer: Deep Space Horizon',
    category: 'Epic Trailer',
    duration: 32,
    description: 'Sub-bass braam drops (32Hz), orchestral brass swell, metallic ping reflections, and wide spatial percussion.',
  },
  {
    id: 'dialogue_drama',
    title: 'Dramatic Film Scene: The Interrogation',
    category: 'Dialogue & Foley',
    duration: 28,
    description: 'Spoken dialogue frequencies (300Hz-3.5kHz) with subtle room reflection, footsteps, and whispered tension.',
  },
  {
    id: 'action_blockbuster',
    title: 'Blockbuster Action: High-Speed Flyby',
    category: 'Action & LFE',
    duration: 30,
    description: 'Jet engine fly-by (panned L-R), heavy explosions with 40Hz LFE impact, bullet ricochets, and dynamic peaks.',
  },
  {
    id: 'symphonic_cinema',
    title: 'Cinematic Symphony: The Grand Theme',
    category: 'Film Score',
    duration: 36,
    description: 'Warm cello and double bass foundation, expressive French horn lead, shimmering strings (8kHz-14kHz air).',
  },
];

/**
 * Procedurally generates an AudioBuffer for a selected cinema track.
 * This ensures pristine 48kHz audio without any external network dependencies.
 */
export function generateProceduralTrack(
  ctx: AudioContext,
  trackId: string
): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const track = DEMO_TRACKS.find((t) => t.id === trackId) || DEMO_TRACKS[0];
  const duration = track.duration;
  const numSamples = Math.floor(sampleRate * duration);
  const buffer = ctx.createBuffer(2, numSamples, sampleRate);

  const left = buffer.getChannelData(0);
  const right = buffer.getChannelData(1);

  if (trackId === 'cinema_trailer') {
    // Epic Trailer: Repeating 8-second cinematic motif with massive sub-bass braams, brass chords, and percussion
    for (let i = 0; i < numSamples; i++) {
      const t = i / sampleRate;
      const barTime = t % 8; // 8-second loop

      let sL = 0;
      let sR = 0;

      // 1. Massive Cinema Braam / Inception Horn at start of each bar (0 to 3.5s)
      if (barTime < 3.8) {
        const env = Math.exp(-barTime * 0.8) * Math.min(1, barTime * 20);
        const f0 = 46.25; // F#1 ~ 46 Hz (Sub-bass power)
        // Layer fundamental + detuned saw harmonics
        const sub = Math.sin(2 * Math.PI * f0 * t);
        const saw1 = ((2 * ((f0 * 2 * t) % 1)) - 1) * 0.6;
        const saw2 = ((2 * (((f0 * 2.01) * t + 0.3) % 1)) - 1) * 0.6;
        const fifth = Math.sin(2 * Math.PI * (f0 * 1.5) * t) * 0.4;
        const braam = (sub * 0.7 + (saw1 + saw2) * 0.35 + fifth * 0.2) * env;
        sL += braam * 0.85;
        sR += braam * 0.85;
      }

      // 2. Cinematic Taiko / Sub Boom at t = 0s, 4s, 6s
      for (const hitTime of [0, 4, 6]) {
        const dt = barTime - hitTime;
        if (dt >= 0 && dt < 2.0) {
          const hitEnv = Math.exp(-dt * 4) * Math.min(1, dt * 100);
          const freqSweep = 80 * Math.exp(-dt * 12) + 38; // 80Hz down to 38Hz sub impact
          const drum = Math.sin(2 * Math.PI * freqSweep * dt) * hitEnv * 0.8;
          // Noise attack
          const noise = (Math.random() * 2 - 1) * Math.exp(-dt * 30) * 0.3;
          sL += (drum + noise) * 0.7;
          sR += (drum + noise) * 0.7;
        }
      }

      // 3. Arpeggiated Sci-Fi Synth Lead (Panned wide)
      const notes = [185, 220, 277, 370, 440, 554]; // F# minor pentatonic
      const arpSpeed = 4; // 4 notes per sec
      const noteIdx = Math.floor(barTime * arpSpeed) % notes.length;
      const noteFreq = notes[noteIdx];
      const noteFrac = (barTime * arpSpeed) % 1;
      const arpEnv = Math.exp(-noteFrac * 3.5);
      const pan = Math.sin(barTime * 1.5); // wide oscillating pan
      const synthTone = Math.sin(2 * Math.PI * noteFreq * t) * 0.25 * arpEnv;
      sL += synthTone * (1 - pan * 0.6);
      sR += synthTone * (1 + pan * 0.6);

      // 4. Shimmering high-frequency space drone (8kHz-12kHz)
      const highDrone = Math.sin(2 * Math.PI * 4400 * t + Math.sin(t * 2)) * 0.04;
      sL += highDrone;
      sR -= highDrone; // Out of phase for wide stereo

      left[i] = Math.max(-0.95, Math.min(0.95, sL));
      right[i] = Math.max(-0.95, Math.min(0.95, sR));
    }
  } else if (trackId === 'dialogue_drama') {
    // Dialogue Scene: Formant-synthesized speech simulation and subtle room ambiance
    for (let i = 0; i < numSamples; i++) {
      const t = i / sampleRate;
      let sL = 0;
      let sR = 0;

      // Subtle room tone (low rumble + air)
      const roomAir = (Math.random() * 2 - 1) * 0.02;
      sL += roomAir;
      sR += roomAir * 0.9;

      // Dialogue bursts mimicking speech cadence (formant vowels: F1 ~ 500Hz, F2 ~ 1500Hz, F3 ~ 2500Hz)
      const phraseCycle = t % 6;
      if (phraseCycle > 0.5 && phraseCycle < 4.5) {
        // Speech pitch intonation
        const pitchF0 = 125 + Math.sin(t * 3.5) * 20;
        const voiceGlottal = (2 * ((pitchF0 * t) % 1)) - 1;
        // Formant resonance peaks
        const f1 = Math.sin(2 * Math.PI * (500 + Math.sin(t * 4) * 100) * t) * 0.3;
        const f2 = Math.sin(2 * Math.PI * (1600 + Math.cos(t * 5) * 300) * t) * 0.25;
        const f3 = Math.sin(2 * Math.PI * 2600 * t) * 0.15;
        // Syllable rhythm envelope
        const syllable = Math.max(0, Math.sin(t * 12)) * (0.5 + 0.5 * Math.sin(t * 3));
        const dialogue = voiceGlottal * (f1 + f2 + f3) * syllable * 0.7;

        // Dialogue is positioned firmly in the center channel
        sL += dialogue * 0.55;
        sR += dialogue * 0.55;
      }

      // Foley footsteps on wooden floor at intervals
      const footCycle = t % 1.4;
      if (footCycle < 0.15) {
        const footEnv = Math.exp(-footCycle * 40);
        const thump = Math.sin(2 * Math.PI * 95 * footCycle) * footEnv * 0.3;
        const creak = (Math.random() * 2 - 1) * footEnv * 0.15;
        sL += (thump + creak) * 0.7;
        sR += (thump + creak) * 0.3; // panned slightly left
      }

      left[i] = Math.max(-0.95, Math.min(0.95, sL));
      right[i] = Math.max(-0.95, Math.min(0.95, sR));
    }
  } else if (trackId === 'action_blockbuster') {
    // Action Scene: Explosions, Jet Flybys, Gunfire transients
    for (let i = 0; i < numSamples; i++) {
      const t = i / sampleRate;
      let sL = 0;
      let sR = 0;

      // 1. Jet Flyby every 10 seconds: panning hard left to hard right with Doppler shift
      const flybyT = (t % 10);
      if (flybyT < 5.0) {
        const progress = flybyT / 5.0; // 0 to 1
        const pan = -1.0 + progress * 2.0; // -1 to +1
        const dopplerFreq = 380 * (1.3 - progress * 0.6); // Doppler pitch drop
        const jetRumble = (Math.sin(2 * Math.PI * dopplerFreq * t) + (Math.random() * 2 - 1) * 0.8);
        const jetEnv = Math.sin(progress * Math.PI); // rises and falls
        const jetAudio = jetRumble * jetEnv * 0.45;
        sL += jetAudio * (1 - pan) * 0.5;
        sR += jetAudio * (1 + pan) * 0.5;
      }

      // 2. Heavy Sub Explosion at t = 2.0s, 7.0s
      for (const explTime of [2.0, 7.0]) {
        const dt = (t % 10) - explTime;
        if (dt >= 0 && dt < 2.5) {
          const boomEnv = Math.exp(-dt * 2.5);
          const subRumble = Math.sin(2 * Math.PI * (42 + 25 * Math.exp(-dt * 5)) * dt) * boomEnv * 0.85;
          const crackle = (Math.random() * 2 - 1) * Math.exp(-dt * 15) * 0.6;
          sL += (subRumble + crackle) * 0.75;
          sR += (subRumble + crackle) * 0.75;
        }
      }

      // 3. Metallic debris and ricochets
      const ricochetT = (t % 2.5);
      if (ricochetT < 0.2) {
        const rEnv = Math.exp(-ricochetT * 25);
        const rFreq = 2200 + ricochetT * 6000;
        const ping = Math.sin(2 * Math.PI * rFreq * ricochetT) * rEnv * 0.2;
        sL += ping * 0.2;
        sR += ping * 0.8;
      }

      left[i] = Math.max(-0.95, Math.min(0.95, sL));
      right[i] = Math.max(-0.95, Math.min(0.95, sR));
    }
  } else {
    // Symphonic Cinema Score: French horn melody, cello bass, warm orchestral strings
    for (let i = 0; i < numSamples; i++) {
      const t = i / sampleRate;
      let sL = 0;
      let sR = 0;

      // Chord progression: Dm - Bb - F - C (every 4 seconds)
      const chordTime = Math.floor(t / 4) % 4;
      const roots = [73.42, 58.27, 87.31, 65.41]; // D2, Bb1, F2, C2 (Bass)
      const root = roots[chordTime];

      // Warm double-bass / cello tone
      const bassTone = Math.sin(2 * Math.PI * root * t) * 0.4 +
                       Math.sin(2 * Math.PI * (root * 2) * t) * 0.2;
      sL += bassTone * 0.5;
      sR += bassTone * 0.5;

      // French Horn melodic voice (warm brass harmonics)
      const melodyFreqs = [293.66, 349.23, 440.0, 523.25]; // D4, F4, A4, C5
      const melIdx = Math.floor(t * 1.5) % melodyFreqs.length;
      const melFreq = melodyFreqs[melIdx];
      const horn = Math.sin(2 * Math.PI * melFreq * t) * 0.25 +
                   Math.sin(2 * Math.PI * melFreq * 2 * t) * 0.12 +
                   Math.sin(2 * Math.PI * melFreq * 3 * t) * 0.06;
      sL += horn * 0.45;
      sR += horn * 0.55;

      // Shimmering Violin Section (Stereo wide chorused string pads)
      const str1 = Math.sin(2 * Math.PI * (melFreq * 1.99) * t) * 0.08;
      const str2 = Math.sin(2 * Math.PI * (melFreq * 2.01) * t) * 0.08;
      sL += str1;
      sR += str2;

      left[i] = Math.max(-0.95, Math.min(0.95, sL));
      right[i] = Math.max(-0.95, Math.min(0.95, sR));
    }
  }

  return buffer;
}
