/**
 * IMMERSIVE THEATER EQ
 * Professional Android TV & Smartphone Audio Equalizer and Cinema Sound Processor
 * Tagline: "Bring the Cinema Experience Home."
 */
import React, { useState, useEffect } from 'react';
import {
  Play,
  Pause,
  Sliders,
  Sparkles,
  Waves,
  Speaker,
  Volume2,
  Activity,
  Tv,
  Disc,
  Settings,
  Power,
  ShieldCheck,
  Menu,
  X,
  VolumeX,
} from 'lucide-react';
import { AudioEngine } from './audio/AudioEngine';
import { AudioEngineState } from './audio/types';
import { HomeDashboard } from './components/dashboard/HomeDashboard';
import { EqualizerView } from './components/equalizer/EqualizerView';
import { CinemaEchoView } from './components/echo/CinemaEchoView';
import { SpatialAudioView } from './components/spatial/SpatialAudioView';
import { SpeakerConfigView } from './components/speakers/SpeakerConfigView';
import { BassManagementView } from './components/bass/BassManagementView';
import { AudioAnalyzerView } from './components/analyzer/AudioAnalyzerView';
import { AudioOutputView } from './components/output/AudioOutputView';
import { PresetsView } from './components/presets/PresetsView';
import { SettingsView } from './components/settings/SettingsView';
import { TVRemoteOverlay } from './components/tv/TVRemoteOverlay';
import { TheaterSlider } from './components/common/TheaterSlider';
import { DEMO_TRACKS } from './audio/synthTracks';

type NavTab =
  | 'dashboard'
  | 'equalizer'
  | 'echo'
  | 'spatial'
  | 'speakers'
  | 'bass'
  | 'analyzer'
  | 'output'
  | 'presets'
  | 'settings';

