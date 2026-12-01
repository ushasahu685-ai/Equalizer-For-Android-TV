/**
 * High-performance 60fps Real-Time Audio Spectrum & Waveform Canvas Visualizer
 */
import React, { useEffect, useRef } from 'react';
import { AudioEngine } from '../../audio/AudioEngine';

interface SpectrumCanvasProps {
  mode?: 'spectrum' | 'waveform' | 'both';
  height?: number;
  className?: string;
  accentColor?: 'blue' | 'purple' | 'gold';
}

export const SpectrumCanvas: React.FC<SpectrumCanvasProps> = ({
  mode = 'spectrum',
  height = 140,
  className = '',
  accentColor = 'blue',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const engine = AudioEngine.getInstance();
    let animationId: number;
    const fftSize = 256;
    const freqData = new Uint8Array(fftSize / 2);
    const timeData = new Uint8Array(fftSize);

    // Peak hold arrays for spectrum
    const peaks = new Float32Array(fftSize / 2);

    const render = () => {
      // Zero-Lag Background Media Engine:
      // When tab/app is hidden in background (e.g. user watching YouTube or playing music),
      // sleep the canvas rendering loop so 100% CPU/GPU is dedicated to YouTube with zero lag!
      if (document.hidden && engine.state.backgroundEngine?.zeroLagMode) {
        setTimeout(() => {
          animationId = requestAnimationFrame(render);
        }, 500);
        return;
      }

      animationId = requestAnimationFrame(render);

      const width = canvas.width;
      const h = canvas.height;

      engine.getFrequencyData(freqData);
      engine.getTimeDomainData(timeData);

      // Clear with slight cinematic dark trail
      ctx.fillStyle = '#060911';
      ctx.fillRect(0, 0, width, h);

      // Subtle background grid
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
      ctx.lineWidth = 1;
      for (let y = 0; y < h; y += 24) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      if (mode === 'spectrum' || mode === 'both') {
        const barCount = 48;
        const barWidth = (width / barCount) - 2;

        for (let i = 0; i < barCount; i++) {
          // Logarithmic distribution to give bass and mids proper visual presence
          const logIdx = Math.floor(Math.pow(i / barCount, 1.6) * (freqData.length - 1));
          const val = freqData[logIdx] / 255;
          const barHeight = Math.max(3, val * (h - 16));

          // Decay peak hold
          if (barHeight > peaks[i]) {
            peaks[i] = barHeight;
          } else {
            peaks[i] = Math.max(0, peaks[i] - 1.2);
          }

          const x = i * (barWidth + 2);
          const y = h - barHeight;

          // Gradient fill
          const grad = ctx.createLinearGradient(0, h, 0, 0);
          if (accentColor === 'purple') {
            grad.addColorStop(0, '#6366f1');
            grad.addColorStop(0.6, '#a855f7');
            grad.addColorStop(1, '#f43f5e');
          } else if (accentColor === 'gold') {
            grad.addColorStop(0, '#d97706');
            grad.addColorStop(0.7, '#fbbf24');
            grad.addColorStop(1, '#fef08a');
          } else {
            grad.addColorStop(0, '#0284c7');
            grad.addColorStop(0.65, '#00f0ff');
            grad.addColorStop(1, '#a855f7');
          }

          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.roundRect(x, y, barWidth, barHeight, [2, 2, 0, 0]);
          ctx.fill();

          // Peak dot
          if (peaks[i] > 3) {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(x, h - peaks[i] - 2, barWidth, 2);
          }
        }
      }

      if (mode === 'waveform' || mode === 'both') {
        ctx.beginPath();
        ctx.lineWidth = mode === 'both' ? 1.5 : 2;
        ctx.strokeStyle = accentColor === 'purple' ? '#c084fc' : accentColor === 'gold' ? '#fcd34d' : '#38bdf8';
        ctx.shadowColor = accentColor === 'purple' ? 'rgba(192, 132, 252, 0.6)' : 'rgba(56, 189, 248, 0.6)';
        ctx.shadowBlur = 6;

        const sliceWidth = width / timeData.length;
        let x = 0;

        for (let i = 0; i < timeData.length; i++) {
          const v = timeData[i] / 128.0; // 0 to 2
          const y = (v * h) / 2;

          if (i === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
          x += sliceWidth;
        }
        ctx.stroke();
        ctx.shadowBlur = 0; // reset
      }
    };

    render();

    return () => {
      cancelAnimationFrame(animationId);
    };
  }, [mode, accentColor]);

  return (
    <div className={`relative overflow-hidden rounded-xl border border-white/5 bg-[#060911] ${className}`}>
      <canvas
        ref={canvasRef}
        width={600}
        height={height}
        className="w-full block"
        style={{ height: `${height}px` }}
      />
    </div>
  );
};
