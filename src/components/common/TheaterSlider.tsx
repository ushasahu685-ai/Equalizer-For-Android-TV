/**
 * IMMERSIVE THEATER EQ - Mandatory Horizontal TheaterSlider
 * STRICT RULE: No rotary knobs/dials anywhere in the app.
 * Premium horizontal slider with neon active track, dark inactive track,
 * visible glowing thumb, live tabular readout, min/max labels, TV D-Pad support,
 * and individual reset button.
 */
import React, { useRef, useCallback } from 'react';
import { RotateCcw, Minus, Plus } from 'lucide-react';

export interface TheaterSliderProps {
  label: string;
  sublabel?: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  defaultValue?: number;
  onChange: (value: number) => void;
  formatValue?: (val: number) => string;
  accentColor?: 'blue' | 'purple' | 'gold';
  minLabel?: string;
  maxLabel?: string;
  id?: string;
  className?: string;
  disabled?: boolean;
  compact?: boolean;
  tvIndex?: number;
}

export const TheaterSlider: React.FC<TheaterSliderProps> = ({
  label,
  sublabel,
  value,
  min,
  max,
  step = 1,
  unit = '',
  defaultValue = 0,
  onChange,
  formatValue,
  accentColor = 'blue',
  minLabel,
  maxLabel,
  id,
  className = '',
  disabled = false,
  compact = false,
}) => {
  const sliderRef = useRef<HTMLInputElement>(null);

  // Percentage calculation for active track fill
  const percentage = Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));

  const displayValue = formatValue
    ? formatValue(value)
    : `${value > 0 && unit === 'dB' ? '+' : ''}${value.toFixed(step < 1 ? (step < 0.1 ? 2 : 1) : 0)}${unit ? ' ' + unit : ''}`;

  const minText = minLabel !== undefined ? minLabel : `${min}${unit}`;
  const maxText = maxLabel !== undefined ? maxLabel : `${max}${unit}`;

  const handleReset = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      if (!disabled) {
        onChange(defaultValue);
      }
    },
    [disabled, defaultValue, onChange]
  );

  const stepDown = useCallback(() => {
    if (!disabled) {
      const next = Math.max(min, Math.round((value - step) * 1000) / 1000);
      onChange(next);
    }
  }, [disabled, value, step, min, onChange]);

  const stepUp = useCallback(() => {
    if (!disabled) {
      const next = Math.min(max, Math.round((value + step) * 1000) / 1000);
      onChange(next);
    }
  }, [disabled, value, step, max, onChange]);

  // Keyboard navigation for Android TV remote simulation
  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      const delta = e.shiftKey ? step * 5 : step;
      onChange(Math.max(min, Math.round((value - delta) * 1000) / 1000));
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      const delta = e.shiftKey ? step * 5 : step;
      onChange(Math.min(max, Math.round((value + delta) * 1000) / 1000));
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onChange(defaultValue);
    }
  };

  // Color classes
  const colorMap = {
    blue: {
      gradient: 'from-cyan-500 to-blue-500',
      thumbGlow: 'shadow-[0_0_12px_rgba(0,240,255,0.8)] border-cyan-300',
      textAccent: 'text-cyan-400',
      focusRing: 'focus-within:border-cyan-500/50 focus-within:ring-1 focus-within:ring-cyan-400/40',
    },
    purple: {
      gradient: 'from-purple-500 to-fuchsia-500',
      thumbGlow: 'shadow-[0_0_12px_rgba(168,85,247,0.8)] border-purple-300',
      textAccent: 'text-purple-400',
      focusRing: 'focus-within:border-purple-500/50 focus-within:ring-1 focus-within:ring-purple-400/40',
    },
    gold: {
      gradient: 'from-amber-400 to-yellow-500',
      thumbGlow: 'shadow-[0_0_12px_rgba(245,158,11,0.8)] border-amber-300',
      textAccent: 'text-amber-400',
      focusRing: 'focus-within:border-amber-500/50 focus-within:ring-1 focus-within:ring-amber-400/40',
    },
  };

  const scheme = colorMap[accentColor];

  return (
    <div
      tabIndex={disabled ? -1 : 0}
      data-tv-control="slider"
      onKeyDown={handleKeyDown}
      className={`group relative rounded-lg border border-white/5 bg-[#0a0e18]/85 transition-all duration-150 outline-none hover:border-white/20 ${scheme.focusRing} ${
        disabled ? 'opacity-40 pointer-events-none' : ''
      } ${compact ? 'py-1.5 px-2.5' : 'p-3'} ${className}`}
    >
      {/* Header: Label, Sublabel, Step buttons, Value, Reset */}
      <div className={`flex items-center justify-between gap-1.5 ${compact ? 'mb-1' : 'mb-2'}`}>
        <div className="flex flex-col min-w-0 pr-2">
          <div className="flex items-center gap-2">
            <span className="text-xs sm:text-sm font-semibold tracking-wide text-slate-200 truncate">
              {label}
            </span>
            {sublabel && (
              <span className="text-[10px] text-slate-400 hidden sm:inline truncate">
                {sublabel}
              </span>
            )}
          </div>
        </div>

        {/* Right side controls: Steppers, Live Value, Reset */}
        <div className="flex items-center gap-1.5 shrink-0">
          {/* Fine-step buttons for precise adjustment or TV clicks */}
          <button
            type="button"
            onClick={stepDown}
            disabled={disabled || value <= min}
            aria-label={`Decrease ${label}`}
            className="w-5 h-5 flex items-center justify-center rounded bg-slate-800/80 hover:bg-slate-700 active:scale-95 text-slate-300 transition-colors disabled:opacity-30 disabled:pointer-events-none"
          >
            <Minus className="w-2.5 h-2.5" />
          </button>
          <button
            type="button"
            onClick={stepUp}
            disabled={disabled || value >= max}
            aria-label={`Increase ${label}`}
            className="w-5 h-5 flex items-center justify-center rounded bg-slate-800/80 hover:bg-slate-700 active:scale-95 text-slate-300 transition-colors disabled:opacity-30 disabled:pointer-events-none"
          >
            <Plus className="w-2.5 h-2.5" />
          </button>

          {/* Live numerical readout */}
          <div className="min-w-[64px] text-right">
            <span
              className={`font-mono text-xs sm:text-sm font-bold tracking-tight tabular-nums ${scheme.textAccent}`}
            >
              {displayValue}
            </span>
          </div>

          {/* Reset button */}
          <button
            type="button"
            onClick={handleReset}
            disabled={disabled || Math.abs(value - defaultValue) < 0.001}
            title={`Reset to default (${defaultValue}${unit})`}
            aria-label={`Reset ${label}`}
            className={`w-5 h-5 flex items-center justify-center rounded transition-colors ${
              Math.abs(value - defaultValue) < 0.001
                ? 'text-slate-600 opacity-30 cursor-not-allowed'
                : 'text-slate-400 hover:text-white hover:bg-slate-800 active:scale-95'
            }`}
          >
            <RotateCcw className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Horizontal Slider Track Container */}
      <div className="relative flex items-center py-1">
        {/* Inactive Track */}
        <div className="w-full h-2 rounded-full bg-[#141b2b] relative overflow-hidden shadow-inner border border-white/5">
          {/* Active Gradient Track */}
          <div
            className={`absolute top-0 bottom-0 left-0 bg-gradient-to-r ${scheme.gradient} transition-all duration-75`}
            style={{ width: `${percentage}%` }}
          />
        </div>

        {/* Visible Glowing Slider Thumb */}
        <div
          className={`absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-white border-2 ${scheme.thumbGlow} pointer-events-none transition-transform group-hover:scale-110`}
          style={{ left: `${percentage}%` }}
        >
          <div className="absolute inset-1 rounded-full bg-slate-900/40" />
        </div>

        {/* Invisible Native Input for Full Touch / Mouse / Accessibility Drag */}
        <input
          ref={sliderRef}
          id={id}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(parseFloat(e.target.value))}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
        />
      </div>

      {/* Min and Max Range Labels */}
      <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 mt-1 px-0.5 select-none">
        <span>{minText}</span>
        {defaultValue !== min && defaultValue !== max && (
          <span className="text-[9px] text-slate-400">
            0: {defaultValue}{unit}
          </span>
        )}
        <span>{maxText}</span>
      </div>
    </div>
  );
};
