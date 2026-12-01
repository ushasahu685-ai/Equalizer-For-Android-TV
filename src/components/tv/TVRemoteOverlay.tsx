/**
 * Android TV Remote Controller & D-Pad Navigation Overlay
 * Provides interactive D-Pad controls and global keyboard handler for Android TV navigation.
 */
import React from 'react';
import {
  ChevronUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Circle,
  Undo2,
  Home,
  Volume2,
  VolumeX,
  Tv,
  X,
} from 'lucide-react';

interface TVRemoteOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigateHome: () => void;
  onToggleMute: () => void;
  isMuted: boolean;
}

export const TVRemoteOverlay: React.FC<TVRemoteOverlayProps> = ({
  isOpen,
  onClose,
  onNavigateHome,
  onToggleMute,
  isMuted,
}) => {
  if (!isOpen) return null;

  const triggerKeyEvent = (key: string) => {
    const activeEl = document.activeElement as HTMLElement | null;
    const event = new KeyboardEvent('keydown', {
      key,
      code: key,
      bubbles: true,
      cancelable: true,
    });

    if (activeEl) {
      activeEl.dispatchEvent(event);
    } else {
      window.dispatchEvent(event);
    }
  };

  const navigateFocus = (direction: 'up' | 'down') => {
    const focusable = Array.from(
      document.querySelectorAll<HTMLElement>(
        '[data-tv-control], button:not([disabled]), input[type="range"]:not([disabled]), [tabindex="0"]'
      )
    ).filter((el) => {
      // Don't focus inside the remote itself
      return !el.closest('#tv-remote-container') && el.offsetParent !== null;
    });

    if (focusable.length === 0) return;

    const currentIndex = focusable.indexOf(document.activeElement as HTMLElement);
    let nextIndex = 0;

    if (currentIndex === -1) {
      nextIndex = 0;
    } else if (direction === 'up') {
      nextIndex = (currentIndex - 1 + focusable.length) % focusable.length;
    } else {
      nextIndex = (currentIndex + 1) % focusable.length;
    }

    const target = focusable[nextIndex];
    target.focus();
    target.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleDpad = (direction: 'up' | 'down' | 'left' | 'right' | 'ok') => {
    if (direction === 'up') {
      navigateFocus('up');
    } else if (direction === 'down') {
      navigateFocus('down');
    } else if (direction === 'left') {
      triggerKeyEvent('ArrowLeft');
    } else if (direction === 'right') {
      triggerKeyEvent('ArrowRight');
    } else if (direction === 'ok') {
      const active = document.activeElement as HTMLElement;
      if (active) {
        if (active.tagName === 'BUTTON') {
          active.click();
        } else {
          triggerKeyEvent('Enter');
        }
      }
    }
  };

  return (
    <div
      id="tv-remote-container"
      className="fixed bottom-6 right-6 z-50 w-72 rounded-2xl border border-cyan-500/30 bg-[#070b14]/95 p-4 shadow-2xl backdrop-blur-xl animate-in fade-in slide-in-from-bottom-5 duration-200"
    >
      {/* Remote Header */}
      <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-3">
        <div className="flex items-center gap-2">
          <Tv className="w-4 h-4 text-cyan-400" />
          <span className="text-xs font-bold uppercase tracking-wider text-slate-200">
            Android TV Remote
          </span>
        </div>
        <button
          onClick={onClose}
          className="text-slate-400 hover:text-white p-1 rounded-md hover:bg-slate-800 transition-colors"
          title="Close Remote Simulator"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <p className="text-[11px] text-slate-400 mb-4 text-center">
        Use on-screen D-Pad or your keyboard (<span className="text-cyan-400">Arrow Keys</span> & <span className="text-cyan-400">Enter</span>) to navigate sliders.
      </p>

      {/* D-Pad Controller */}
      <div className="relative w-44 h-44 mx-auto mb-5 rounded-full bg-[#0d1322] border-2 border-cyan-500/20 shadow-inner flex items-center justify-center">
        {/* Up Button */}
        <button
          onClick={() => handleDpad('up')}
          className="absolute top-2 w-12 h-10 flex items-center justify-center text-slate-300 hover:text-cyan-400 hover:bg-cyan-500/10 active:scale-95 rounded-t-full transition-all"
          title="D-Pad Up (Previous Control)"
        >
          <ChevronUp className="w-6 h-6" />
        </button>

        {/* Down Button */}
        <button
          onClick={() => handleDpad('down')}
          className="absolute bottom-2 w-12 h-10 flex items-center justify-center text-slate-300 hover:text-cyan-400 hover:bg-cyan-500/10 active:scale-95 rounded-b-full transition-all"
          title="D-Pad Down (Next Control)"
        >
          <ChevronDown className="w-6 h-6" />
        </button>

        {/* Left Button */}
        <button
          onClick={() => handleDpad('left')}
          className="absolute left-2 w-10 h-12 flex items-center justify-center text-slate-300 hover:text-cyan-400 hover:bg-cyan-500/10 active:scale-95 rounded-l-full transition-all"
          title="D-Pad Left (Decrease Slider)"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>

        {/* Right Button */}
        <button
          onClick={() => handleDpad('right')}
          className="absolute right-2 w-10 h-12 flex items-center justify-center text-slate-300 hover:text-cyan-400 hover:bg-cyan-500/10 active:scale-95 rounded-r-full transition-all"
          title="D-Pad Right (Increase Slider)"
        >
          <ChevronRight className="w-6 h-6" />
        </button>

        {/* Center OK Button */}
        <button
          onClick={() => handleDpad('ok')}
          className="w-14 h-14 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 text-black font-bold text-xs flex flex-col items-center justify-center shadow-lg active:scale-90 hover:brightness-110 transition-all"
          title="OK / Select / Reset"
        >
          <Circle className="w-4 h-4 fill-black mb-0.5" />
          <span>OK</span>
        </button>
      </div>

      {/* Auxiliary TV Action Buttons */}
      <div className="grid grid-cols-3 gap-2">
        <button
          onClick={onNavigateHome}
          className="flex flex-col items-center justify-center py-2 px-1 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
          title="Home Dashboard"
        >
          <Home className="w-4 h-4 mb-1" />
          <span className="text-[10px] font-medium">Home</span>
        </button>

        <button
          onClick={() => window.history.back()}
          className="flex flex-col items-center justify-center py-2 px-1 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
          title="Back"
        >
          <Undo2 className="w-4 h-4 mb-1" />
          <span className="text-[10px] font-medium">Back</span>
        </button>

        <button
          onClick={onToggleMute}
          className={`flex flex-col items-center justify-center py-2 px-1 rounded-lg transition-colors ${
            isMuted
              ? 'bg-red-500/20 text-red-400 border border-red-500/30'
              : 'bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white'
          }`}
          title="Toggle Mute"
        >
          {isMuted ? <VolumeX className="w-4 h-4 mb-1" /> : <Volume2 className="w-4 h-4 mb-1" />}
          <span className="text-[10px] font-medium">{isMuted ? 'Muted' : 'Mute'}</span>
        </button>
      </div>
    </div>
  );
};
