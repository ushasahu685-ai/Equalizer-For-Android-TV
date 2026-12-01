/**
 * True Theater EQ - 13.1 Speaker Configuration & Acoustic Calibration
 * Developed by Raj Parwar
 * Optimized for Android TV Landscape & Widescreen Displays.
 * Side-by-side panoramic layout: Calibration generator & selected channel on Left,
 * all 15 speaker sliders displayed on Right in a 3-column landscape grid.
 * STRICT RULE: All horizontal sliders, no knobs anywhere!
 */
import React, { useState } from 'react';
import {
  Speaker,
  Volume2,
  VolumeX,
  Play,
  Square,
  Mic,
  Activity,
  Layers,
  CheckCircle2,
} from 'lucide-react';
import { AudioEngine } from '../../audio/AudioEngine';
import { AudioEngineState, CalibrationSignalType, SpeakerChannelId } from '../../audio/types';
import { TheaterSlider } from '../common/TheaterSlider';

interface SpeakerConfigViewProps {
  state: AudioEngineState;
  accentColor: 'blue' | 'purple' | 'gold';
}

export const SpeakerConfigView: React.FC<SpeakerConfigViewProps> = ({ state, accentColor }) => {
  const engine = AudioEngine.getInstance();
  const [selectedChannel, setSelectedChannel] = useState<SpeakerChannelId>('C');
  const [activeSignal, setActiveSignal] = useState<CalibrationSignalType | null>(null);
  const [testSignalVol, setTestSignalVol] = useState(25); // -12 dBFS

  const channelIds: SpeakerChannelId[] = [
    'FL', 'C', 'FR', 'WL', 'WR', 'SL', 'SR', 'SBL', 'SBR', 'TFL', 'TFR', 'TRL', 'TRR', 'TS', 'LFE'
  ];

  const handlePlayTestSignal = (type: CalibrationSignalType) => {
    if (activeSignal === type) {
      engine.calibrationGen?.stop();
      setActiveSignal(null);
    } else {
      engine.calibrationGen?.play(type, selectedChannel);
      setActiveSignal(type);
    }
  };

  const handleStopAllSignals = () => {
    engine.calibrationGen?.stop();
    setActiveSignal(null);
  };

  const handleChannelLevelChange = (chId: SpeakerChannelId, level: number) => {
    engine.updateState((d) => {
      if (d.speakers[chId]) {
        d.speakers[chId].level = level;
      }
    });
  };

  const handleChannelDelayChange = (chId: SpeakerChannelId, delay: number) => {
    engine.updateState((d) => {
      if (d.speakers[chId]) {
        d.speakers[chId].delay = delay;
      }
    });
  };

  const handleToggleMute = (chId: SpeakerChannelId) => {
    engine.updateState((d) => {
      if (d.speakers[chId]) {
        d.speakers[chId].muted = !d.speakers[chId].muted;
      }
    });
  };

  const handleTogglePhase = (chId: SpeakerChannelId) => {
    engine.updateState((d) => {
      if (d.speakers[chId]) {
        d.speakers[chId].phaseInvert = !d.speakers[chId].phaseInvert;
      }
    });
  };

  const selectedConfig = state.speakers[selectedChannel];

  return (
    <div className="space-y-4">
      {/* View Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white uppercase flex items-center gap-2">
              <Speaker className="w-6 h-6 text-amber-400" />
              <span>13.1 Channel Speaker Configuration</span>
            </h1>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-950 text-amber-300 border border-amber-800/40 font-bold hidden md:inline">
              Android TV Landscape Layout
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Individual 13.1 channel gain trims, delay time-alignment, phase inversion, and reference test tones.
          </p>
        </div>

        {activeSignal && (
          <button
            onClick={handleStopAllSignals}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold bg-red-500/20 text-red-400 border border-red-500/40 animate-pulse"
          >
            <Square className="w-3.5 h-3.5 fill-red-400" />
            <span>Stop Signal: {activeSignal.replace('_', ' ')}</span>
          </button>
        )}
      </div>

      {/* PANORAMIC SIDE-BY-SIDE WIDESCREEN GRID FOR ANDROID TV */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Left Column (5 of 12 cols): Reference Tone Generator & Selected Speaker Focus */}
        <div className="lg:col-span-5 space-y-3 flex flex-col justify-between">
          {/* Reference Tone Generator */}
          <div className="rounded-2xl border border-white/10 bg-[#090d18] p-3.5 shadow-xl">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-cyan-400" />
                <span>Reference Calibration Generator</span>
              </span>
              <div className="w-36">
                <TheaterSlider
                  label="Tone Vol"
                  value={testSignalVol}
                  min={0}
                  max={100}
                  step={1}
                  unit="%"
                  defaultValue={25}
                  accentColor="blue"
                  compact
                  onChange={(val) => {
                    setTestSignalVol(val);
                    engine.calibrationGen?.setVolume(val / 100);
                  }}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
              {/* Pink Noise */}
              <button
                onClick={() => handlePlayTestSignal('pink_noise')}
                className={`p-2 rounded-xl border text-left transition-all flex flex-col justify-between ${
                  activeSignal === 'pink_noise'
                    ? 'bg-amber-500/20 border-amber-500/50 text-white shadow-[0_0_12px_rgba(245,158,11,0.4)]'
                    : 'bg-[#060a14] border-white/5 text-slate-300 hover:text-white hover:bg-slate-800'
                }`}
              >
                <div className="flex items-center justify-between mb-0.5">
                  <span className="text-xs font-bold">Pink Noise</span>
                  {activeSignal === 'pink_noise' ? <Square className="w-3 h-3 fill-amber-400 text-amber-400" /> : <Play className="w-3 h-3" />}
                </div>
                <span className="text-[9px] text-slate-400">-3dB/oct Room EQ</span>
              </button>

              {/* White Noise */}
              <button
                onClick={() => handlePlayTestSignal('white_noise')}
                className={`p-2 rounded-xl border text-left transition-all flex flex-col justify-between ${
                  activeSignal === 'white_noise'
                    ? 'bg-amber-500/20 border-amber-500/50 text-white shadow-[0_0_12px_rgba(245,158,11,0.4)]'
                    : 'bg-[#060a14] border-white/5 text-slate-300 hover:text-white hover:bg-slate-800'
                }`}
              >
                <div className="flex items-center justify-between mb-0.5">
                  <span className="text-xs font-bold">White Noise</span>
                  {activeSignal === 'white_noise' ? <Square className="w-3 h-3 fill-amber-400 text-amber-400" /> : <Play className="w-3 h-3" />}
                </div>
                <span className="text-[9px] text-slate-400">Full Spectrum</span>
              </button>

              {/* Sine Sweep */}
              <button
                onClick={() => handlePlayTestSignal('sine_sweep')}
                className={`p-2 rounded-xl border text-left transition-all flex flex-col justify-between ${
                  activeSignal === 'sine_sweep'
                    ? 'bg-amber-500/20 border-amber-500/50 text-white shadow-[0_0_12px_rgba(245,158,11,0.4)]'
                    : 'bg-[#060a14] border-white/5 text-slate-300 hover:text-white hover:bg-slate-800'
                }`}
              >
                <div className="flex items-center justify-between mb-0.5">
                  <span className="text-xs font-bold">20Hz-20kHz</span>
                  {activeSignal === 'sine_sweep' ? <Square className="w-3 h-3 fill-amber-400 text-amber-400" /> : <Play className="w-3 h-3" />}
                </div>
                <span className="text-[9px] text-slate-400">Resonance Test</span>
              </button>

              {/* 1 kHz Reference */}
              <button
                onClick={() => handlePlayTestSignal('reference_1khz')}
                className={`p-2 rounded-xl border text-left transition-all flex flex-col justify-between ${
                  activeSignal === 'reference_1khz'
                    ? 'bg-amber-500/20 border-amber-500/50 text-white shadow-[0_0_12px_rgba(245,158,11,0.4)]'
                    : 'bg-[#060a14] border-white/5 text-slate-300 hover:text-white hover:bg-slate-800'
                }`}
              >
                <div className="flex items-center justify-between mb-0.5">
                  <span className="text-xs font-bold">1 kHz Ref</span>
                  {activeSignal === 'reference_1khz' ? <Square className="w-3 h-3 fill-amber-400 text-amber-400" /> : <Play className="w-3 h-3" />}
                </div>
                <span className="text-[9px] text-slate-400">-20 dBFS Target</span>
              </button>

              {/* Channel Voice ID */}
              <button
                onClick={() => handlePlayTestSignal('channel_voice')}
                className={`p-2 rounded-xl border text-left transition-all flex flex-col justify-between col-span-2 sm:col-span-2 ${
                  activeSignal === 'channel_voice'
                    ? 'bg-cyan-500/20 border-cyan-500/50 text-white shadow-[0_0_12px_rgba(0,240,255,0.4)]'
                    : 'bg-[#060a14] border-white/5 text-slate-300 hover:text-white hover:bg-slate-800'
                }`}
              >
                <div className="flex items-center justify-between mb-0.5">
                  <span className="text-xs font-bold flex items-center gap-1">
                    <Mic className="w-3 h-3 text-cyan-400" />
                    <span>Channel Voice ID</span>
                  </span>
                  <span className="text-[10px] font-mono text-cyan-400 font-bold">{selectedChannel}</span>
                </div>
                <span className="text-[9px] text-slate-400">Announces targeted virtual speaker</span>
              </button>
            </div>
          </div>

          {/* 13.1 Channel Quick Selector Matrix */}
          <div className="rounded-2xl border border-white/10 bg-[#090d18] p-3 shadow-xl">
            <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block mb-1.5">
              13.1 Speaker Channel Selector Matrix
            </span>
            <div className="flex flex-wrap gap-1">
              {channelIds.map((chId) => {
                const cfg = state.speakers[chId];
                const isSelected = selectedChannel === chId;
                return (
                  <button
                    key={chId}
                    onClick={() => setSelectedChannel(chId)}
                    className={`px-2 py-1 rounded-lg text-xs font-bold transition-all border ${
                      isSelected
                        ? 'bg-cyan-500 text-slate-950 border-cyan-400 shadow-md font-black'
                        : 'bg-[#060a14] text-slate-300 border-white/5 hover:bg-slate-800'
                    }`}
                  >
                    <span>{chId}</span>
                    <span className="text-[9px] opacity-75 ml-1">
                      {cfg?.level > 0 ? `+${cfg.level}` : cfg?.level}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Channel Focus Card */}
          {selectedConfig && (
            <div className="rounded-2xl border border-cyan-500/30 bg-[#090e1b] p-3.5 shadow-xl flex-1 flex flex-col justify-between">
              <div className="flex items-center justify-between mb-2 pb-1.5 border-b border-white/5">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-black text-white">{selectedConfig.name}</span>
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-cyan-950 text-cyan-400 border border-cyan-800/40 font-bold">
                    {selectedConfig.id}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => handleTogglePhase(selectedConfig.id)}
                    className={`px-2 py-1 rounded-lg text-[10px] font-bold border transition-all ${
                      selectedConfig.phaseInvert
                        ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                        : 'bg-slate-800 text-slate-400 border-white/5 hover:text-white'
                    }`}
                  >
                    {selectedConfig.phaseInvert ? '180° Inverted' : '0° Normal'}
                  </button>

                  <button
                    onClick={() => handleToggleMute(selectedConfig.id)}
                    className={`p-1.5 rounded-lg border transition-all ${
                      selectedConfig.muted
                        ? 'bg-red-500/20 text-red-400 border-red-500/40'
                        : 'bg-slate-800 text-slate-400 border-white/5 hover:text-white'
                    }`}
                    title="Mute this speaker"
                  >
                    {selectedConfig.muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <TheaterSlider
                  label={`${selectedConfig.id} Trim`}
                  sublabel="SPL Calibration"
                  value={selectedConfig.level}
                  min={-12}
                  max={12}
                  step={0.5}
                  unit="dB"
                  defaultValue={0}
                  accentColor="blue"
                  compact
                  onChange={(val) => handleChannelLevelChange(selectedConfig.id, val)}
                />

                <TheaterSlider
                  label={`${selectedConfig.id} Delay`}
                  sublabel="Distance Time Align"
                  value={selectedConfig.delay}
                  min={0}
                  max={50}
                  step={1}
                  unit="ms"
                  defaultValue={0}
                  accentColor="gold"
                  compact
                  onChange={(val) => handleChannelDelayChange(selectedConfig.id, val)}
                />
              </div>
            </div>
          )}
        </div>

        {/* Right Column (7 of 12 cols): All 15 Channel Sliders displayed across 3 columns on wide screens */}
        <div className="lg:col-span-7 rounded-2xl border border-white/10 bg-[#090d18] p-4 shadow-xl">
          <div className="flex items-center justify-between mb-2.5 border-b border-white/5 pb-2">
            <h2 className="text-xs sm:text-sm font-bold text-slate-200 uppercase tracking-wider">
              All 13.1 Cinema Speaker Levels (All Horizontal Sliders)
            </h2>
            <span className="text-[10px] font-mono text-cyan-400">
              15 Speakers on Screen
            </span>
          </div>

          {/* 3-column wide landscape TV layout: fits all 15 channels neatly in 5 compact rows */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2">
            {channelIds.map((chId) => {
              const cfg = state.speakers[chId];
              return (
                <TheaterSlider
                  key={chId}
                  label={`${cfg.id} · ${cfg.name}`}
                  sublabel={`${cfg.delay}ms · ${cfg.phaseInvert ? '180°' : '0°'}`}
                  value={cfg.level}
                  min={-12}
                  max={12}
                  step={0.5}
                  unit="dB"
                  defaultValue={0}
                  compact
                  accentColor={chId === 'LFE' ? 'gold' : chId === 'TS' ? 'purple' : chId.startsWith('T') ? 'purple' : 'blue'}
                  disabled={cfg.muted}
                  onChange={(val) => handleChannelLevelChange(chId, val)}
                />
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
