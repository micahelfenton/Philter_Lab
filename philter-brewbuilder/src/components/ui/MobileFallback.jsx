// MobileFallback — shown when WebGL is unsupported or viewport < 768px.
// Uses CSS-only animated rings to echo the vortex aesthetic without canvas.

export function MobileFallback() {
  const rings = [
    { size: 220, duration: '6s',   dir: 'normal',  opacity: 0.25 },
    { size: 160, duration: '3.8s', dir: 'reverse',  opacity: 0.35 },
    { size: 100, duration: '2.4s', dir: 'normal',  opacity: 0.50 },
    { size:  50, duration: '1.6s', dir: 'reverse',  opacity: 0.70 },
  ];

  return (
    <div
      className="relative w-full flex flex-col items-center justify-center rounded-xl overflow-hidden"
      style={{ minHeight: '420px', background: 'radial-gradient(ellipse at center, #0a1a24 0%, #06060F 70%)' }}
    >
      {/* CSS animated vortex rings */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        {rings.map(({ size, duration, dir, opacity }) => (
          <div
            key={size}
            className="absolute rounded-full"
            style={{
              width:  size,
              height: size,
              border: `1px solid rgba(0,255,255,${opacity})`,
              animation: `vortex-spin-${dir === 'normal' ? 'cw' : 'ccw'} ${duration} linear infinite`,
              boxShadow: `0 0 ${size * 0.06}px rgba(0,255,255,${opacity * 0.5})`,
            }}
          />
        ))}
        {/* Core glow point */}
        <div
          className="absolute rounded-full animate-vortex-pulse"
          style={{
            width: 12, height: 12,
            background: '#00FFFF',
            boxShadow: '0 0 20px 8px rgba(0,255,255,0.6)',
          }}
        />
      </div>

      {/* Text content */}
      <div className="relative z-10 text-center px-6">
        <p className="font-mono text-xs tracking-[0.35em] text-holo-cyan/50 uppercase mb-4">
          Philter System: Active
        </p>
        <p
          className="font-heading font-black text-cream uppercase leading-none mb-3"
          style={{ fontSize: 'clamp(28px, 6vw, 48px)' }}
        >
          Brew<br />
          <span className="text-holo-cyan">Builder</span>
        </p>
        <p className="font-mono text-xs text-holo-cyan/40 tracking-widest uppercase mt-4">
          Full 3D experience available on desktop
        </p>
      </div>

      {/* Scanline overlay */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: 'repeating-linear-gradient(0deg, transparent 0px, transparent 3px, rgba(0,0,0,0.08) 3px, rgba(0,0,0,0.08) 4px)',
        }}
      />
    </div>
  );
}
