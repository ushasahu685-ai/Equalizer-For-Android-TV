/**
 * TRUE THEATER EQ - Home Dashboard
 * Developed by Raj Parwar
 * Central command center with live status, real-time spectrum, quick horizontal sliders,
 * feature navigation cards, and master playback controls.
 * MANDATORY REQUIREMENT: All horizontal sliders, ZERO knobs or circular controls anywhere!
 * Optimized for Android TV 16:9 Landscape & Widescreen display.
 */
import React from 'react';
import {
  Play,
  Pause,
  Sliders,
  Sparkles,
  Waves,
  Speaker,
  Volume2,
  Activity,
  Layers,
  Power,
  ShieldCheck,
  Disc,
  Upload,
  Mic,
  Headphones,
  Tv,
  ArrowRight,
} from 'lucide-react';
import { AudioEngine } from '../../audio/AudioEngine';
import { AudioEngineState } from '../../audio/types';
import { TheaterSlider } from '../common/TheaterSlider';
import { SpectrumCanvas } from '../common/SpectrumCanvas';
import { DEMO_TRACKS } from '../../audio/synthTracks';
import { FACTORY_PRESETS } from '../../audio/presets';
import { BANDS_31_HZ } from '../../audio/frequencies';

interface HomeDashboardProps {
  state: AudioEngineState;
  isPlaying: boolean;
  onNavigate: (tabId: string) => void;
  accentColor: 'blue' | 'purple' | 'gold';
}