export default function App() {
  const engine = AudioEngine.getInstance();
  const [state, setState] = useState<AudioEngineState>(engine.state);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackTime, setPlaybackTime] = useState(0);
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [accentColor, setAccentColor] = useState<'blue' | 'purple' | 'gold'>('blue');
  const [tvModeEnabled, setTvModeEnabled] = useState(false);
  const [isRemoteOverlayOpen, setIsRemoteOverlayOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [preMuteVol, setPreMuteVol] = useState(85);

  // Subscribe to Audio Engine state & playback
  useEffect(() => {
    const unsubState = engine.subscribeState((newState) => {
      setState({ ...newState });
    });
    const unsubPlayback = engine.subscribePlayback((playing, progress) => {
      setIsPlaying(playing);
      setPlaybackTime(progress);
    });

    return () => {
      unsubState();
      unsubPlayback();
    };
  }, [engine]);

  // Global Android TV Keyboard Navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Toggle Remote Overlay on 'r' or 'R'
      if ((e.key === 'r' || e.key === 'R') && !['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) {
        setIsRemoteOverlayOpen((prev) => !prev);
        return;
      }

      // Space bar to toggle play/pause when not in input
      if (e.key === ' ' && !['INPUT', 'TEXTAREA', 'BUTTON'].includes((e.target as HTMLElement)?.tagName)) {
        e.preventDefault();
        engine.togglePlayback();
      }

      // Escape to return to Dashboard
      if (e.key === 'Escape') {
        setActiveTab('dashboard');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [engine]);

  const handleToggleMute = () => {
    if (isMuted) {
      engine.updateState((d) => {
        d.output.outputVolume = preMuteVol;
      });
      setIsMuted(false);
    } else {
      setPreMuteVol(state.output.outputVolume);
      engine.updateState((d) => {
        d.output.outputVolume = 0;
      });
      setIsMuted(true);
    }
  };

  const navItems: { id: NavTab; label: string; icon: any; badge?: string }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: Tv },
    { id: 'equalizer', label: 'Equalizer', icon: Sliders },
    { id: 'echo', label: 'Cinema Echo', icon: Sparkles, badge: 'Signature' },
    { id: 'spatial', label: '3D Spatial', icon: Waves },
    { id: 'speakers', label: 'Speakers', icon: Speaker },
    { id: 'bass', label: 'Bass EQ', icon: Volume2 },
    { id: 'analyzer', label: 'Analyzer', icon: Activity },
    { id: 'output', label: 'Audio Output', icon: Tv },
    { id: 'presets', label: 'Presets', icon: Disc },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#05070c] text-slate-100 flex flex-col selection:bg-cyan-500 selection:text-black">
      {/* 1. TOP BAR CONTRACT: Zone 1 (Wordmark) - Zone 2 (Clean Links) - Zone 3 (1 Primary Action) */}
      <header className="sticky top-0 z-40 bg-[#070a13]/90 backdrop-blur-xl border-b border-white/10 px-4 sm:px-6 py-3 transition-colors">
        <div className="max-w-[1720px] mx-auto flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <div
            onClick={() => setActiveTab('dashboard')}
            className="flex items-center gap-2 cursor-pointer select-none whitespace-nowrap shrink-0 group"
          >
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center text-black font-extrabold shadow-[0_0_12px_rgba(0,240,255,0.5)] group-hover:brightness-110 transition-all">
              <Sparkles className="w-4 h-4 fill-black" />
            </div>
            <div className="flex flex-col">
              <span className="text-base sm:text-lg font-black tracking-tight text-white uppercase group-hover:text-cyan-300 transition-colors leading-tight">
                TRUE THEATER EQ
              </span>
              <span className="text-[10px] font-semibold text-cyan-400 tracking-wide">
                Developed by Raj Parwar
              </span>
            </div>
          </div>

          {/* Zone 2: 4-5 clean single-line text links */}
          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-300">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`hover:text-white transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'dashboard' ? 'text-cyan-400 font-bold' : ''
              }`}
            >
              Dashboard
            </button>
            <button
              onClick={() => setActiveTab('equalizer')}
              className={`hover:text-white transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'equalizer' ? 'text-cyan-400 font-bold' : ''
              }`}
            >
              Equalizer
            </button>
            <button
              onClick={() => setActiveTab('echo')}
              className={`hover:text-white transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'echo' ? 'text-purple-400 font-bold' : ''
              }`}
            >
              Cinema Echo
            </button>
            <button
              onClick={() => setActiveTab('spatial')}
              className={`hover:text-white transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'spatial' ? 'text-cyan-400 font-bold' : ''
              }`}
            >
              3D Spatial
            </button>
            <button
              onClick={() => setActiveTab('presets')}
              className={`hover:text-white transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'presets' ? 'text-cyan-400 font-bold' : ''
              }`}
            >
              Cinema Presets
            </button>
          </nav>

          {/* Zone 3: 1 primary action + TV Remote tool button */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => setIsRemoteOverlayOpen((prev) => !prev)}
              className={`hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                isRemoteOverlayOpen
                  ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/50'
                  : 'bg-slate-800/80 hover:bg-slate-700 text-slate-300 border-white/10'
              }`}
              title="Toggle Android TV Remote D-Pad Simulator (or press 'R')"
            >
              <Tv className="w-3.5 h-3.5 text-cyan-400" />
              <span>TV Remote</span>
            </button>

            {/* Primary Action Button: Theater Mode One-Touch */}
            <button
              onClick={() => {
                engine.updateState((d) => {
                  d.theaterMode = !d.theaterMode;
                  if (d.theaterMode) {
                    d.echo.enabled = true;
                    d.spatial.enabled = true;
                    d.bass.enabled = true;
                    d.masterBypass = false;
                  }
                });
              }}
              className={`px-4 py-2 text-xs font-bold rounded-xl transition-all shadow-md active:scale-95 whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                state.theaterMode
                  ? 'bg-gradient-to-r from-purple-500 via-indigo-500 to-cyan-500 text-slate-950 font-black shadow-[0_0_15px_rgba(168,85,247,0.4)]'
                  : 'bg-slate-800 text-slate-300 hover:text-white border border-white/10'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>THEATER MODE</span>
            </button>

            {/* Mobile Hamburger toggle */}
            <button
              onClick={() => setMobileMenuOpen((p) => !p)}
              className="lg:hidden p-2 rounded-lg bg-slate-800/80 text-slate-300 hover:text-white"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Secondary Navigation Strip (All 10 Dedicated Sections) */}
        <div className="max-w-[1720px] mx-auto mt-2 pt-2 border-t border-white/5 flex items-center gap-1 overflow-x-auto scrollbar-none pb-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-all ${
                  isActive
                    ? 'bg-white/10 text-white font-bold border border-white/15 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-cyan-400' : 'text-slate-400'}`} />
                <span>{item.label}</span>
                {item.badge && (
                  <span className="text-[9px] font-mono px-1 py-0.2 rounded bg-purple-950 text-purple-300 border border-purple-800/40 font-bold">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </header>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-x-0 top-[96px] z-30 bg-[#080d19]/95 backdrop-blur-2xl border-b border-white/10 p-4 shadow-2xl animate-in slide-in-from-top-2 duration-150">
          <div className="grid grid-cols-2 gap-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`flex items-center gap-2 p-3 rounded-xl text-left text-xs font-semibold transition-all border ${
                    isActive
                      ? 'bg-cyan-950/60 border-cyan-500/50 text-white'
                      : 'bg-slate-900/60 border-white/5 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-cyan-400' : 'text-slate-400'}`} />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Main Viewport Container */}
      <main className="flex-1 max-w-[1720px] w-full mx-auto p-4 sm:p-6 pb-32">
        {activeTab === 'dashboard' && (
          <HomeDashboard
            state={state}
            isPlaying={isPlaying}
            onNavigate={(tab) => setActiveTab(tab as NavTab)}
            accentColor={accentColor}
          />
        )}

        {activeTab === 'equalizer' && (
          <EqualizerView state={state} accentColor={accentColor} />
        )}

        {activeTab === 'echo' && (
          <CinemaEchoView state={state} accentColor={accentColor} />
        )}

        {activeTab === 'spatial' && (
          <SpatialAudioView state={state} accentColor={accentColor} />
        )}

        {activeTab === 'speakers' && (
          <SpeakerConfigView state={state} accentColor={accentColor} />
        )}

        {activeTab === 'bass' && (
          <BassManagementView state={state} accentColor={accentColor} />
        )}

        {activeTab === 'analyzer' && (
          <AudioAnalyzerView state={state} accentColor={accentColor} />
        )}

        {activeTab === 'output' && (
          <AudioOutputView state={state} accentColor={accentColor} />
        )}

        {activeTab === 'presets' && (
          <PresetsView state={state} accentColor={accentColor} />
        )}

        {activeTab === 'settings' && (
          <SettingsView
            state={state}
            accentColor={accentColor}
            onSetAccentColor={setAccentColor}
            tvModeEnabled={tvModeEnabled}
            onToggleTvMode={() => setTvModeEnabled((p) => !p)}
            onOpenTvRemote={() => setIsRemoteOverlayOpen(true)}
          />
        )}
      </main>

      {/* 2. PERSISTENT MASTER CINEMA TRANSPORT & VOLUME BAR (Fixed at bottom) */}
      <div className="fixed bottom-0 inset-x-0 z-30 bg-[#070b14]/95 backdrop-blur-xl border-t border-white/10 px-4 py-2.5 shadow-2xl">
        <div className="max-w-[1720px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          {/* Left: Playback Controls & Track title */}
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <button
              onClick={() => engine.togglePlayback()}
              className="w-10 h-10 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-black font-bold flex items-center justify-center hover:brightness-110 active:scale-95 shadow-md shrink-0 transition-all"
              title={isPlaying ? 'Pause Audio' : 'Play Audio'}
            >
              {isPlaying ? <Pause className="w-4 h-4 fill-black" /> : <Play className="w-4 h-4 fill-black ml-0.5" />}
            </button>

            <div className="min-w-0">
              <span className="text-[10px] font-mono uppercase text-cyan-400 block truncate">
                {state.currentPresetId.replace('_', ' ').toUpperCase()} · DSP {state.poweredOn ? 'ON' : 'OFF'}
              </span>
              <span className="text-xs font-bold text-white truncate block max-w-[200px]">
                {DEMO_TRACKS.find((t) => t.id === engine.currentTrackId)?.title || 'Custom Audio Source'}
              </span>
            </div>
          </div>

          {/* Center: Live Scrub progress bar */}
          <div className="w-full sm:flex-1 max-w-md px-2 hidden md:block">
            <div className="flex justify-between text-[10px] font-mono text-slate-400 mb-1">
              <span>{Math.floor(playbackTime)}s</span>
              <span>Procedural Cinema Master</span>
              <span>{Math.floor(engine.duration)}s</span>
            </div>
            <div
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const pos = (e.clientX - rect.left) / rect.width;
                engine.seek(pos * engine.duration);
              }}
              className="h-1.5 w-full bg-[#141b2b] rounded-full overflow-hidden cursor-pointer relative"
            >
              <div
                className="h-full bg-gradient-to-r from-cyan-400 to-purple-500 transition-all duration-100"
                style={{ width: `${(playbackTime / engine.duration) * 100}%` }}
              />
            </div>
          </div>

          {/* Right: Master Output Volume Horizontal Slider (Strictly slider-based!) */}
          <div className="flex items-center gap-2 w-full sm:w-64 shrink-0">
            <button
              onClick={handleToggleMute}
              className={`p-1.5 rounded-lg text-slate-400 hover:text-white transition-colors ${
                isMuted ? 'text-red-400' : ''
              }`}
              title="Mute Volume"
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <div className="flex-1">
              <TheaterSlider
                label="Master Vol"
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
                    if (val > 0) setIsMuted(false);
                  })
                }
              />
            </div>
          </div>
        </div>
      </div>

      {/* Android TV Remote D-Pad Simulator Overlay */}
      <TVRemoteOverlay
        isOpen={isRemoteOverlayOpen}
        onClose={() => setIsRemoteOverlayOpen(false)}
        onNavigateHome={() => {
          setActiveTab('dashboard');
          setIsRemoteOverlayOpen(false);
        }}
        onToggleMute={handleToggleMute}
        isMuted={isMuted}
      />
    </div>
  );
}
