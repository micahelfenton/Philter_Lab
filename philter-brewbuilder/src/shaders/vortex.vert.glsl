// ── VORTEX VERTEX SHADER ─────────────────────────────────────────────────
// Standard pass-through. The entire visual is computed in the fragment shader.
// vUv carries the [0,1] UV coordinates to the fragment stage.

varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
