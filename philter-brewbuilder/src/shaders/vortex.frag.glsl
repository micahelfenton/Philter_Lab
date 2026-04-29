// ── PHILTER BREW-BUILDER — VORTEX FRAGMENT SHADER ───────────────────────
// Approach A: Layered radial sine rings with angular swirl distortion
//
// Pipeline:
//   1. Remap UV → aspect-corrected polar coordinates (r, theta)
//   2. Warp theta by a swirl function (radius-dependent, time-driven)
//   3. Layer three ring frequencies: coarse / mid / fine
//   4. Add angular spoke lines for the Tron wireframe grid feel
//   5. Combine → colour (cyan spectrum) → scanlines → radial alpha falloff
//
// ── TWEAK GUIDE ──────────────────────────────────────────────────────────
//   RING_FREQ_*      spatial frequency (higher = tighter/more rings)
//   RING_SPEED_*     rotation speed (higher = faster spin)
//   SWIRL_AMOUNT     spiral tightness (higher = more wound-up spiral)
//   SPOKE_COUNT      number of radial grid lines (Tron cables)
//   SPOKE_SHARPNESS  0.8–0.99: higher = thinner, crisper lines
//   PULSE_AMOUNT     brightness oscillation depth (0=constant, 0.3=heavy)
//   PULSE_SPEED      oscillation frequency in Hz
//   EDGE_START       radius where alpha soft-clip begins (0–1)
//   EDGE_END         radius where alpha reaches zero
//   CORE_RADIUS      size of the hot-white centre point
// ─────────────────────────────────────────────────────────────────────────

uniform float uTime;
uniform float uAspect; // canvas width / height — keeps disc circular on any ratio
uniform float uPulse;  // 0→1 flash on ingredient drop; decayed in Vortex.jsx useFrame

varying vec2 vUv;

#define PI     3.14159265358979323846
#define TWO_PI 6.28318530717958647692

// ── TUNEABLE CONSTANTS ────────────────────────────────────────────────────
#define RING_FREQ_A     9.0   // coarse ring: wide spacing, primary glow
#define RING_FREQ_B    17.0   // mid ring: tighter, secondary detail
#define RING_FREQ_C    28.0   // fine ring: tight grid texture

#define RING_SPEED_A    1.4   // coarse rotates slowly
#define RING_SPEED_B    2.1   // mid rotates faster (counter-direction via negative)
#define RING_SPEED_C    3.2   // fine rotates fastest

#define SWIRL_AMOUNT    3.8   // angular warp per unit radius (increase for tighter spiral)

#define SPOKE_COUNT     8.0   // N radial grid lines — multiples of 4 look best
#define SPOKE_SHARPNESS 0.93  // push toward 0.99 for laser-thin lines

#define PULSE_AMOUNT    0.12  // ±fraction of overall brightness
#define PULSE_SPEED     2.2   // pulse oscillation in radians/sec

#define EDGE_START      0.62  // alpha falloff begins here
#define EDGE_END        0.90  // alpha = 0 here (disc boundary)

#define CORE_RADIUS     0.055 // hot-white point at the eye of the vortex

