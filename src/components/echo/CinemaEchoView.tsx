/**
 * True Theater EQ - Cinema Echo Engine View
 * Developed by Raj Parwar
 * Optimized for Android TV Landscape & Widescreen Displays.
 * Side-by-side panoramic layout: Ray-tracing room diagram + All 12 acoustic sliders.
 * STRICT RULE: All horizontal sliders, no knobs anywhere!
 */
import React from 'react';
import { Sparkles, Power, Layers } from 'lucide-react';
import { AudioEngine } from '../../audio/AudioEngine';
import { AudioEngineState, CinemaRoomType } from '../../audio/types';
import { TheaterSlider } from '../common/TheaterSlider';
import { CINEMA_ROOM_PROFILES } from '../../audio/cinemaAcoustics';

interface CinemaEchoViewProps {
  state: AudioEngineState;
  accentColor: 'blue' | 'purple' | 'gold';
}

export const CinemaEchoView: React.FC<CinemaEchoViewProps> = ({ state, accentColor }) => {
  const engine = AudioEngine.getInstance();
  const echo = state.echo;
  const currentProfile = CINEMA_ROOM_PROFILES[echo.roomType];

  const handleToggleEcho = () => {
    engine.updateEchoConfig((d) => {
      d.enabled = !d.enabled;
    });
  };

  const handleSelectRoomType = (type: CinemaRoomType) => {
    const prof = CINEMA_ROOM_PROFILES[type];
    engine.updateEchoConfig((d) => {
      d.roomType = type;
      d.roomSize = prof.defaultSize;
      d.reverbDecayTime = prof.defaultDecay;
      d.hfDamping = prof.defaultHfDamp;
      d.diffusion = prof.defaultDiffusion;
      d.wallAbsorption = prof.defaultAbsorption;
      d.preDelay = prof.preDelay;
    });
  };

  return (
    <div className="space-y-4">
      {/* Top Header Strip */}
      <div className="rounded-2xl border border-white/10 bg-gradient-to-r from-[#0c0d1c] via-[#090b17] to-[#070912] p-4 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              onClick={handleToggleEcho}
              className={`w-11 h-11 rounded-xl flex items-center justify-center transition-all shadow-lg active:scale-95 shrink-0 ${
                echo.enabled
                  ? 'bg-gradient-to-br from-purple-500 to-indigo-600 text-white shadow-[0_0_15px_rgba(168,85,247,0.5)] border border-purple-400/40'
                  : 'bg-slate-800 text-slate-500 hover:text-slate-300'
              }`}
              title="Toggle Cinema Echo Engine"
            >
              <Power className="w-5 h-5" />
            </button>

            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg sm:text-xl font-black tracking-tight text-white uppercase flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-purple-400" />
                  <span>Cinema Echo Engine</span>
                </h1>
                <span className="text-[10px] font-mono uppercase bg-purple-950/80 text-purple-300 border border-purple-800/40 px-2 py-0.5 rounded font-bold">
                  {echo.enabled ? 'Auditorium DSP Active' : 'Bypassed'}
                </span>
                <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950/50 px-2 py-0.5 rounded border border-cyan-800/40 hidden md:inline">
                  Android TV Landscape Mode
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Multi-tap specular reflections, air absorption damping, and Sabine room acoustic modeling.
              </p>
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="flex items-center gap-2 text-xs font-mono">
            <div className="px-3 py-1 rounded-lg bg-black/40 border border-white/5">
              <span className="text-slate-400 block text-[9px]">Volume</span>
              <span className="text-purple-300 font-bold">{echo.roomSize} m³</span>
            </div>
            <div className="px-3 py-1 rounded-lg bg-black/40 border border-white/5">
              <span className="text-slate-400 block text-[9px]">RT60 Decay</span>
              <span className="text-purple-300 font-bold">{echo.reverbDecayTime.toFixed(1)}s</span>
            </div>
            <div className="px-3 py-1 rounded-lg bg-black/40 border border-white/5">
              <span className="text-slate-400 block text-[9px]">Wet Mix</span>
              <span className="text-purple-300 font-bold">{echo.wetDryMix}%</span>
            </div>
          </div>
        </div>
      </div>

      {/* PANORAMIC SIDE-BY-SIDE WIDESCREEN GRID FOR ANDROID TV */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Left Column (5 of 12 cols): Room Presets & 2D Ray-Tracing Floorplan Diagram */}
        <div className="lg:col-span-5 space-y-3 flex flex-col justify-between">
          {/* Room Profile Cards */}
          <div className="rounded-2xl border border-white/10 bg-[#090d19] p-3.5 shadow-xl">
            <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block mb-2">
              Auditorium Architectural Presets
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
              {(Object.keys(CINEMA_ROOM_PROFILES) as CinemaRoomType[]).map((type) => {
                const prof = CINEMA_ROOM_PROFILES[type];
                const isSelected = echo.roomType === type;
                return (
                  <button
                    key={type}
                    onClick={() => handleSelectRoomType(type)}
                    className={`p-2 rounded-xl text-left border transition-all flex flex-col justify-between ${
                      isSelected
                        ? 'bg-purple-950/40 border-purple-500/60 text-white shadow-[0_0_12px_rgba(168,85,247,0.3)]'
                        : 'bg-[#060a14] border-white/5 text-slate-400 hover:text-white hover:bg-slate-800'
                    }`}
                  >
                    <span className="text-[11px] font-bold leading-tight line-clamp-1">
                      {prof.name}
                    </span>
                    <span className="text-[9px] font-mono text-purple-400/80 mt-0.5">
                      {prof.defaultSize}m³ · {prof.defaultDecay}s
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Scaled 2D Cinema Auditorium Floorplan Visualizer */}
          <div className="rounded-2xl border border-white/10 bg-[#070a13] p-3.5 shadow-xl flex-1 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                Acoustic Ray-Tracing Floorplan
              </span>
              <span className="text-[10px] font-mono text-purple-400">
                HF Air Damp: {echo.hfDamping >= 1000 ? `${(echo.hfDamping / 1000).toFixed(1)} kHz` : `${echo.hfDamping} Hz`}
              </span>
            </div>

            <div className="relative h-44 w-full bg-[#05070e] rounded-xl border border-white/5 overflow-hidden flex items-center justify-center p-2">
              <svg viewBox="0 0 650 180" className="w-full h-full">
                {/* Proscenium / Screen wall */}
                <rect x="40" y="20" width="12" height="140" rx="3" fill="#38bdf8" opacity="0.8" />
                <text x="30" y="95" fill="#38bdf8" fontSize="9" transform="rotate(-90 30,95)" textAnchor="middle" fontFamily="Outfit">
                  SCREEN
                </text>

                {/* Side acoustic baffling & stadium wall */}
                <path d="M 52 20 L 610 10 L 610 170 L 52 160 Z" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="1.5" />

                {/* Stadium Seating rows */}
                {[180, 240, 300, 360, 420, 480, 540, 600].map((rx, idx) => (
                  <line
                    key={idx}
                    x1={rx}
                    y1={20 + idx * 2}
                    x2={rx}
                    y2={160 - idx * 2}
                    stroke="rgba(168, 85, 247, 0.25)"
                    strokeDasharray="2 3"
                    strokeWidth="1"
                  />
                ))}

                {/* Listener Position */}
                <circle cx="360" cy="90" r="7" fill="#00f0ff" className="filter drop-shadow-[0_0_8px_rgba(0,240,255,0.8)]" />
                <text x="360" y="110" fill="#00f0ff" fontSize="8" textAnchor="middle" fontFamily="Outfit">
                  SWEET SPOT
                </text>

                {/* Speakers */}
                <circle cx="65" cy="45" r="4" fill="#a855f7" />
                <circle cx="65" cy="90" r="5" fill="#f59e0b" />
                <circle cx="65" cy="135" r="4" fill="#a855f7" />

                {/* Direct Sound Wave */}
                <line x1="70" y1="90" x2="353" y2="90" stroke="#f59e0b" strokeWidth="2" strokeDasharray="5 2" />

                {/* Early Reflection Rays */}
                <polyline
                  points="65,45 320,15 360,90"
                  fill="none"
                  stroke="#00f0ff"
                  strokeWidth="1.5"
                  opacity={echo.earlyReflectionsLevel / 100}
                />
                <polyline
                  points="65,135 320,165 360,90"
                  fill="none"
                  stroke="#00f0ff"
                  strokeWidth="1.5"
                  opacity={echo.earlyReflectionsLevel / 100}
                />

                {/* Diffuse Reverberation Cloud */}
                <ellipse
                  cx="370"
                  cy="90"
                  rx={55 + (echo.roomSize / 2500) * 75}
                  ry={30 + (echo.roomSize / 2500) * 40}
                  fill="none"
                  stroke="rgba(168, 85, 247, 0.35)"
                  strokeDasharray="5 5"
                  strokeWidth="1"
                />
              </svg>
            </div>
            <p className="text-[11px] text-slate-400 mt-2 italic line-clamp-1">
              "{currentProfile.description}"
            </p>
          </div>
        </div>

        {/* Right Column (7 of 12 cols): All 12 Acoustic Horizontal Sliders */}
        <div className="lg:col-span-7 rounded-2xl border border-white/10 bg-[#090e1b] p-4 shadow-xl">
          <div className="flex items-center justify-between mb-3 border-b border-white/5 pb-2">
            <h2 className="text-xs sm:text-sm font-bold text-slate-200 uppercase tracking-wider">
              Auditorium Acoustic Parameters (All 12 Horizontal Sliders)
            </h2>
            <span className="text-[10px] font-mono text-purple-400">
              100% On-Screen Landscape Layout
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {/* 1. Wet / Dry Mix */}
            <TheaterSlider
              label="Wet / Dry Reverb Balance"
              sublabel="Auditorium Ambiance Ratio"
              value={echo.wetDryMix}
              min={0}
              max={100}
              step={1}
              unit="%"
              defaultValue={28}
              accentColor="purple"
              compact
              onChange={(val) =>
                engine.updateEchoConfig((d) => {
                  d.wetDryMix = val;
                })
              }
            />

            {/* 2. Room Size */}
            <TheaterSlider
              label="Auditorium Volume"
              sublabel="Acoustic Spatial Dimension"
              value={echo.roomSize}
              min={200}
              max={2500}
              step={25}
              unit="m³"
              defaultValue={1200}
              accentColor="purple"
              compact
              minLabel="200 m³"
              maxLabel="2500 m³"
              onChange={(val) =>
                engine.updateEchoConfig((d) => {
                  d.roomSize = val;
                })
              }
            />

            {/* 3. Early Reflections Level */}
            <TheaterSlider
              label="Early Reflections Level"
              sublabel="Proscenium & Sidewall Bounces"
              value={echo.earlyReflectionsLevel}
              min={0}
              max={100}
              step={1}
              unit="%"
              defaultValue={45}
              accentColor="blue"
              compact
              onChange={(val) =>
                engine.updateEchoConfig((d) => {
                  d.earlyReflectionsLevel = val;
                })
              }
            />

            {/* 4. Reverb Decay Time (RT60) */}
            <TheaterSlider
              label="Reverb Decay Time (RT60)"
              sublabel="Auditorium Reverb Duration"
              value={echo.reverbDecayTime}
              min={0.3}
              max={6.0}
              step={0.1}
              unit="s"
              defaultValue={1.4}
              accentColor="purple"
              compact
              onChange={(val) =>
                engine.updateEchoConfig((d) => {
                  d.reverbDecayTime = val;
                })
              }
            />

            {/* 5. Pre-Delay */}
            <TheaterSlider
              label="Echo Pre-Delay"
              sublabel="First Wall Reflection Arrival"
              value={echo.preDelay}
              min={0}
              max={120}
              step={1}
              unit="ms"
              defaultValue={20}
              accentColor="gold"
              compact
              onChange={(val) =>
                engine.updateEchoConfig((d) => {
                  d.preDelay = val;
                })
              }
            />

            {/* 6. Echo Delay */}
            <TheaterSlider
              label="Auditorium Slapback Delay"
              sublabel="Rear Wall Distance Echo"
              value={echo.echoDelay}
              min={10}
              max={400}
              step={5}
              unit="ms"
              defaultValue={35}
              accentColor="purple"
              compact
              onChange={(val) =>
                engine.updateEchoConfig((d) => {
                  d.echoDelay = val;
                })
              }
            />

            {/* 7. Diffusion */}
            <TheaterSlider
              label="Acoustic Diffusion"
              sublabel="Baffle Density & Scattering"
              value={echo.diffusion}
              min={0}
              max={100}
              step={1}
              unit="%"
              defaultValue={85}
              accentColor="blue"
              compact
              onChange={(val) =>
                engine.updateEchoConfig((d) => {
                  d.diffusion = val;
                })
              }
            />

            {/* 8. High-Frequency Air Damping */}
            <TheaterSlider
              label="HF Atmospheric Damping"
              sublabel="Air Absorption Over Distance"
              value={echo.hfDamping}
              min={1000}
              max={16000}
              step={100}
              unit="Hz"
              defaultValue={6500}
              accentColor="gold"
              compact
              minLabel="1.0 kHz"
              maxLabel="16.0 kHz"
              formatValue={(v) => (v >= 1000 ? `${(v / 1000).toFixed(1)} kHz` : `${v} Hz`)}
              onChange={(val) =>
                engine.updateEchoConfig((d) => {
                  d.hfDamping = val;
                })
              }
            />

            {/* 9. Low Cut Filter */}
            <TheaterSlider
              label="Echo Low-Cut Filter"
              sublabel="Cleans Up Sub Mud in Reverb"
              value={echo.lowCut}
              min={20}
              max={500}
              step={5}
              unit="Hz"
              defaultValue={40}
              accentColor="blue"
              compact
              onChange={(val) =>
                engine.updateEchoConfig((d) => {
                  d.lowCut = val;
                })
              }
            />

            {/* 10. High Cut Filter */}
            <TheaterSlider
              label="Echo High-Cut Filter"
              sublabel="Curtains Reverb Sibilance"
              value={echo.highCut}
              min={2000}
              max={20000}
              step={250}
              unit="Hz"
              defaultValue={16000}
              accentColor="purple"
              compact
              minLabel="2.0 kHz"
              maxLabel="20.0 kHz"
              formatValue={(v) => `${(v / 1000).toFixed(1)} kHz`}
              onChange={(val) =>
                engine.updateEchoConfig((d) => {
                  d.highCut = val;
                })
              }
            />

            {/* 11. Spatial Echo Spread */}
            <TheaterSlider
              label="Spatial Echo Spread"
              sublabel="Stereo Reflection Width"
              value={echo.spatialEchoSpread}
              min={0}
              max={100}
              step={1}
              unit="%"
              defaultValue={80}
              accentColor="blue"
              compact
              onChange={(val) =>
                engine.updateEchoConfig((d) => {
                  d.spatialEchoSpread = val;
                })
              }
            />

            {/* 12. Wall Absorption */}
            <TheaterSlider
              label="Wall Absorption Coefficient"
              sublabel="Acoustic Panels & Drapery"
              value={echo.wallAbsorption}
              min={10}
              max={90}
              step={1}
              unit="%"
              defaultValue={55}
              accentColor="gold"
              compact
              minLabel="10% (Hard)"
              maxLabel="90% (Soft)"
              onChange={(val) =>
                engine.updateEchoConfig((d) => {
                  d.wallAbsorption = val;
                })
              }
            />
          </div>
        </div>
      </div>
    </div>
  );
};
