import { useEffect, useRef } from 'react';
import { useBrewStore } from '../../store/useBrewStore';
import { ReadoutPanel } from '../ui/ReadoutPanel';
import { StatusStrip } from '../ui/StatusStrip';

export function BrewCanvas() {
  const phase       = useBrewStore(s => s.phase);
  const totalDrops  = useBrewStore(s => s.totalDrops);
  const isRevealing = phase === 'reveal';

  const containerRef = useRef(null);
  const videoRef     = useRef(null);
  const prevDrops    = useRef(0);
  const loopRaf      = useRef(null);

  /*
   * Seamless loop via opacity crossfade at the loop boundary.
   * The video fades to the dark background (#06060F) in the final FADE
   * seconds, loops while invisible, then fades back in.
   * The content jump happens while opacity ≈ 0, so the viewer never sees it.
   */
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const FADE = 0.4; // seconds to fade out/in at each loop boundary

    const tick = () => {
      const dur = video.duration;
      if (dur) {
        const t = video.currentTime;
        let opacity;
        if (t > dur - FADE) {
          opacity = (dur - t) / FADE;   // ramp 1 → 0 near end
        } else if (t < FADE) {
          opacity = t / FADE;           // ramp 0 → 1 after restart
        } else {
          opacity = 1;
        }
        video.style.opacity = String(Math.max(0, opacity));
      }
      loopRaf.current = requestAnimationFrame(tick);
    };

    loopRaf.current = requestAnimationFrame(tick);
    return () => { if (loopRaf.current) cancelAnimationFrame(loopRaf.current); };
  }, []);

  // Border-glow pulse on each ingredient drop
  useEffect(() => {
    if (totalDrops === 0) { prevDrops.current = 0; return; }
    if (totalDrops > prevDrops.current && containerRef.current) {
      prevDrops.current = totalDrops;
      const el      = containerRef.current;
      const isFinal = totalDrops >= 3;
      const color   = isFinal ? 'rgba(200,137,26,0.85)' : 'rgba(0,255,255,0.65)';
      const spread  = isFinal ? '80px' : '48px';
      el.style.boxShadow = `0 0 ${spread} ${color}, inset 0 0 40px ${color.replace('0.85', '0.18').replace('0.65', '0.12')}`;
      const t = setTimeout(() => { if (el) el.style.boxShadow = 'none'; }, isFinal ? 900 : 420);
      return () => clearTimeout(t);
    }
  }, [totalDrops]);

  return (
    <div
      id="brew-canvas-container"
      ref={containerRef}
      className="w-full rounded-xl overflow-hidden relative"
      style={{
        height:     'clamp(280px, 46vh, 500px)',
        background: '#06060F',
        transition: 'box-shadow 0.55s ease',
      }}
    >
      <video
        ref={videoRef}
        autoPlay
        loop
        muted
        playsInline
        src="vortex.mp4"
        style={{
          position:  'absolute',
          inset:     0,
          width:     '100%',
          height:    '100%',
          objectFit: 'cover',
        }}
      />

      {!isRevealing && <ReadoutPanel />}
      {!isRevealing && <StatusStrip />}

      {/* CRT scanline overlay */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none rounded-xl"
        style={{
          backgroundImage: 'repeating-linear-gradient(0deg, transparent 0px, transparent 3px, rgba(0,0,0,0.06) 3px, rgba(0,0,0,0.06) 4px)',
          mixBlendMode:    'multiply',
        }}
      />
    </div>
  );
}