void main() {
  // ── SETUP ─────────────────────────────────────────────────────────────
  // Remap UV [0,1] → centred [-1,1]
  vec2 uv = vUv * 2.0 - 1.0;

  // Aspect-ratio correction: stretch X so the disc is circular on screen
  // (without this, wide canvases produce an ellipse)
  uv.x *= uAspect;

  float r     = length(uv);           // radial distance from centre
  float theta = atan(uv.y, uv.x);    // angle in [-PI, PI]

  // ── SWIRL WARP ────────────────────────────────────────────────────────
  // Outer rings rotate more than inner rings, creating the vortex funnel.
  // Subtracting uTime makes the spiral appear to pull inward (suction motion).
  float swirlTheta = theta + r * SWIRL_AMOUNT - uTime * 0.55;

  // ── RING LAYER A — Coarse (structural glow, dominant) ─────────────────
  // sin peaks → smooth-stepped into thin bright arcs
  float ringsA = sin(r * RING_FREQ_A - uTime * RING_SPEED_A + swirlTheta * 0.5);
  ringsA = smoothstep(0.50, 1.0, ringsA);

  // ── RING LAYER B — Mid (secondary detail, counter-rotates) ────────────
  float ringsB = sin(r * RING_FREQ_B - uTime * RING_SPEED_B - swirlTheta * 0.35);
  ringsB = smoothstep(0.65, 1.0, ringsB) * 0.65;

  // ── RING LAYER C — Fine (tight grid texture, fastest) ─────────────────
  float ringsC = sin(r * RING_FREQ_C + uTime * RING_SPEED_C + swirlTheta * 0.2);
  ringsC = smoothstep(0.80, 1.0, ringsC) * 0.35;

  // ── TRON GRID — Angular spokes warped by the swirl ────────────────────
  // abs(sin(angle * N)) produces N pairs of bright lines per revolution.
  // The swirlTheta warp bends them into the vortex spiral.
  float spokeAngle = abs(sin(swirlTheta * SPOKE_COUNT));
  float spokes = smoothstep(SPOKE_SHARPNESS, 1.0, spokeAngle) * 0.45;

  // ── PATTERN COMBINE ───────────────────────────────────────────────────
  float pattern = ringsA + ringsB + ringsC + spokes;
  pattern = clamp(pattern, 0.0, 1.0);

  // ── PULSE ─────────────────────────────────────────────────────────────
  // The vortex "breathes" — energy surges and ebbs rhythmically.
  float pulse = sin(uTime * PULSE_SPEED) * PULSE_AMOUNT + (1.0 - PULSE_AMOUNT);
  pattern *= pulse;

  // ── COLOUR MAPPING ────────────────────────────────────────────────────
  // Three-stop gradient from deep shadow teal → mid holographic → neon cyan.
  vec3 colDim    = vec3(0.0,  0.14, 0.20); // near-black deep teal
  vec3 colMid    = vec3(0.0,  0.62, 0.82); // holographic blue-cyan
  vec3 colBright = vec3(0.0,  1.0,  1.0);  // #00FFFF — full neon

  // Core proximity factor: inner region burns hotter
  float coreFactor = 1.0 - smoothstep(0.0, 0.32, r);

  vec3 colour = mix(colDim, colMid, pattern);
  colour = mix(colour, colBright, clamp(pattern * 1.15 + coreFactor * 0.38, 0.0, 1.0));

  // ── HOT CORE ──────────────────────────────────────────────────────────
  // Tight white-cyan point — the "eye" of the vortex.
  // Adds a stark energy source at the collapse point.
  float core = 1.0 - smoothstep(0.0, CORE_RADIUS, r);
  colour += vec3(0.65, 1.0, 1.0) * core;

  // ── DROP PULSE ────────────────────────────────────────────────────────
  // uPulse spikes to 1.0 on ingredient drop (set in Vortex.jsx via store
  // subscription) then decays to 0.0 over ~0.4s via useFrame — NOT setState.
  // Creates a brilliant white-cyan flash across the whole disc.
  float pulseExpand  = 1.0 - smoothstep(0.0, EDGE_END, r); // falloff matches disc
  colour = mix(colour, vec3(0.5, 1.0, 1.0), uPulse * pulseExpand * 0.75);
  // Also widen the disc edge slightly on pulse so it appears to flare
  float pulseAlphaBoost = uPulse * pulseExpand * 0.6;

  // ── SCANLINES ─────────────────────────────────────────────────────────
  // CRT horizontal banding — baked into fragment for zero extra passes.
  // Frequency ~1.5 = ~2px bands at 1080p; lower for chunkier retro look.
  float scanline = sin(gl_FragCoord.y * 1.5) * 0.032 + 0.968;
  colour *= scanline;

  // ── RADIAL ALPHA FALLOFF ──────────────────────────────────────────────
  // Hard disc boundary with soft edge. Pattern also drives transparency so
  // the dark inter-ring gaps read as truly empty (holographic, not solid).
  float discAlpha = 1.0 - smoothstep(EDGE_START, EDGE_END + uPulse * 0.08, r);
  float alpha = discAlpha * (pattern * 0.82 + coreFactor * 0.32 + core * 0.9 + pulseAlphaBoost);
  alpha = clamp(alpha, 0.0, 1.0);

  gl_FragColor = vec4(colour, alpha);
}