export const HomeDashboard: React.FC<HomeDashboardProps> = ({
  state,
  isPlaying,
  onNavigate,
  accentColor,
}) => {
  const engine = AudioEngine.getInstance();
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  const currentPreset =
    FACTORY_PRESETS.find((p) => p.id === state.currentPresetId) || FACTORY_PRESETS[0];

  const handleTogglePower = () => {
    engine.updateState((d) => {
      d.poweredOn = !d.poweredOn;
    });
  };

  const handleToggleTheaterMode = () => {
    engine.updateState((d) => {
      d.theaterMode = !d.theaterMode;
      if (d.theaterMode) {
        d.echo.enabled = true;
        d.spatial.enabled = true;
        d.bass.enabled = true;
        d.masterBypass = false;
      }
    });
  };

  const handleToggleBypass = () => {
    engine.updateState((d) => {
      d.masterBypass = !d.masterBypass;
    });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      engine.loadUserAudioFile(file);
    }
  };

  return (
    <div className="space-y-4">
      {/* Top Banner: Master Power & Status Strip */}
      <div className="rounded-2xl border border-white/10 bg-gradient-to-r from-[#0a0f1d] via-[#090d18] to-[#070b14] p-4 sm:p-5 shadow-2xl relative overflow-hidden">
        {/* Subtle accent glow line at top */}
        <div
          className={`absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r ${
            accentColor === 'purple'
              ? 'from-purple-500 via-fuchsia-400 to-transparent'
              : accentColor === 'gold'
              ? 'from-amber-400 via-yellow-300 to-transparent'
              : 'from-cyan-400 via-blue-500 to-transparent'
          }`}
        />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            {/* Master Power Button */}
            <button
              onClick={handleTogglePower}
              className={`w-13 h-13 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center transition-all shadow-lg active:scale-95 shrink-0 ${
                state.poweredOn
                  ? 'bg-gradient-to-br from-cyan-500 to-blue-600 text-slate-950 shadow-[0_0_20px_rgba(0,240,255,0.4)]'
                  : 'bg-slate-800 text-slate-500 hover:text-slate-300'
              }`}
              title="Toggle Audio Engine Power"
            >
              <Power className="w-6 h-6 sm:w-7 sm:h-7" />
            </button>

            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white uppercase">
                  TRUE THEATER EQ
                </h1>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-cyan-950/80 text-cyan-400 border border-cyan-800/40">
                  Developed by Raj Parwar
                </span>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-purple-950/80 text-purple-300 border border-purple-800/40 hidden sm:inline">
                  13.1 Channel Cinema DSP
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Bring the Cinema Experience Home · Zero-Lag Background Media Engine for YouTube & Players
              </p>
            </div>
          </div>

          {/* Quick Cinema Mode Toggles */}
          <div className="flex items-center flex-wrap gap-2">
            <button
              onClick={handleToggleTheaterMode}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all shadow-md active:scale-95 shrink-0 ${
                state.theaterMode
                  ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-[0_0_15px_rgba(168,85,247,0.4)] border border-purple-400/40'
                  : 'bg-slate-800/80 text-slate-400 hover:text-white border border-white/5'
              }`}
            >
              <Sparkles className="w-4 h-4 text-purple-300" />
              <span>THEATER MODE {state.theaterMode ? 'ACTIVE' : 'OFF'}</span>
            </button>

            <button
              onClick={handleToggleBypass}
              className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold transition-all shrink-0 ${
                state.masterBypass
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                  : 'bg-slate-800/60 text-slate-400 hover:text-white border border-white/5'
              }`}
              title="Compare raw audio directly against cinema processed audio"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>{state.masterBypass ? 'BYPASS ON (RAW)' : 'DSP ACTIVE'}</span>
            </button>

            <button
              onClick={() => onNavigate('presets')}
              className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium bg-slate-800/80 hover:bg-slate-700 text-slate-200 border border-white/5 transition-colors shrink-0"
            >
              <Disc className="w-4 h-4 text-cyan-400" />
              <span className="truncate max-w-[120px]">{currentPreset.name}</span>
            </button>
          </div>
        </div>

        {/* Real Status Telemetry Ribbon */}
        <div className="mt-3.5 pt-2.5 border-t border-white/5 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2 text-xs">
          <div>
            <span className="text-[10px] font-mono uppercase text-slate-400 block">Status</span>
            <span className={`font-semibold ${state.poweredOn ? 'text-emerald-400' : 'text-slate-400'}`}>
              {state.poweredOn ? 'DSP Engine Online' : 'Standby'}
            </span>
          </div>

          <div>
            <span className="text-[10px] font-mono uppercase text-slate-400 block">Sample Rate</span>
            <span className="font-mono text-slate-200">
              {engine.ctx ? `${engine.ctx.sampleRate / 1000} kHz` : '48.0 kHz'}
            </span>
          </div>

          <div>
            <span className="text-[10px] font-mono uppercase text-slate-400 block">Output Routing</span>
            <span className="text-slate-200 capitalize">
              {state.output.deviceType.replace('_', ' ')}
            </span>
          </div>

          <div>
            <span className="text-[10px] font-mono uppercase text-slate-400 block">Speaker Setup</span>
            <span className="font-mono text-cyan-300 font-bold">
              13.1 Cinema Virtual
            </span>
          </div>

          <div>
            <span className="text-[10px] font-mono uppercase text-slate-400 block">Zero-Lag Sync</span>
            <span className="font-mono text-emerald-400 font-semibold flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>YouTube Safe</span>
            </span>
          </div>

          <div>
            <span className="text-[10px] font-mono uppercase text-slate-400 block">Cinema Echo</span>
            <span className={state.echo.enabled ? 'text-purple-400 font-semibold' : 'text-slate-400'}>
              {state.echo.enabled ? `${state.echo.roomType.replace('_', ' ')}` : 'Bypassed'}
            </span>
          </div>
        </div>
      </div>

      {/* Real Audio Player & Source Switcher Bar */}
      <div className="rounded-2xl border border-white/10 bg-[#080d19]/90 p-3 sm:p-4 shadow-lg backdrop-blur-md">
        <div className="flex flex-col md:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-3 w-full md:w-auto">
            <button
              onClick={() => engine.togglePlayback()}
              className="w-11 h-11 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-black font-bold flex items-center justify-center hover:brightness-110 active:scale-95 shadow-md shrink-0 transition-all"
              title={isPlaying ? 'Pause Audio' : 'Play Cinema Demo Audio'}
            >
              {isPlaying ? <Pause className="w-5 h-5 fill-black" /> : <Play className="w-5 h-5 fill-black ml-0.5" />}
            </button>

            <div className="min-w-0">
              <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block">
                Live Cinema Test Source
              </span>
              <div className="text-sm font-semibold text-slate-100 truncate">
                {DEMO_TRACKS.find((t) => t.id === engine.currentTrackId)?.title || 'Custom Track'}
              </div>
            </div>
          </div>

          {/* Source Selector Buttons */}
          <div className="flex items-center flex-wrap gap-1.5 w-full md:w-auto justify-end">
            {DEMO_TRACKS.map((t) => (
              <button
                key={t.id}
                onClick={() => engine.playDemoTrack(t.id)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  engine.currentTrackId === t.id && isPlaying
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                    : 'bg-slate-800/80 text-slate-300 hover:text-white border border-white/5'
                }`}
              >
                {t.category}
              </button>
            ))}

            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              accept="audio/*,video/*"
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-800/80 hover:bg-slate-700 text-slate-300 border border-white/5 transition-colors"
              title="Upload your own movie clip or audio file"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Load Audio</span>
            </button>

            <button
              onClick={() => engine.toggleMicrophone()}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                engine.currentTrackId === 'live_mic'
                  ? 'bg-red-500/20 text-red-300 border border-red-500/40'
                  : 'bg-slate-800/80 hover:bg-slate-700 text-slate-300 border border-white/5'
              }`}
              title="Pass live microphone/TV line-in through EQ DSP"
            >
              <Mic className="w-3.5 h-3.5" />
              <span>Live Mic</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Panoramic Split Layout for Android TV Landscape (Side-by-Side) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Left Column (5 Cols): Live Spectrum Visualizer + Quick Sliders */}
        <div className="xl:col-span-5 space-y-4">
          {/* Spectrum Display */}
          <div className="rounded-2xl border border-white/10 bg-[#070b14] p-4 shadow-xl">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400 font-bold flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-cyan-400" />
                <span>Live Multichannel Cinema Spectrum</span>
              </span>
              <span className="text-xs font-mono text-cyan-400 font-bold">
                FFT 2048 / 60fps
              </span>
            </div>
            <SpectrumCanvas height={130} mode="spectrum" accentColor={accentColor} />
          </div>

          {/* Quick-Access Cinema Sliders (STRICTLY HORIZONTAL SLIDERS ONLY!) */}
          <div className="rounded-2xl border border-white/10 bg-[#090d18]/90 p-4 sm:p-5 shadow-xl">
            <div className="flex items-center justify-between mb-3 border-b border-white/5 pb-2">
              <div>
                <h2 className="text-sm font-bold text-white tracking-wide uppercase flex items-center gap-1.5">
                  <Sliders className="w-4 h-4 text-cyan-400" />
                  <span>Quick Cinema Adjustments</span>
                </h2>
                <p className="text-[11px] text-slate-400">
                  100% Horizontal sliders · Zero dials/knobs
                </p>
              </div>
              <button
                onClick={() => onNavigate('equalizer')}
                className="text-xs text-cyan-400 hover:text-cyan-300 flex items-center gap-1 font-semibold"
              >
                <span>31-Band Pro EQ</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            <div className="space-y-3">
              {/* Master Output Volume */}
              <TheaterSlider
                label="Master Cinema Volume"
                sublabel="Main Output Gain"
                value={state.output.outputVolume}
                min={0}
                max={100}
                step={1}
                unit="%"
                defaultValue={85}
                accentColor="blue"
                compact
                onChange={(val) =>
                  engine.updateState((d) => {
                    d.output.outputVolume = val;
                  })
                }
              />

              {/* Preamp Gain */}
              <TheaterSlider
                label="Preamp Input Gain"
                sublabel="Input Headroom"
                value={state.preampGain}
                min={-12}
                max={12}
                step={0.5}
                unit="dB"
                defaultValue={0}
                accentColor="blue"
                compact
                onChange={(val) =>
                  engine.updateState((d) => {
                    d.preampGain = val;
                  })
                }
              />

              {/* Cinema Echo Strength */}
              <TheaterSlider
                label="Cinema Echo Strength"
                sublabel="Auditorium Wet/Dry Mix"
                value={state.echo.wetDryMix}
                min={0}
                max={100}
                step={1}
                unit="%"
                defaultValue={28}
                accentColor="purple"
                compact
                onChange={(val) =>
                  engine.updateState((d) => {
                    d.echo.wetDryMix = val;
                  })
                }
              />

              {/* Sub-Bass Boost */}
              <TheaterSlider
                label="Sub-Bass Rumble Boost"
                sublabel="42 Hz Deep Cinema Sub"
                value={state.bass.subBassBoost}
                min={0}
                max={12}
                step={0.5}
                unit="dB"
                defaultValue={3.5}
                accentColor="blue"
                compact
                onChange={(val) =>
                  engine.updateState((d) => {
                    d.bass.subBassBoost = val;
                  })
                }
              />

              {/* Dialogue Clarity */}
              <TheaterSlider
                label="Dialogue Clarity Booster"
                sublabel="Center Vocal Isolation (2.4kHz)"
                value={state.spatial.dialogueEnhanceLevel}
                min={0}
                max={100}
                step={1}
                unit="%"
                defaultValue={50}
                accentColor="gold"
                compact
                onChange={(val) =>
                  engine.updateState((d) => {
                    d.spatial.dialogueEnhanceLevel = val;
                  })
                }
              />

              {/* 3D Surround Immersion */}
              <TheaterSlider
                label="3D Surround Immersion"
                sublabel="Spatial soundstage widening"
                value={state.spatial.surroundImmersion}
                min={0}
                max={100}
                step={1}
                unit="%"
                defaultValue={75}
                accentColor="purple"
                compact
                onChange={(val) =>
                  engine.updateState((d) => {
                    d.spatial.surroundImmersion = val;
                  })
                }
              />
            </div>
          </div>
        </div>

        {/* Right Column (7 Cols): Feature Navigation Cards + Quick Presets */}
        <div className="xl:col-span-7 space-y-4">
          {/* Feature Navigation Cards (2 x 3 Grid on Landscape Screens) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {/* Card 1: Equalizer */}
            <div
              onClick={() => onNavigate('equalizer')}
              className="group rounded-2xl border border-white/5 bg-[#0b101c]/80 p-4 hover:border-cyan-500/40 hover:bg-[#0f172a] transition-all cursor-pointer shadow-lg flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="w-9 h-9 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 flex items-center justify-center group-hover:scale-105 transition-transform">
                    <Sliders className="w-4 h-4" />
                  </div>
                  <span className="text-[9px] font-mono text-cyan-400 bg-cyan-950/40 px-2 py-0.5 rounded border border-cyan-800/40">
                    {state.eqMode}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-white group-hover:text-cyan-300 transition-colors">
                  Professional Equalizer
                </h3>
                <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">
                  Selectable 10, 15, and 31-band ISO 1/3-octave equalizer with preamp and parametric tone stack.
                </p>
              </div>
              <div className="mt-3 pt-2 border-t border-white/5 flex items-center justify-between text-xs text-slate-400">
                <span className="text-[10px] font-mono">{BANDS_31_HZ.length} Frequency Bands</span>
                <span className="text-cyan-400 font-medium text-xs flex items-center gap-0.5">
                  <span>Open</span>
                  <ArrowRight className="w-3 h-3" />
                </span>
              </div>
            </div>

            {/* Card 2: Cinema Echo Engine */}
            <div
              onClick={() => onNavigate('echo')}
              className="group rounded-2xl border border-white/5 bg-[#0b101c]/80 p-4 hover:border-purple-500/40 hover:bg-[#0f172a] transition-all cursor-pointer shadow-lg flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="w-9 h-9 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400 flex items-center justify-center group-hover:scale-105 transition-transform">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <span className="text-[9px] font-mono text-purple-400 bg-purple-950/40 px-2 py-0.5 rounded border border-purple-800/40">
                    Signature
                  </span>
                </div>
                <h3 className="text-sm font-bold text-white group-hover:text-purple-300 transition-colors">
                  Cinema Echo Engine
                </h3>
                <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">
                  Acoustic simulation of large auditoriums via early reflections, diffusion, and ray-tracing.
                </p>
              </div>
              <div className="mt-3 pt-2 border-t border-white/5 flex items-center justify-between text-xs text-slate-400">
                <span className="text-[10px] font-mono">{state.echo.roomSize} m³ Volume</span>
                <span className="text-purple-400 font-medium text-xs flex items-center gap-0.5">
                  <span>Tune</span>
                  <ArrowRight className="w-3 h-3" />
                </span>
              </div>
            </div>

            {/* Card 3: 3D Spatial Audio */}
            <div
              onClick={() => onNavigate('spatial')}
              className="group rounded-2xl border border-white/5 bg-[#0b101c]/80 p-4 hover:border-cyan-500/40 hover:bg-[#0f172a] transition-all cursor-pointer shadow-lg flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="w-9 h-9 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center group-hover:scale-105 transition-transform">
                    <Waves className="w-4 h-4" />
                  </div>
                  <span className="text-[9px] font-mono text-blue-400 bg-blue-950/40 px-2 py-0.5 rounded border border-blue-800/40">
                    13.1 Auro & Atmos
                  </span>
                </div>
                <h3 className="text-sm font-bold text-white group-hover:text-blue-300 transition-colors">
                  3D Spatial Audio
                </h3>
                <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">
                  Surround virtualization, height elevation, Voice of God zenith, and HRTF soundstage widening.
                </p>
              </div>
              <div className="mt-3 pt-2 border-t border-white/5 flex items-center justify-between text-xs text-slate-400">
                <span className="text-[10px] font-mono">Elevation & Panning</span>
                <span className="text-blue-400 font-medium text-xs flex items-center gap-0.5">
                  <span>Spatial</span>
                  <ArrowRight className="w-3 h-3" />
                </span>
              </div>
            </div>

            {/* Card 4: Speaker Configuration */}
            <div
              onClick={() => onNavigate('speakers')}
              className="group rounded-2xl border border-white/5 bg-[#0b101c]/80 p-4 hover:border-cyan-500/40 hover:bg-[#0f172a] transition-all cursor-pointer shadow-lg flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center group-hover:scale-105 transition-transform">
                    <Speaker className="w-4 h-4" />
                  </div>
                  <span className="text-[9px] font-mono text-amber-400 bg-amber-950/40 px-2 py-0.5 rounded border border-amber-800/40">
                    13.1 Channels
                  </span>
                </div>
                <h3 className="text-sm font-bold text-white group-hover:text-amber-300 transition-colors">
                  13.1 Speaker Management
                </h3>
                <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">
                  Individual channel trims, millisecond delays, phase inversion, and test tone pink noise.
                </p>
              </div>
              <div className="mt-3 pt-2 border-t border-white/5 flex items-center justify-between text-xs text-slate-400">
                <span className="text-[10px] font-mono">Pink Noise & Voice ID</span>
                <span className="text-amber-400 font-medium text-xs flex items-center gap-0.5">
                  <span>Manage</span>
                  <ArrowRight className="w-3 h-3" />
                </span>
              </div>
            </div>

            {/* Card 5: Bass Management */}
            <div
              onClick={() => onNavigate('bass')}
              className="group rounded-2xl border border-white/5 bg-[#0b101c]/80 p-4 hover:border-cyan-500/40 hover:bg-[#0f172a] transition-all cursor-pointer shadow-lg flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="w-9 h-9 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 flex items-center justify-center group-hover:scale-105 transition-transform">
                    <Volume2 className="w-4 h-4" />
                  </div>
                  <span className="text-[9px] font-mono text-red-400 bg-red-950/40 px-2 py-0.5 rounded border border-red-800/40">
                    Sub Crossover
                  </span>
                </div>
                <h3 className="text-sm font-bold text-white group-hover:text-red-300 transition-colors">
                  Bass Management
                </h3>
                <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">
                  40-200Hz crossover, psychoacoustic bass harmonics synthesis, and dynamic woofer limiting.
                </p>
              </div>
              <div className="mt-3 pt-2 border-t border-white/5 flex items-center justify-between text-xs text-slate-400">
                <span className="text-[10px] font-mono">{state.bass.crossoverFrequency} Hz Split</span>
                <span className="text-red-400 font-medium text-xs flex items-center gap-0.5">
                  <span>Tune Sub</span>
                  <ArrowRight className="w-3 h-3" />
                </span>
              </div>
            </div>

            {/* Card 6: Audio Analyzer */}
            <div
              onClick={() => onNavigate('analyzer')}
              className="group rounded-2xl border border-white/5 bg-[#0b101c]/80 p-4 hover:border-cyan-500/40 hover:bg-[#0f172a] transition-all cursor-pointer shadow-lg flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center group-hover:scale-105 transition-transform">
                    <Activity className="w-4 h-4" />
                  </div>
                  <span className="text-[9px] font-mono text-emerald-400 bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-800/40">
                    Real-Time FFT
                  </span>
                </div>
                <h3 className="text-sm font-bold text-white group-hover:text-emerald-300 transition-colors">
                  Audio Analyzer
                </h3>
                <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">
                  2048-point FFT spectrum, oscilloscope, True Peak / RMS meters, and LUFS loudness.
                </p>
              </div>
              <div className="mt-3 pt-2 border-t border-white/5 flex items-center justify-between text-xs text-slate-400">
                <span className="text-[10px] font-mono">Phase & Loudness</span>
                <span className="text-emerald-400 font-medium text-xs flex items-center gap-0.5">
                  <span>Analyze</span>
                  <ArrowRight className="w-3 h-3" />
                </span>
              </div>
            </div>
          </div>

          {/* Quick Preset Selector Ribbon for Android TV Remote Navigation */}
          <div className="rounded-2xl border border-white/10 bg-[#080d19] p-4 shadow-xl">
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-[11px] font-mono uppercase tracking-wider text-slate-300 font-bold flex items-center gap-1.5">
                <Disc className="w-3.5 h-3.5 text-cyan-400" />
                <span>Quick Cinema Sound Presets (1-Click Remote Selection)</span>
              </span>
              <button
                onClick={() => onNavigate('presets')}
                className="text-xs text-cyan-400 hover:text-cyan-300 flex items-center gap-1 font-semibold"
              >
                <span>View All 12</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {FACTORY_PRESETS.slice(0, 4).map((p) => {
                const isSelected = state.currentPresetId === p.id;
                return (
                  <button
                    key={p.id}
                    onClick={() => engine.loadPreset(p)}
                    className={`p-2.5 rounded-xl border text-left transition-all ${
                      isSelected
                        ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/50 shadow-[0_0_12px_rgba(0,240,255,0.2)]'
                        : 'bg-black/30 text-slate-300 hover:text-white border-white/5 hover:bg-slate-800'
                    }`}
                  >
                    <div className="text-[10px] font-mono text-cyan-400 font-bold uppercase truncate">
                      {p.category}
                    </div>
                    <div className="text-xs font-bold truncate mt-0.5">{p.name}</div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
