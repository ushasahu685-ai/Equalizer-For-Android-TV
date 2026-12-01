/**
 * True Theater EQ - Professional Multiband Equalizer
 * Developed by Raj Parwar
 * Optimized for Android TV Landscape & Widescreen Displays.
 * All 31 bands, tone stack, and transfer curve displayed across the wide screen.
 * STRICT RULE: All horizontal sliders, no knobs anywhere!
 */
import React, { useMemo } from 'react';
import { RotateCcw, Sliders, ArrowLeftRight, Sparkles, Tv } from 'lucide-react';
import { AudioEngine } from '../../audio/AudioEngine';
import { AudioEngineState, EQBandMode } from '../../audio/types';
import { TheaterSlider } from '../common/TheaterSlider';
import {
  BANDS_31_HZ,
  formatFrequency,
  getFrequenciesForMode,
} from '../../audio/frequencies';

interface EqualizerViewProps {
  state: AudioEngineState;
  accentColor: 'blue' | 'purple' | 'gold';
}

export const EqualizerView: React.FC<EqualizerViewProps> = ({ state, accentColor }) => {
  const engine = AudioEngine.getInstance();
  const activeFrequencies = useMemo(() => getFrequenciesForMode(state.eqMode), [state.eqMode]);

  const handleModeChange = (mode: EQBandMode) => {
    engine.updateState((draft) => {
      draft.eqMode = mode;
    });
  };

  const handleBandChange = (freq: number, gain: number) => {
    engine.setEqBand(freq, gain);
  };

  const handleResetAllBands = () => {
    engine.resetEqBands();
  };

  const handleInvertCurve = () => {
    engine.updateState((draft) => {
      for (const freq of BANDS_31_HZ) {
        draft.eqBands[freq] = -draft.eqBands[freq];
      }
    });
  };

  // Generate SVG curve points for visual frequency response display
  const svgCurvePath = useMemo(() => {
    const width = 800;
    const height = 140;
    const padding = 20;
    const usableW = width - padding * 2;
    const minFreq = 20;
    const maxFreq = 20000;
    const minDb = -12;
    const maxDb = 12;

    const points: { x: number; y: number }[] = [];

    for (const freq of activeFrequencies) {
      const gain = state.eqBands[freq] || 0;
      // Logarithmic X coordinate
      const logMin = Math.log10(minFreq);
      const logMax = Math.log10(maxFreq);
      const logF = Math.log10(freq);
      const x = padding + ((logF - logMin) / (logMax - logMin)) * usableW;

      // Linear Y coordinate (inverted for SVG: 0 at top, height at bottom)
      const normGain = (gain - minDb) / (maxDb - minDb);
      const y = height - (padding + normGain * (height - padding * 2));

      points.push({ x, y });
    }

    if (points.length === 0) return '';

    // Smooth catmull-rom / bezier path
    let path = `M ${points[0].x} ${points[0].y}`;
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[i === 0 ? 0 : i - 1];
      const p1 = points[i];
      const p2 = points[i + 1];
      const p3 = points[i + 2 >= points.length ? points.length - 1 : i + 2];

      const cp1x = p1.x + (p2.x - p0.x) / 6;
      const cp1y = p1.y + (p2.y - p0.y) / 6;
      const cp2x = p2.x - (p3.x - p1.x) / 6;
      const cp2y = p2.y - (p3.y - p1.y) / 6;

      path += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`;
    }

    return path;
  }, [activeFrequencies, state.eqBands]);

  return (
    <div className="space-y-4">
      {/* View Header with Mode Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white uppercase flex items-center gap-2">
              <Sliders className="w-6 h-6 text-cyan-400" />
              <span>Professional Multiband Equalizer</span>
            </h1>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-950 text-cyan-400 border border-cyan-800/40 font-bold hidden sm:inline">
              Android TV Landscape Layout
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Studio-grade ISO 1/3-octave cinema filter bank · 31 standardized bands with real-time transfer curve.
          </p>
        </div>

        {/* EQ Configuration Selector */}
        <div className="flex items-center gap-1.5 p-1 bg-[#0c1220] rounded-xl border border-white/10 self-start sm:self-auto">
          {(['10-band', '15-band', '31-band', 'parametric'] as EQBandMode[]).map((mode) => (
            <button
              key={mode}
              onClick={() => handleModeChange(mode)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                state.eqMode === mode
                  ? 'bg-cyan-500 text-slate-950 shadow-md font-extrabold'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              {mode.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {/* TOP PANORAMIC SPLIT: Left = Acoustic Curve SVG; Right = Tone Stack & Balance */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Left Column: Real-Time Acoustic Transfer Curve (5 cols on wide screens) */}
        <div className="lg:col-span-5 rounded-2xl border border-white/10 bg-[#070b14] p-4 shadow-xl flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
              Acoustic Response Curve
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={handleInvertCurve}
                className="flex items-center gap-1 text-[11px] text-slate-400 hover:text-cyan-400 px-2 py-1 rounded bg-slate-800/60 border border-white/5 transition-colors"
                title="Invert current frequency curve"
              >
                <ArrowLeftRight className="w-3 h-3" />
                <span>Invert</span>
              </button>
              <button
                onClick={handleResetAllBands}
                className="flex items-center gap-1 text-[11px] text-slate-400 hover:text-white px-2 py-1 rounded bg-slate-800/60 border border-white/5 transition-colors"
                title="Reset all bands to 0 dB"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset 0dB</span>
              </button>
            </div>
          </div>

          {/* SVG Curve Display */}
          <div className="relative h-32 w-full bg-[#05080f] rounded-xl border border-white/5 overflow-hidden">
            {/* dB Reference Grid Lines */}
            <div className="absolute inset-0 flex flex-col justify-between py-1.5 px-3 pointer-events-none text-[9px] font-mono text-slate-600">
              <div className="flex justify-between border-b border-white/5 pb-0.5">
                <span>+12 dB</span>
                <span>Max Boost</span>
              </div>
              <div className="flex justify-between border-b border-white/5 pb-0.5">
                <span>+6 dB</span>
              </div>
              <div className="flex justify-between border-b border-cyan-500/20 pb-0.5 text-cyan-500/60">
                <span>0 dB (Unity)</span>
              </div>
              <div className="flex justify-between border-b border-white/5 pb-0.5">
                <span>-6 dB</span>
              </div>
              <div className="flex justify-between">
                <span>-12 dB</span>
                <span>Max Cut</span>
              </div>
            </div>

            <svg
              viewBox="0 0 800 140"
              preserveAspectRatio="none"
              className="w-full h-full relative z-10"
            >
              <line
                x1="20"
                y1="70"
                x2="780"
                y2="70"
                stroke="rgba(0, 240, 255, 0.25)"
                strokeDasharray="4 4"
                strokeWidth="1"
              />

              <defs>
                <linearGradient id="eqCurveGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#00f0ff" stopOpacity="0.3" />
                  <stop offset="50%" stopColor="#38bdf8" stopOpacity="0.08" />
                  <stop offset="100%" stopColor="#a855f7" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {svgCurvePath && (
                <>
                  <path
                    d={`${svgCurvePath} L 780 140 L 20 140 Z`}
                    fill="url(#eqCurveGrad)"
                  />
                  <path
                    d={svgCurvePath}
                    fill="none"
                    stroke="#00f0ff"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    className="filter drop-shadow-[0_0_8px_rgba(0,240,255,0.7)]"
                  />
                </>
              )}
            </svg>
          </div>

          {/* Frequency markers strip */}
          <div className="flex justify-between text-[9px] font-mono text-slate-400 mt-2 px-1">
            <span>20Hz Sub</span>
            <span>250Hz Warmth</span>
            <span>1kHz Voice</span>
            <span>4kHz Speech</span>
            <span>20kHz Air</span>
          </div>
        </div>

        {/* Right Column: Master Tone Stack & Spatial Balance (7 cols on wide screens) */}
        <div className="lg:col-span-7 rounded-2xl border border-white/10 bg-[#090e1b] p-4 shadow-xl flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-xs font-bold text-slate-200 uppercase tracking-wider">
              Master Tone Stack & Spatial Horizon
            </h2>
            <span className="text-[10px] font-mono text-slate-400">All Horizontal Sliders</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            <TheaterSlider
              label="Preamp Gain"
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

            <TheaterSlider
              label="Bass Tone"
              sublabel="Low-Shelf (120 Hz)"
              value={state.bassTone}
              min={-12}
              max={12}
              step={0.5}
              unit="dB"
              defaultValue={0}
              accentColor="blue"
              compact
              onChange={(val) =>
                engine.updateState((d) => {
                  d.bassTone = val;
                })
              }
            />

            <TheaterSlider
              label="Midrange Tone"
              sublabel="Vocal Core (1 kHz)"
              value={state.midTone}
              min={-12}
              max={12}
              step={0.5}
              unit="dB"
              defaultValue={0}
              accentColor="gold"
              compact
              onChange={(val) =>
                engine.updateState((d) => {
                  d.midTone = val;
                })
              }
            />

            <TheaterSlider
              label="Treble Tone"
              sublabel="High-Shelf (6 kHz)"
              value={state.trebleTone}
              min={-12}
              max={12}
              step={0.5}
              unit="dB"
              defaultValue={0}
              accentColor="purple"
              compact
              onChange={(val) =>
                engine.updateState((d) => {
                  d.trebleTone = val;
                })
              }
            />

            <TheaterSlider
              label="Stereo Balance"
              sublabel="L / R Panning"
              value={state.stereoBalance}
              min={-100}
              max={100}
              step={1}
              unit="%"
              defaultValue={0}
              accentColor="blue"
              compact
              minLabel="100% L"
              maxLabel="100% R"
              onChange={(val) =>
                engine.updateState((d) => {
                  d.stereoBalance = val;
                })
              }
            />

            <TheaterSlider
              label="Stereo Width"
              sublabel="Mid-Side Expansion"
              value={state.stereoWidth}
              min={0}
              max={200}
              step={1}
              unit="%"
              defaultValue={100}
              accentColor="purple"
              compact
              minLabel="0% (Mono)"
              maxLabel="200% (Wide)"
              onChange={(val) =>
                engine.updateState((d) => {
                  d.stereoWidth = val;
                })
              }
            />
          </div>
        </div>
      </div>

      {/* BOTTOM WIDESCREEN SECTION: All 31 Bands Displayed Across Screen in 4-6 Columns */}
      <div className="rounded-2xl border border-white/10 bg-[#090d19] p-4 shadow-xl">
        <div className="flex items-center justify-between mb-3 border-b border-white/5 pb-2">
          <div className="flex items-center gap-2">
            <h2 className="text-xs sm:text-sm font-bold text-slate-200 uppercase tracking-wider">
              {state.eqMode.toUpperCase()} Active Frequency Bands
            </h2>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-950/80 text-cyan-400 border border-cyan-800/40 font-bold">
              All {activeFrequencies.length} Bands On Screen
            </span>
          </div>

          <span className="text-xs font-mono text-slate-400 hidden sm:inline">
            Gain: -12 dB to +12 dB · Horizontal Sliders
          </span>
        </div>

        {/* 6-column wide landscape TV layout: Fits all 31 bands in compact rows across the wide TV screen */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2">
          {activeFrequencies.map((freq) => {
            const currentGain = state.eqBands[freq] || 0;
            const formatted = formatFrequency(freq);

            let acousticRole = '';
            if (freq <= 31.5) acousticRole = 'Sub-bass rumble';
            else if (freq === 63 || freq === 80) acousticRole = 'Bass punch';
            else if (freq === 125 || freq === 160) acousticRole = 'Lower warmth';
            else if (freq === 250 || freq === 315) acousticRole = 'Low midrange';
            else if (freq === 1000 || freq === 1250) acousticRole = 'Vocal core';
            else if (freq === 2000 || freq === 3150) acousticRole = 'Intelligibility';
            else if (freq === 6300 || freq === 8000) acousticRole = 'Sibilance';
            else if (freq >= 12500) acousticRole = 'Cinema air';

            return (
              <TheaterSlider
                key={freq}
                label={formatted}
                sublabel={acousticRole}
                value={currentGain}
                min={-12}
                max={12}
                step={0.5}
                unit="dB"
                defaultValue={0}
                compact
                accentColor={freq <= 100 ? 'blue' : freq >= 4000 ? 'purple' : 'gold'}
                onChange={(val) => handleBandChange(freq, val)}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
};
