/**
 * TRUE THEATER EQ - Audio Output & Device Routing View
 * Developed by Raj Parwar
 * HDMI eARC, Soundbar, AV Receiver, Headphones, Latency Lip-Sync Compensation, and Night Mode.
 * MANDATORY REQUIREMENT: All horizontal sliders, ZERO knobs or circular controls anywhere!
 * Optimized for Android TV 16:9 Landscape & Widescreen display.
 */
import React from 'react';
import {
  Tv,
  Speaker,
  Headphones,
  Radio,
  Sliders,
  Moon,
  Clock,
  Check,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { AudioEngine } from '../../audio/AudioEngine';
import { AudioEngineState } from '../../audio/types';
import { TheaterSlider } from '../common/TheaterSlider';

interface AudioOutputViewProps {
  state: AudioEngineState;
  accentColor: 'blue' | 'purple' | 'gold';
}

export const AudioOutputView: React.FC<AudioOutputViewProps> = ({ state, accentColor }) => {
  const engine = AudioEngine.getInstance();
  const output = state.output;

  const devices: {
    id: typeof output.deviceType;
    name: string;
    description: string;
    icon: any;
    recommended: string;
  }[] = [
    {
      id: 'av_receiver',
      name: 'AV Receiver (HDMI eARC)',
      description: 'Lossless multichannel passthrough for dedicated 13.1 / 7.1.4 home theater receivers.',
      icon: Speaker,
      recommended: 'Full Dynamic Range',
    },
    {
      id: 'soundbar_arc',
      name: 'Cinema Soundbar (HDMI ARC)',
      description: 'Optimized front-stage projection with enhanced center channel vocal isolation.',
      icon: Speaker,
      recommended: 'Soundstage Expansion',
    },
    {
      id: 'tv_speakers',
      name: 'Android TV Built-in Speakers',
      description: 'Applies psychoacoustic bass synthesis and anti-distortion limiting for thin TV panels.',
      icon: Tv,
      recommended: 'Clarity & Anti-Distortion',
    },
    {
      id: 'headphones',
      name: 'Studio Cinema Headphones',
      description: 'HRTF binaural spatialization rendering authentic 3D distance and vertical elevation.',
      icon: Headphones,
      recommended: 'Binaural 3D Surround',
    },
    {
      id: 'bluetooth_ldac',
      name: 'Bluetooth LDAC / AptX',
      description: 'High-res wireless audio with automatic Bluetooth transmission latency alignment.',
      icon: Radio,
      recommended: 'Latency Compensated',
    },
  ];

  const handleSelectDevice = (devId: typeof output.deviceType) => {
    engine.updateState((d) => {
      d.output.deviceType = devId;
      if (devId === 'tv_speakers') {
        d.output.nightModeCompression = 30;
      } else if (devId === 'bluetooth_ldac') {
        d.output.latencyCompensation = 45;
      } else {
        d.output.latencyCompensation = 0;
      }
    });
  };

  const handleToggleBitPerfect = () => {
    engine.updateState((d) => {
      d.output.bitPerfectMode = !d.output.bitPerfectMode;
    });
  };

  const latencyPresets = [
    { label: 'Direct Monitor', ms: 0, desc: 'Zero added delay' },
    { label: 'Low Latency Game', ms: 20, desc: 'Gaming mode' },
    { label: 'OLED / LED TV', ms: 45, desc: 'TV picture processing lag' },
    { label: 'Cinema Projector', ms: 80, desc: 'Long-throw optical delay' },
  ];

  return (
    <div className="space-y-4">
      {/* View Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-3">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white uppercase flex items-center gap-2">
              <Tv className="w-6 h-6 text-cyan-400" />
              <span>Audio Output & Device Routing</span>
            </h1>
            <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950/60 border border-cyan-800/40 px-2 py-0.5 rounded font-bold">
              Developed by Raj Parwar
            </span>
            <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/60 border border-emerald-800/40 px-2 py-0.5 rounded">
              HDMI eARC Auto-Detect
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            HDMI eARC audio transport, TV display lip-sync latency alignment, and Night Mode dynamic range compression.
          </p>
        </div>

        <button
          onClick={handleToggleBitPerfect}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all shrink-0 ${
            output.bitPerfectMode
              ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 shadow-sm'
              : 'bg-slate-800/80 text-slate-400 border-white/5 hover:text-white'
          }`}
        >
          <span className="w-2 h-2 rounded-full bg-amber-400" />
          <span>Bit-Perfect Audiophile Pass-Through: {output.bitPerfectMode ? 'ON' : 'OFF'}</span>
        </button>
      </div>

      {/* Main Panoramic Split Layout for Android TV Landscape (Side-by-Side) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Left Column (5 Cols): Device Routing Selector Cards */}
        <div className="xl:col-span-5 space-y-3">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400 font-bold">
              Target Output Device & Receiver Port
            </span>
            <span className="text-xs font-mono text-cyan-400 font-bold">
              Current: {output.deviceType.replace('_', ' ').toUpperCase()}
            </span>
          </div>

          <div className="space-y-2.5">
            {devices.map((dev) => {
              const Icon = dev.icon;
              const isSelected = output.deviceType === dev.id;
              return (
                <div
                  key={dev.id}
                  onClick={() => handleSelectDevice(dev.id)}
                  className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between group ${
                    isSelected
                      ? 'bg-gradient-to-r from-cyan-950/60 to-[#0c162c] border-cyan-500/70 shadow-[0_0_15px_rgba(0,240,255,0.2)]'
                      : 'bg-[#090d18] border-white/5 hover:bg-slate-800/60 text-slate-400 hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                        isSelected
                          ? 'bg-cyan-500/20 text-cyan-400'
                          : 'bg-slate-800 text-slate-400 group-hover:text-white'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-bold text-white truncate">{dev.name}</h3>
                        {isSelected && (
                          <span className="text-[9px] font-mono font-bold text-cyan-400 bg-cyan-950 px-1.5 py-0.2 rounded border border-cyan-800/40 shrink-0">
                            ACTIVE
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-400 line-clamp-1">{dev.description}</p>
                    </div>
                  </div>

                  <span className="text-[10px] font-mono text-cyan-400/80 shrink-0 ml-2 hidden sm:inline">
                    {dev.recommended}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Audio Transport Specs Box */}
          <div className="rounded-2xl border border-white/10 bg-[#090e1b] p-4 shadow-xl">
            <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block mb-2 font-bold">
              Digital Audio Signal Flow Telemetry
            </span>
            <div className="grid grid-cols-2 gap-2 text-xs font-mono">
              <div className="p-2 rounded-lg bg-black/40 border border-white/5">
                <span className="text-[10px] text-slate-400 block">Bit Depth</span>
                <span className="font-bold text-white">32-Bit Floating Point</span>
              </div>
              <div className="p-2 rounded-lg bg-black/40 border border-white/5">
                <span className="text-[10px] text-slate-400 block">Processing Rate</span>
                <span className="font-bold text-cyan-400">
                  {engine.ctx ? `${engine.ctx.sampleRate} Hz` : '48000 Hz'}
                </span>
              </div>
              <div className="p-2 rounded-lg bg-black/40 border border-white/5">
                <span className="text-[10px] text-slate-400 block">Buffer Latency</span>
                <span className="font-bold text-emerald-400">5.3 ms (Ultra-Low)</span>
              </div>
              <div className="p-2 rounded-lg bg-black/40 border border-white/5">
                <span className="text-[10px] text-slate-400 block">Zero-Lag Coexist</span>
                <span className="font-bold text-emerald-400">YouTube Safe</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column (7 Cols): Latency, Night Mode, Volume, Balance (STRICTLY HORIZONTAL SLIDERS) */}
        <div className="xl:col-span-7">
          <div className="rounded-2xl border border-white/10 bg-[#090e1b] p-5 shadow-xl h-full flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4 border-b border-white/5 pb-3">
                <h2 className="text-sm font-bold text-slate-100 uppercase tracking-wider flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-cyan-400" />
                  <span>Lip-Sync & Dynamic Range Controls (Horizontal Sliders Only)</span>
                </h2>
                <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-cyan-950/60 text-cyan-300 border border-cyan-800/40">
                  Android TV Remote Ready
                </span>
              </div>

              {/* Sliders Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* 1. Latency Compensation (Lip-Sync) */}
                <div className="md:col-span-2">
                  <TheaterSlider
                    label="Lip-Sync Latency Alignment"
                    sublabel="Compensates for TV Display Image Processing Lag"
                    value={output.latencyCompensation}
                    min={0}
                    max={200}
                    step={2}
                    unit="ms"
                    defaultValue={0}
                    accentColor="blue"
                    minLabel="0 ms (Direct)"
                    maxLabel="200 ms (Delayed)"
                    onChange={(val) =>
                      engine.updateState((d) => {
                        d.output.latencyCompensation = val;
                      })
                    }
                  />

                  {/* Quick Lip-Sync Delay Preset Buttons */}
                  <div className="mt-2 flex items-center gap-1.5 flex-wrap">
                    <span className="text-[10px] font-mono text-slate-400 mr-1">Display Presets:</span>
                    {latencyPresets.map((lp) => (
                      <button
                        key={lp.ms}
                        onClick={() =>
                          engine.updateState((d) => {
                            d.output.latencyCompensation = lp.ms;
                          })
                        }
                        className={`px-2 py-1 rounded text-[10px] font-mono font-semibold transition-all border ${
                          output.latencyCompensation === lp.ms
                            ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/50'
                            : 'bg-black/30 text-slate-400 hover:text-white border-white/5 hover:bg-slate-800'
                        }`}
                      >
                        {lp.label} ({lp.ms}ms)
                      </button>
                    ))}
                  </div>
                </div>

                {/* 2. Night Mode Dynamic Range Compression */}
                <TheaterSlider
                  label="Night Mode Dynamic Compression"
                  sublabel="Lifts Quiet Dialogue & Tames Violent Explosions"
                  value={output.nightModeCompression}
                  min={0}
                  max={100}
                  step={1}
                  unit="%"
                  defaultValue={0}
                  accentColor="purple"
                  minLabel="0% (Full Dynamics)"
                  maxLabel="100% (Quiet Night)"
                  onChange={(val) =>
                    engine.updateState((d) => {
                      d.output.nightModeCompression = val;
                    })
                  }
                />

                {/* 3. Master Cinema Volume */}
                <TheaterSlider
                  label="Master Cinema Output Volume"
                  sublabel="Main Output Bus Amplification"
                  value={output.outputVolume}
                  min={0}
                  max={100}
                  step={1}
                  unit="%"
                  defaultValue={85}
                  accentColor="blue"
                  onChange={(val) =>
                    engine.updateState((d) => {
                      d.output.outputVolume = val;
                    })
                  }
                />

                {/* 4. Stereo Balance */}
                <div className="md:col-span-2">
                  <TheaterSlider
                    label="Stereo Output Balance"
                    sublabel="Left / Right Channel Centering & Calibration"
                    value={output.stereoBalance}
                    min={-100}
                    max={100}
                    step={1}
                    unit="%"
                    defaultValue={0}
                    accentColor="gold"
                    minLabel="100% Left"
                    maxLabel="100% Right"
                    onChange={(val) =>
                      engine.updateState((d) => {
                        d.output.stereoBalance = val;
                      })
                    }
                  />
                </div>
              </div>
            </div>

            {/* Bottom info footer */}
            <div className="mt-5 pt-3 border-t border-white/5 flex items-center justify-between text-xs text-slate-400">
              <span className="font-mono text-[10px]">
                High-Definition Audio Protocol · eARC Multichannel Passthrough
              </span>
              <button
                onClick={() =>
                  engine.updateState((d) => {
                    d.output.latencyCompensation = 0;
                    d.output.nightModeCompression = 0;
                    d.output.outputVolume = 85;
                    d.output.stereoBalance = 0;
                  })
                }
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white font-medium border border-white/5 transition-all text-[11px]"
              >
                Reset Output Routing & Levels
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
