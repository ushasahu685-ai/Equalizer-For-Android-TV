/**
 * True Theater EQ - 3D Spatial Audio & 13.1 Surround Sound View
 * Developed by Raj Parwar
 * Optimized for Android TV Landscape & Widescreen Displays.
 * Side-by-side panoramic layout: 13.1 soundstage visualizer on Left,
 * all 8 spatial sliders on Right in a 2-column compact grid.
 * STRICT RULE: All horizontal sliders, no knobs anywhere!
 */
import React from 'react';
import { Waves, Power, Compass, Sparkles } from 'lucide-react';
import { AudioEngine } from '../../audio/AudioEngine';
import { AudioEngineState } from '../../audio/types';
import { TheaterSlider } from '../common/TheaterSlider';

interface SpatialAudioViewProps {
  state: AudioEngineState;
  accentColor: 'blue' | 'purple' | 'gold';
}

export const SpatialAudioView: React.FC<SpatialAudioViewProps> = ({ state, accentColor }) => {
  const engine = AudioEngine.getInstance();
  const spatial = state.spatial;

  const handleToggleSpatial = () => {
    engine.updateState((d) => {
      d.spatial.enabled = !d.spatial.enabled;
    });
  };

  const handleSelectLayout = (layout: 'stereo' | '2.1' | '5.1' | '7.1' | '7.1.4' | '13.1') => {
    engine.updateState((d) => {
      d.spatial.virtualizationLayout = layout;
    });
  };

  const is13_1 = spatial.virtualizationLayout === '13.1';
  const isAtLeast7 = spatial.virtualizationLayout.includes('7') || is13_1;
  const isHeightActive = spatial.virtualizationLayout === '7.1.4' || is13_1;

  return (
    <div className="space-y-4">
      {/* Top Banner with Power Toggle & Layout Selectors */}
      <div className="rounded-2xl border border-white/10 bg-gradient-to-r from-[#0a1122] via-[#080d19] to-[#060a13] p-4 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              onClick={handleToggleSpatial}
              className={`w-11 h-11 rounded-xl flex items-center justify-center transition-all shadow-lg active:scale-95 shrink-0 ${
                spatial.enabled
                  ? 'bg-gradient-to-br from-cyan-500 to-blue-600 text-slate-950 shadow-[0_0_15px_rgba(0,240,255,0.5)] font-bold'
                  : 'bg-slate-800 text-slate-500 hover:text-slate-300'
              }`}
              title="Toggle 3D Spatial Audio Processing"
            >
              <Power className="w-5 h-5" />
            </button>

            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg sm:text-xl font-black tracking-tight text-white uppercase flex items-center gap-2">
                  <Waves className="w-5 h-5 text-cyan-400" />
                  <span>3D Spatial Audio & 13.1 Surround</span>
                </h1>
                <span className="text-[10px] font-mono uppercase bg-cyan-950/80 text-cyan-300 border border-cyan-800/40 px-2 py-0.5 rounded font-bold">
                  {spatial.enabled ? `${spatial.virtualizationLayout} Active` : 'Stereo Direct'}
                </span>
                <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950/50 px-2 py-0.5 rounded border border-cyan-800/40 hidden md:inline">
                  Android TV Landscape Layout
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Full 13.1 Auro-3D & Atmos virtualization: Wide channels, Height layer, and Voice of God zenith speaker.
              </p>
            </div>
          </div>

          {/* Layout Mode Selector Buttons */}
          <div className="flex items-center gap-1 p-1 bg-[#090d18] rounded-xl border border-white/10 overflow-x-auto max-w-full">
            {(['stereo', '2.1', '5.1', '7.1', '7.1.4', '13.1'] as const).map((layout) => (
              <button
                key={layout}
                onClick={() => handleSelectLayout(layout)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                  spatial.virtualizationLayout === layout
                    ? 'bg-cyan-500 text-slate-950 shadow-md font-extrabold'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                {layout.toUpperCase()} {layout === '13.1' ? 'CINEMA' : ''}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* PANORAMIC SIDE-BY-SIDE WIDESCREEN GRID FOR ANDROID TV */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Left Column (5 of 12 cols): 360° 13.1 Soundstage Floorplan Visualizer */}
        <div className="lg:col-span-5 rounded-2xl border border-white/10 bg-[#070b14] p-3.5 shadow-xl flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
              13.1 Soundstage Horizon & Ceiling Elevation
            </span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-purple-950 text-purple-300 border border-purple-800/40 font-bold">
              13 Speakers + 1 LFE
            </span>
          </div>

          <div className="relative h-64 w-full bg-[#050810] rounded-xl border border-white/5 overflow-hidden flex items-center justify-center p-2">
            <svg viewBox="0 0 520 320" className="w-full h-full max-w-lg">
              {/* Concentric Distance & Elevation Rings */}
              <circle cx="260" cy="160" r="135" fill="none" stroke="rgba(255,255,255,0.06)" strokeDasharray="4 4" />
              <circle cx="260" cy="160" r="95" fill="none" stroke="rgba(0,240,255,0.12)" />
              <circle cx="260" cy="160" r="45" fill="none" stroke="rgba(0,240,255,0.2)" />

              {/* Listener in Center */}
              <circle cx="260" cy="160" r="16" fill="#0c1424" stroke="#00f0ff" strokeWidth="2.5" />
              <polygon points="260,140 255,152 265,152" fill="#00f0ff" />
              <text x="260" y="164" fill="#00f0ff" fontSize="9" fontWeight="bold" textAnchor="middle" fontFamily="Outfit">
                YOU
              </text>

              {/* 1. Center Channel (C) */}
              <circle cx="260" cy="40" r="11" fill="#f59e0b" className="filter drop-shadow-[0_0_8px_rgba(245,158,11,0.8)]" />
              <text x="260" y="44" fill="#000" fontSize="9" fontWeight="bold" textAnchor="middle">C</text>

              {/* 2. Front Left (FL) */}
              <circle cx="170" cy="55" r="10" fill="#38bdf8" className="filter drop-shadow-[0_0_6px_rgba(56,189,248,0.7)]" />
              <text x="170" y="59" fill="#000" fontSize="8" fontWeight="bold" textAnchor="middle">FL</text>

              {/* 3. Front Right (FR) */}
              <circle cx="350" cy="55" r="10" fill="#38bdf8" className="filter drop-shadow-[0_0_6px_rgba(56,189,248,0.7)]" />
              <text x="350" y="59" fill="#000" fontSize="8" fontWeight="bold" textAnchor="middle">FR</text>

              {/* 4. Subwoofer (LFE) */}
              <rect x="295" y="38" width="18" height="18" rx="4" fill="#ef4444" className="filter drop-shadow-[0_0_6px_rgba(239,68,68,0.8)]" />
              <text x="304" y="51" fill="#fff" fontSize="8" fontWeight="bold" textAnchor="middle">SUB</text>

              {/* 5. Front Wide Left (WL - 13.1) */}
              <circle cx="95" cy="90" r="9" fill="#38bdf8" opacity={is13_1 ? 1 : 0.2} className={is13_1 ? "filter drop-shadow-[0_0_6px_rgba(56,189,248,0.8)]" : ""} />
              <text x="95" y="94" fill={is13_1 ? '#000' : '#666'} fontSize="7" fontWeight="bold" textAnchor="middle">WL</text>

              {/* 6. Front Wide Right (WR - 13.1) */}
              <circle cx="425" cy="90" r="9" fill="#38bdf8" opacity={is13_1 ? 1 : 0.2} className={is13_1 ? "filter drop-shadow-[0_0_6px_rgba(56,189,248,0.8)]" : ""} />
              <text x="425" y="94" fill={is13_1 ? '#000' : '#666'} fontSize="7" fontWeight="bold" textAnchor="middle">WR</text>

              {/* 7. Surround Left (SL) */}
              <circle cx="80" cy="160" r="10" fill="#a855f7" opacity={spatial.virtualizationLayout !== 'stereo' && spatial.virtualizationLayout !== '2.1' ? 1 : 0.25} />
              <text x="80" y="164" fill={spatial.virtualizationLayout !== 'stereo' && spatial.virtualizationLayout !== '2.1' ? '#fff' : '#666'} fontSize="8" fontWeight="bold" textAnchor="middle">SL</text>

              {/* 8. Surround Right (SR) */}
              <circle cx="440" cy="160" r="10" fill="#a855f7" opacity={spatial.virtualizationLayout !== 'stereo' && spatial.virtualizationLayout !== '2.1' ? 1 : 0.25} />
              <text x="440" y="164" fill={spatial.virtualizationLayout !== 'stereo' && spatial.virtualizationLayout !== '2.1' ? '#fff' : '#666'} fontSize="8" fontWeight="bold" textAnchor="middle">SR</text>

              {/* 9. Surround Back Left (SBL) */}
              <circle cx="160" cy="260" r="10" fill="#818cf8" opacity={isAtLeast7 ? 1 : 0.25} />
              <text x="160" y="264" fill={isAtLeast7 ? '#fff' : '#666'} fontSize="7" fontWeight="bold" textAnchor="middle">SBL</text>

              {/* 10. Surround Back Right (SBR) */}
              <circle cx="360" cy="260" r="10" fill="#818cf8" opacity={isAtLeast7 ? 1 : 0.25} />
              <text x="360" y="264" fill={isAtLeast7 ? '#fff' : '#666'} fontSize="7" fontWeight="bold" textAnchor="middle">SBR</text>

              {/* 11. Top Front Left (TFL Height) */}
              <circle cx="195" cy="105" r="7" fill="none" stroke="#00f0ff" strokeWidth="2" opacity={isHeightActive ? 1 : 0.2} />
              <text x="195" y="122" fill="#00f0ff" fontSize="7" textAnchor="middle" opacity={isHeightActive ? 1 : 0.3}>TFL</text>

              {/* 12. Top Front Right (TFR Height) */}
              <circle cx="325" cy="105" r="7" fill="none" stroke="#00f0ff" strokeWidth="2" opacity={isHeightActive ? 1 : 0.2} />
              <text x="325" y="122" fill="#00f0ff" fontSize="7" textAnchor="middle" opacity={isHeightActive ? 1 : 0.3}>TFR</text>

              {/* 13. Top Rear Left (TRL Height) */}
              <circle cx="195" cy="215" r="7" fill="none" stroke="#a855f7" strokeWidth="2" opacity={is13_1 ? 1 : 0.2} />
              <text x="195" y="232" fill="#a855f7" fontSize="7" textAnchor="middle" opacity={is13_1 ? 1 : 0.3}>TRL</text>

              {/* 14. Top Rear Right (TRR Height) */}
              <circle cx="325" cy="215" r="7" fill="none" stroke="#a855f7" strokeWidth="2" opacity={is13_1 ? 1 : 0.2} />
              <text x="325" y="232" fill="#a855f7" fontSize="7" textAnchor="middle" opacity={is13_1 ? 1 : 0.3}>TRR</text>

              {/* 15. Voice of God Zenith (TS Overhead) */}
              <circle cx="260" cy="115" r="8" fill="#ec4899" opacity={is13_1 ? 1 : 0.2} className={is13_1 ? "filter drop-shadow-[0_0_8px_rgba(236,72,153,0.9)]" : ""} />
              <text x="260" y="119" fill="#fff" fontSize="6.5" fontWeight="black" textAnchor="middle">VOG</text>
              <text x="260" y="132" fill="#ec4899" fontSize="6" fontWeight="bold" textAnchor="middle" opacity={is13_1 ? 1 : 0.3}>ZENITH (TS)</text>
            </svg>
          </div>

          <div className="flex justify-between items-center text-[10px] font-mono text-slate-400 mt-2 px-1">
            <span>Soundstage: {spatial.soundstageWidth}%</span>
            <span>Elevation: {Math.round((spatial.heightVirtualization / 100) * 45)}°</span>
            <span>Sweet Spot: {spatial.listenerDistance}m</span>
          </div>
        </div>

        {/* Right Column (7 of 12 cols): All 8 Spatial Sliders in a 2-Column Compact Grid */}
        <div className="lg:col-span-7 rounded-2xl border border-white/10 bg-[#090e1b] p-4 shadow-xl">
          <div className="flex items-center justify-between mb-3 border-b border-white/5 pb-2">
            <h2 className="text-xs sm:text-sm font-bold text-slate-200 uppercase tracking-wider">
              13.1 Spatial Controls (All 8 Horizontal Sliders)
            </h2>
            <span className="text-[10px] font-mono text-cyan-400">
              100% On-Screen Landscape Layout
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {/* 1. Surround Immersion */}
            <TheaterSlider
              label="Surround Immersion Level"
              sublabel="Lateral & Rear Spatial Ambience"
              value={spatial.surroundImmersion}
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

            {/* 2. Dialogue Clarity Booster */}
            <TheaterSlider
              label="Dialogue Center Focus"
              sublabel="Targeted 2.4 kHz Speech Isolation"
              value={spatial.dialogueEnhanceLevel}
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

            {/* 3. 13.1 Wide Channel Extension */}
            <TheaterSlider
              label="13.1 Front Wide Extension"
              sublabel="Bridges Front L/R and Side Surrounds"
              value={spatial.wideChannelSpread ?? 80}
              min={0}
              max={100}
              step={1}
              unit="%"
              defaultValue={80}
              accentColor="blue"
              compact
              onChange={(val) =>
                engine.updateState((d) => {
                  d.spatial.wideChannelSpread = val;
                })
              }
            />

            {/* 4. Voice of God (Top Surround Zenith) */}
            <TheaterSlider
              label="Voice of God Zenith (TS)"
              sublabel="Ceiling Overhead Dome Immersion"
              value={spatial.voiceOfGodZenith ?? 75}
              min={0}
              max={100}
              step={1}
              unit="%"
              defaultValue={75}
              accentColor="purple"
              compact
              onChange={(val) =>
                engine.updateState((d) => {
                  d.spatial.voiceOfGodZenith = val;
                })
              }
            />

            {/* 5. Height Channel Virtualization */}
            <TheaterSlider
              label="Atmos Height Virtualization"
              sublabel="7.2 kHz Pinna Notch Elevation"
              value={spatial.heightVirtualization}
              min={0}
              max={100}
              step={1}
              unit="%"
              defaultValue={60}
              accentColor="blue"
              compact
              onChange={(val) =>
                engine.updateState((d) => {
                  d.spatial.heightVirtualization = val;
                })
              }
            />

            {/* 6. Soundstage Width */}
            <TheaterSlider
              label="Soundstage Width Multiplier"
              sublabel="Horizon Beyond Physical Room"
              value={spatial.soundstageWidth}
              min={0}
              max={200}
              step={1}
              unit="%"
              defaultValue={130}
              accentColor="blue"
              compact
              minLabel="0% (Mono)"
              maxLabel="200% (Ultra)"
              onChange={(val) =>
                engine.updateState((d) => {
                  d.spatial.soundstageWidth = val;
                })
              }
            />

            {/* 7. Listener Distance */}
            <TheaterSlider
              label="Listener Sweet-Spot Distance"
              sublabel="Distance to Front Display"
              value={spatial.listenerDistance}
              min={1.0}
              max={5.0}
              step={0.1}
              unit="m"
              defaultValue={3.0}
              accentColor="gold"
              compact
              onChange={(val) =>
                engine.updateState((d) => {
                  d.spatial.listenerDistance = val;
                })
              }
            />

            {/* 8. Virtual Elevation Angle */}
            <TheaterSlider
              label="Virtual Ceiling Inclination"
              sublabel="Acoustic Ceiling Height Angle"
              value={Math.round((spatial.heightVirtualization / 100) * 45)}
              min={0}
              max={45}
              step={1}
              unit="°"
              defaultValue={25}
              accentColor="purple"
              compact
              onChange={(val) =>
                engine.updateState((d) => {
                  d.spatial.heightVirtualization = Math.round((val / 45) * 100);
                })
              }
            />
          </div>
        </div>
      </div>
    </div>
  );
};
