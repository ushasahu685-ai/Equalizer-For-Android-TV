/**
 * TRUE THEATER EQ - Cinema Bass Management View
 * Developed by Raj Parwar
 * Subwoofer crossover (Linkwitz-Riley 24dB/oct), psychoacoustic sub-harmonic synthesis,
 * dynamic woofer limiter, and LFE trim.
 * MANDATORY REQUIREMENT: 100% Horizontal sliders only, ZERO knobs/dials anywhere!
 * Optimized for Android TV 16:9 Landscape & Widescreen display.
 */
import React from 'react';
import { Volume2, Power, Layers, Activity, Sliders, ShieldAlert, Sparkles, Check } from 'lucide-react';
import { AudioEngine } from '../../audio/AudioEngine';
import { AudioEngineState } from '../../audio/types';
import { TheaterSlider } from '../common/TheaterSlider';

interface BassManagementViewProps {
  state: AudioEngineState;
  accentColor: 'blue' | 'purple' | 'gold';
}

export const BassManagementView: React.FC<BassManagementViewProps> = ({ state, accentColor }) => {
  const engine = AudioEngine.getInstance();
  const bass = state.bass;

  const handleToggleBass = () => {
    engine.updateState((d) => {
      d.bass.enabled = !d.bass.enabled;
    });
  };

  const crossoverPresets = [
    { label: 'THX Reference', freq: 80, desc: 'THX Certified Theater standard' },
    { label: 'Tower Speakers', freq: 50, desc: 'Large floor-standing speakers' },
    { label: 'Soundbar ARC', freq: 110, desc: 'Soundbar & wireless subwoofer' },
    { label: 'Small TV Satellites', freq: 150, desc: 'Compact TV speakers & satellites' },
  ];

  return (
    <div className="space-y-4">
      {/* Top Panoramic Header Strip */}
      <div className="rounded-2xl border border-white/10 bg-gradient-to-r from-[#170a0a] via-[#10080f] to-[#080812] p-4 sm:p-5 shadow-2xl relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <button
              onClick={handleToggleBass}
              className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all shadow-lg active:scale-95 shrink-0 ${
                bass.enabled
                  ? 'bg-gradient-to-br from-red-500 to-amber-600 text-white shadow-[0_0_15px_rgba(239,68,68,0.5)] border border-red-400/40'
                  : 'bg-slate-800 text-slate-500 hover:text-slate-300'
              }`}
              title="Toggle Subwoofer Bass Management"
            >
              <Power className="w-6 h-6" />
            </button>

            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white uppercase flex items-center gap-2">
                  <Volume2 className="w-6 h-6 text-red-400" />
                  <span>Cinema Bass Management</span>
                </h1>
                <span className="text-[10px] font-mono uppercase bg-red-950/80 text-red-300 border border-red-800/40 px-2 py-0.5 rounded font-bold">
                  {bass.enabled ? 'Subwoofer DSP Active' : 'Direct Full-Range Pass'}
                </span>
                <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950/50 border border-cyan-800/40 px-2 py-0.5 rounded hidden sm:inline">
                  Developed by Raj Parwar
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                4th-Order 24 dB/Octave Linkwitz-Riley Crossover, Psychoacoustic Sub-Harmonic Synthesis, and Woofer Excursion Limiting.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 text-xs font-mono shrink-0">
            <div className="px-3 py-1.5 rounded-lg bg-black/40 border border-white/5">
              <span className="text-slate-400 block text-[10px]">Crossover</span>
              <span className="text-red-400 font-bold">{bass.crossoverFrequency} Hz</span>
            </div>
            <div className="px-3 py-1.5 rounded-lg bg-black/40 border border-white/5">
              <span className="text-slate-400 block text-[10px]">Harmonics</span>
              <span className="text-amber-400 font-bold">{bass.subHarmonicSynthesis}%</span>
            </div>
            <div className="px-3 py-1.5 rounded-lg bg-black/40 border border-white/5">
              <span className="text-slate-400 block text-[10px]">Limiter</span>
              <span className="text-cyan-400 font-bold">{bass.dynamicBassLimiter}%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Panoramic Split Layout for Android TV Landscape (Side-by-Side) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Left Column (5 Cols): Crossover Visualizer & Acoustic Specs */}
        <div className="xl:col-span-5 space-y-4">
          {/* Interactive Linkwitz-Riley Crossover Diagram */}
          <div className="rounded-2xl border border-white/10 bg-[#080a13] p-4 sm:p-5 shadow-xl">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-mono uppercase tracking-wider text-slate-300 font-bold flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-red-400" />
                <span>24 dB/Oct Linkwitz-Riley Crossover Split</span>
              </span>
              <span className="text-xs font-mono text-red-400 font-bold">
                fc = {bass.crossoverFrequency} Hz (-6 dB)
              </span>
            </div>

            <div className="relative h-44 w-full bg-[#05060d] rounded-xl border border-white/5 overflow-hidden flex items-center justify-center p-2">
              <svg viewBox="0 0 600 160" className="w-full h-full">
                {/* Horizontal dB Grid lines */}
                <line x1="20" y1="28" x2="580" y2="28" stroke="rgba(255,255,255,0.06)" />
                <line x1="20" y1="78" x2="580" y2="78" stroke="rgba(255,255,255,0.12)" strokeDasharray="3 3" />
                <line x1="20" y1="130" x2="580" y2="130" stroke="rgba(255,255,255,0.06)" />

                <text x="25" y="22" fill="#777" fontSize="9" fontFamily="monospace">0 dB (Passband)</text>
                <text x="25" y="73" fill="#999" fontSize="9" fontFamily="monospace">-6 dB (Summing Point)</text>
                <text x="25" y="125" fill="#555" fontSize="9" fontFamily="monospace">-24 dB (Stopband)</text>

                {/* Compute crossover X coordinate in log space (20Hz to 1000Hz) */}
                {(() => {
                  const minF = 20;
                  const maxF = 1000;
                  const crossX =
                    45 +
                    ((Math.log10(bass.crossoverFrequency) - Math.log10(minF)) /
                      (Math.log10(maxF) - Math.log10(minF))) *
                      510;

                  // Subwoofer Low-pass Curve (Red)
                  const subPath = `M 45 28 L ${crossX - 55} 28 Q ${crossX} 28, ${crossX} 78 T ${crossX + 85} 145 L 580 150`;

                  // Satellite High-pass Curve (Cyan)
                  const satPath = `M 45 150 L ${crossX - 85} 145 Q ${crossX} 128, ${crossX} 78 T ${crossX + 55} 28 L 580 28`;

                  return (
                    <>
                      {/* Vertical Crossover dashed line */}
                      <line
                        x1={crossX}
                        y1="10"
                        x2={crossX}
                        y2="150"
                        stroke="#ef4444"
                        strokeWidth="1.5"
                        strokeDasharray="4 4"
                      />
                      <text
                        x={crossX}
                        y="15"
                        fill="#ef4444"
                        fontSize="9"
                        fontWeight="bold"
                        textAnchor="middle"
                        fontFamily="Outfit, sans-serif"
                      >
                        {bass.crossoverFrequency} Hz
                      </text>

                      {/* Subwoofer Curve */}
                      <path
                        d={subPath}
                        fill="none"
                        stroke="#ef4444"
                        strokeWidth="2.5"
                        className="filter drop-shadow-[0_0_8px_rgba(239,68,68,0.7)]"
                      />
                      <text x="75" y="46" fill="#ef4444" fontSize="10" fontWeight="bold">
                        SUBWOOFER / LFE
                      </text>

                      {/* Satellite Speakers Curve */}
                      <path
                        d={satPath}
                        fill="none"
                        stroke="#38bdf8"
                        strokeWidth="2.5"
                        className="filter drop-shadow-[0_0_8px_rgba(56,189,248,0.7)]"
                      />
                      <text x="430" y="46" fill="#38bdf8" fontSize="10" fontWeight="bold">
                        13.1 MAIN SATELLITES
                      </text>
                    </>
                  );
                })()}
              </svg>
            </div>

            {/* Quick Crossover Frequency Presets for TV Remote */}
            <div className="mt-3">
              <span className="text-[10px] font-mono uppercase text-slate-400 block mb-1.5">
                Quick Acoustic Crossover Targets (Remote Selectable)
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                {crossoverPresets.map((cp) => (
                  <button
                    key={cp.freq}
                    onClick={() =>
                      engine.updateState((d) => {
                        d.bass.crossoverFrequency = cp.freq;
                      })
                    }
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-mono font-semibold transition-all border text-left ${
                      bass.crossoverFrequency === cp.freq
                        ? 'bg-red-500/20 text-red-300 border-red-500/50 shadow-sm'
                        : 'bg-black/40 text-slate-400 hover:text-white border-white/5 hover:bg-slate-800'
                    }`}
                  >
                    <div className="text-[10px] text-slate-400 truncate">{cp.label}</div>
                    <div className="text-xs font-bold text-red-400">{cp.freq} Hz</div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Subwoofer Acoustic Specs Card */}
          <div className="rounded-2xl border border-white/10 bg-[#090e1b] p-4 shadow-xl">
            <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block mb-2">
              Cinema Subwoofer Acoustic Specs
            </span>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-2.5 rounded-xl bg-black/30 border border-white/5">
                <span className="text-[10px] text-slate-400 block">Filter Topology</span>
                <span className="font-bold text-white">Linkwitz-Riley 4th-Order</span>
              </div>
              <div className="p-2.5 rounded-xl bg-black/30 border border-white/5">
                <span className="text-[10px] text-slate-400 block">Attenuation Slope</span>
                <span className="font-bold text-red-400">24 dB / Octave</span>
              </div>
              <div className="p-2.5 rounded-xl bg-black/30 border border-white/5">
                <span className="text-[10px] text-slate-400 block">Acoustic Phase</span>
                <span className="font-bold text-emerald-400">0° Zero Phase Error</span>
              </div>
              <div className="p-2.5 rounded-xl bg-black/30 border border-white/5">
                <span className="text-[10px] text-slate-400 block">LFE Dedicated Sub</span>
                <span className="font-bold text-amber-400">13.1 Channel Routed</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column (7 Cols): All 5 Bass Sliders (STRICTLY HORIZONTAL SLIDERS ONLY) */}
        <div className="xl:col-span-7">
          <div className="rounded-2xl border border-white/10 bg-[#090e1b] p-5 shadow-xl h-full flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4 border-b border-white/5 pb-3">
                <div>
                  <h2 className="text-sm font-bold text-slate-100 uppercase tracking-wider flex items-center gap-2">
                    <Sliders className="w-4 h-4 text-red-400" />
                    <span>Low-End Cinema DSP Parameters (Horizontal Sliders Only)</span>
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Navigate via Android TV D-Pad (Left/Right adjust, Up/Down scroll) or touch.
                  </p>
                </div>
                <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-red-950/60 text-red-300 border border-red-800/40">
                  5 Active Controls
                </span>
              </div>

              {/* Sliders Grid in 2 columns on landscape screens */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* 1. Crossover Frequency */}
                <div className="md:col-span-2">
                  <TheaterSlider
                    label="Subwoofer Crossover Frequency"
                    sublabel="Acoustic Hand-off from Main Speakers to Subwoofer"
                    value={bass.crossoverFrequency}
                    min={40}
                    max={200}
                    step={5}
                    unit="Hz"
                    defaultValue={80}
                    accentColor="gold"
                    minLabel="40 Hz (Large Towers)"
                    maxLabel="200 Hz (Small TV)"
                    onChange={(val) =>
                      engine.updateState((d) => {
                        d.bass.crossoverFrequency = val;
                      })
                    }
                  />
                </div>

                {/* 2. Sub-Bass Boost */}
                <TheaterSlider
                  label="Sub-Bass Visceral Boost"
                  sublabel="42 Hz Deep Cinema Earthquake Rumble"
                  value={bass.subBassBoost}
                  min={0}
                  max={12}
                  step={0.5}
                  unit="dB"
                  defaultValue={3.5}
                  accentColor="blue"
                  onChange={(val) =>
                    engine.updateState((d) => {
                      d.bass.subBassBoost = val;
                    })
                  }
                />

                {/* 3. Psychoacoustic Sub-Harmonic Synthesis */}
                <TheaterSlider
                  label="Psychoacoustic Bass Synthesis"
                  sublabel="Synthesizes Upper Harmonics for Small Speakers"
                  value={bass.subHarmonicSynthesis}
                  min={0}
                  max={100}
                  step={1}
                  unit="%"
                  defaultValue={40}
                  accentColor="purple"
                  onChange={(val) =>
                    engine.updateState((d) => {
                      d.bass.subHarmonicSynthesis = val;
                    })
                  }
                />

                {/* 4. Dynamic Bass Limiter */}
                <TheaterSlider
                  label="Dynamic Bass Limiter"
                  sublabel="Prevents Woofer Distortion on Explosions"
                  value={bass.dynamicBassLimiter}
                  min={0}
                  max={100}
                  step={1}
                  unit="%"
                  defaultValue={60}
                  accentColor="blue"
                  onChange={(val) =>
                    engine.updateState((d) => {
                      d.bass.dynamicBassLimiter = val;
                    })
                  }
                />

                {/* 5. LFE Channel Trim */}
                <TheaterSlider
                  label="LFE Channel Dedicated Trim"
                  sublabel="Movie Soundtrack .1 Effects Level"
                  value={bass.lfeTrim}
                  min={-12}
                  max={6}
                  step={0.5}
                  unit="dB"
                  defaultValue={0}
                  accentColor="gold"
                  onChange={(val) =>
                    engine.updateState((d) => {
                      d.bass.lfeTrim = val;
                    })
                  }
                />
              </div>
            </div>

            {/* Bottom Quick-Action Buttons */}
            <div className="mt-5 pt-3 border-t border-white/5 flex items-center justify-between text-xs text-slate-400">
              <span className="font-mono text-[10px]">
                Low-Frequency Effects (LFE) + Sub Summing
              </span>
              <button
                onClick={() =>
                  engine.updateState((d) => {
                    d.bass.crossoverFrequency = 80;
                    d.bass.subBassBoost = 3.5;
                    d.bass.subHarmonicSynthesis = 40;
                    d.bass.dynamicBassLimiter = 60;
                    d.bass.lfeTrim = 0;
                  })
                }
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white font-medium border border-white/5 transition-all text-[11px]"
              >
                Reset Bass DSP to THX Standard
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
