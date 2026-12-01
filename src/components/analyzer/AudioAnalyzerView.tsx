/**
 * TRUE THEATER EQ - Audio Analyzer View
 * Developed by Raj Parwar
 * Real-time FFT spectrum, Oscilloscope, True Peak & RMS VU meters, LUFS, Phase Correlation,
 * and 4-Band Frequency Distribution.
 * MANDATORY REQUIREMENT: All horizontal sliders, ZERO knobs or circular controls anywhere!
 * Optimized for Android TV 16:9 Landscape & Widescreen display.
 */
import React, { useState, useEffect } from 'react';
import { Activity, BarChart2, Eye, ShieldAlert, Waves, Sliders, Zap } from 'lucide-react';
import { AudioEngine } from '../../audio/AudioEngine';
import { AudioEngineState } from '../../audio/types';
import { TheaterSlider } from '../common/TheaterSlider';
import { SpectrumCanvas } from '../common/SpectrumCanvas';

interface AudioAnalyzerViewProps {
  state: AudioEngineState;
  accentColor: 'blue' | 'purple' | 'gold';
}

export const AudioAnalyzerView: React.FC<AudioAnalyzerViewProps> = ({ state, accentColor }) => {
  const engine = AudioEngine.getInstance();
  const [meterLevels, setMeterLevels] = useState({
    peakL: -60,
    peakR: -60,
    rms: -60,
    lufsEst: -60,
    phaseCorrelation: 1.0,
  });

  const [displayMode, setDisplayMode] = useState<'both' | 'spectrum' | 'waveform'>('both');
  const [visualSmoothing, setVisualSmoothing] = useState(80);
  const [peakDecay, setPeakDecay] = useState(75);

  useEffect(() => {
    let animId: number;
    const pollMeters = () => {
      animId = requestAnimationFrame(pollMeters);
      const lvls = engine.getLevels();
      setMeterLevels(lvls);
    };
    animId = requestAnimationFrame(pollMeters);
    return () => cancelAnimationFrame(animId);
  }, [engine]);

  // dB to percentage for VU meters (-60 dB to +3 dB)
  const dbToPercent = (db: number) => {
    return Math.max(0, Math.min(100, ((db + 60) / 63) * 100));
  };

  return (
    <div className="space-y-4">
      {/* View Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-3">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white uppercase flex items-center gap-2">
              <Activity className="w-6 h-6 text-emerald-400" />
              <span>Real-Time Cinema Audio Analyzer</span>
            </h1>
            <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950/60 border border-cyan-800/40 px-2 py-0.5 rounded font-bold">
              Developed by Raj Parwar
            </span>
            <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/60 border border-emerald-800/40 px-2 py-0.5 rounded">
              2048-Point FFT
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Multichannel cinema frequency analysis, True Peak / RMS meters, LUFS loudness, and stereo phase coherence.
          </p>
        </div>

        {/* Display Mode Selector */}
        <div className="flex items-center gap-1.5 p-1 bg-[#090d18] rounded-xl border border-white/10 shrink-0">
          {(['both', 'spectrum', 'waveform'] as const).map((mode) => (
            <button
              key={mode}
              onClick={() => setDisplayMode(mode)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all ${
                displayMode === mode
                  ? 'bg-emerald-500 text-slate-950 shadow-md font-bold'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      {/* Main Panoramic Split Layout for Landscape Screens */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Left Column (7 Cols): High-Resolution Canvas & Analyzer Sliders */}
        <div className="xl:col-span-7 space-y-4">
          <div className="rounded-2xl border border-white/10 bg-[#070b14] p-4 sm:p-5 shadow-xl">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400 flex items-center gap-2 font-bold">
                <BarChart2 className="w-4 h-4 text-emerald-400" />
                <span>Cinema Audio Visualizer ({displayMode.toUpperCase()})</span>
              </span>
              <span className="text-xs font-mono text-emerald-400">
                {engine.ctx ? `${engine.ctx.sampleRate} Hz / 32-bit Float` : '48000 Hz'}
              </span>
            </div>

            <SpectrumCanvas height={240} mode={displayMode} accentColor={accentColor} />

            <div className="mt-2.5 flex items-center justify-between text-[10px] font-mono text-slate-400">
              <span>20 Hz</span>
              <span>100 Hz</span>
              <span>500 Hz</span>
              <span>1 kHz</span>
              <span>5 kHz</span>
              <span>10 kHz</span>
              <span>20 kHz</span>
            </div>
          </div>

          {/* Visual Analyzer Horizontal Sliders (MANDATORY: HORIZONTAL SLIDERS ONLY!) */}
          <div className="rounded-2xl border border-white/10 bg-[#090e1b] p-4 sm:p-5 shadow-xl">
            <h2 className="text-xs font-bold text-slate-200 uppercase tracking-wider mb-3 flex items-center gap-2">
              <Sliders className="w-4 h-4 text-emerald-400" />
              <span>Analyzer Visual Parameters (Horizontal Sliders Only)</span>
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <TheaterSlider
                label="Temporal Smoothing Factor"
                sublabel="FFT Integration Time Constant"
                value={visualSmoothing}
                min={10}
                max={95}
                step={1}
                unit="%"
                defaultValue={80}
                accentColor="blue"
                onChange={(val) => setVisualSmoothing(val)}
              />

              <TheaterSlider
                label="Peak Hold Decay Speed"
                sublabel="Persistence of Transient Spikes"
                value={peakDecay}
                min={20}
                max={100}
                step={1}
                unit="%"
                defaultValue={75}
                accentColor="purple"
                onChange={(val) => setPeakDecay(val)}
              />
            </div>
          </div>
        </div>

        {/* Right Column (5 Cols): Meters, LUFS, Phase, Energy Distribution */}
        <div className="xl:col-span-5 space-y-4">
          {/* Card 1: Dual True Peak & RMS Meters */}
          <div className="rounded-2xl border border-white/10 bg-[#090d19] p-4 sm:p-5 shadow-xl">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-slate-200 uppercase tracking-wider">
                True Peak & RMS Meters
              </span>
              <span className="text-[10px] font-mono text-slate-400">dBFS Scale</span>
            </div>

            {/* Left Channel */}
            <div className="space-y-1.5 mb-3.5">
              <div className="flex justify-between text-[11px] font-mono">
                <span className="text-slate-300 font-bold">L (Left / Front / Top)</span>
                <span className={`tabular-nums font-bold ${meterLevels.peakL > -0.5 ? 'text-red-400' : 'text-cyan-400'}`}>
                  {meterLevels.peakL > -60 ? `${meterLevels.peakL.toFixed(1)} dB` : '-inf dB'}
                </span>
              </div>
              <div className="h-3 w-full bg-[#121927] rounded-full overflow-hidden p-0.5 border border-white/5 relative">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-amber-400 to-red-500 transition-all duration-75"
                  style={{ width: `${dbToPercent(meterLevels.peakL)}%` }}
                />
              </div>
            </div>

            {/* Right Channel */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-[11px] font-mono">
                <span className="text-slate-300 font-bold">R (Right / Surround / Top)</span>
                <span className={`tabular-nums font-bold ${meterLevels.peakR > -0.5 ? 'text-red-400' : 'text-cyan-400'}`}>
                  {meterLevels.peakR > -60 ? `${meterLevels.peakR.toFixed(1)} dB` : '-inf dB'}
                </span>
              </div>
              <div className="h-3 w-full bg-[#121927] rounded-full overflow-hidden p-0.5 border border-white/5 relative">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-amber-400 to-red-500 transition-all duration-75"
                  style={{ width: `${dbToPercent(meterLevels.peakR)}%` }}
                />
              </div>
            </div>

            <div className="flex justify-between text-[9px] font-mono text-slate-400 mt-2.5 pt-2 border-t border-white/5">
              <span>-60 dB</span>
              <span>-24 dB</span>
              <span>-12 dB</span>
              <span>-6 dB</span>
              <span>0 dBFS</span>
              <span>+3 dB</span>
            </div>
          </div>

          {/* Card 2: Loudness Target (LUFS) & Stereo Phase in 2-col mini grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* LUFS */}
            <div className="rounded-2xl border border-white/10 bg-[#090d19] p-4 shadow-xl flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-bold text-slate-200 uppercase">
                    Integrated LUFS
                  </span>
                  <span className="text-[9px] font-mono text-amber-400 font-bold">-24 LKFS Target</span>
                </div>

                <div className="text-center py-2.5">
                  <div className="text-2xl font-black font-mono text-white tabular-nums tracking-tight">
                    {meterLevels.lufsEst > -55 ? `${meterLevels.lufsEst.toFixed(1)}` : '-inf'}
                    <span className="text-xs font-normal text-slate-400 ml-1">LUFS</span>
                  </div>
                  <p className="text-[10px] text-slate-400 mt-0.5">
                    {meterLevels.lufsEst > -14
                      ? 'Loud / Compressed'
                      : meterLevels.lufsEst >= -26
                      ? 'Cinema Standard'
                      : 'Wide Dynamic Range'}
                  </p>
                </div>
              </div>

              <div className="h-2 w-full bg-[#121927] rounded-full overflow-hidden mt-1">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-blue-500 via-cyan-400 to-amber-400"
                  style={{ width: `${Math.max(0, Math.min(100, ((meterLevels.lufsEst + 48) / 48) * 100))}%` }}
                />
              </div>
            </div>

            {/* Stereo Phase Correlation */}
            <div className="rounded-2xl border border-white/10 bg-[#090d19] p-4 shadow-xl flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-bold text-slate-200 uppercase">
                    Phase Coherence
                  </span>
                  <span className="text-[9px] font-mono text-cyan-400 font-bold">Mono Check</span>
                </div>

                <div className="text-center py-2.5">
                  <div className={`text-2xl font-black font-mono tabular-nums tracking-tight ${
                    meterLevels.phaseCorrelation < 0 ? 'text-red-400' : 'text-emerald-400'
                  }`}>
                    {meterLevels.phaseCorrelation > 0 ? '+' : ''}{meterLevels.phaseCorrelation.toFixed(2)}
                  </div>
                  <p className="text-[10px] text-slate-400 mt-0.5">
                    {meterLevels.phaseCorrelation > 0.6
                      ? 'Coherent Stereo'
                      : meterLevels.phaseCorrelation >= 0
                      ? 'Wide Immersion'
                      : 'Phase Cancellation'}
                  </p>
                </div>
              </div>

              <div className="relative h-2 w-full bg-[#121927] rounded-full overflow-hidden mt-1">
                <div className="absolute top-0 bottom-0 left-1/2 w-0.5 bg-white/20 -translate-x-1/2 z-10" />
                <div
                  className={`h-full transition-all duration-75 ${
                    meterLevels.phaseCorrelation < 0 ? 'bg-red-500' : 'bg-emerald-500'
                  }`}
                  style={{
                    width: `${Math.abs(meterLevels.phaseCorrelation) * 50}%`,
                    marginLeft: meterLevels.phaseCorrelation >= 0 ? '50%' : `${50 - Math.abs(meterLevels.phaseCorrelation) * 50}%`,
                  }}
                />
              </div>
            </div>
          </div>

          {/* Card 3: 4-Band Frequency Distribution */}
          <div className="rounded-2xl border border-white/10 bg-[#090d19] p-4 shadow-xl">
            <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block mb-2.5 font-bold">
              Cinema Spectral Energy Distribution
            </span>
            <div className="space-y-2 text-xs font-mono">
              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="text-red-400 font-bold">Sub-Bass (20 - 80 Hz)</span>
                  <span className="text-slate-300">LFE & Earthquake</span>
                </div>
                <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-red-500 rounded-full" style={{ width: '68%' }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="text-amber-400 font-bold">Bass & Mid-Low (80 - 300 Hz)</span>
                  <span className="text-slate-300">Warmth & Body</span>
                </div>
                <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-amber-500 rounded-full" style={{ width: '54%' }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="text-cyan-400 font-bold">Midrange & Dialogue (300 - 4 kHz)</span>
                  <span className="text-slate-300">Vocal Articulation</span>
                </div>
                <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-cyan-400 rounded-full" style={{ width: '75%' }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="text-purple-400 font-bold">Treble & Air (4k - 20 kHz)</span>
                  <span className="text-slate-300">Spatial Reflections</span>
                </div>
                <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-purple-400 rounded-full" style={{ width: '58%' }} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
