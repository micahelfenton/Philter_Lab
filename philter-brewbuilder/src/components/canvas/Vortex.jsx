import { useRef, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import vertexShader from '../../shaders/vortex.vert.glsl?raw';
import fragmentShader from '../../shaders/vortex.frag.glsl?raw';
import { useBrewStore } from '../../store/useBrewStore';

// Vortex — the holographic centrepiece.
//
// ARCHITECTURE (read before editing):
// uTime and uPulse are mutated directly on the material's uniforms object
// inside useFrame — this bypasses React state entirely.
//
// uPulse is driven by a Zustand store SUBSCRIPTION (useBrewStore.subscribe),
// NOT by useSelector / useState. The subscription spikes pulseRef.current to
// 1.0 on each drop; useFrame decays it back to 0 over ~0.4 s.
// This means store updates NEVER trigger re-renders in the canvas. ✓

const PULSE_DECAY = 2.8; // units per second — controls how fast the flash fades

export function Vortex() {
  const matRef  = useRef();
  const pulseRef = useRef(0); // raw decay value, never touches React state

  const uniforms = useMemo(() => ({
    uTime:   { value: 0 },
    uAspect: { value: 1 },
    uPulse:  { value: 0 },
  }), []);

  // Subscribe to totalDrops — spike pulse on every new drop.
  // useBrewStore.subscribe is the correct pattern: canvas reacts to store
  // changes WITHOUT setState, WITHOUT re-render, WITHOUT useEffect deps churn.
  useEffect(() => {
    let prevDrops = useBrewStore.getState().totalDrops;

    const unsub = useBrewStore.subscribe((state) => {
      if (state.totalDrops > prevDrops) {
        // Final drop gets a bigger flash to punctuate the reveal
        pulseRef.current = state.phase === 'reveal' ? 2.5 : 1.0;
        prevDrops = state.totalDrops;
      }
    });

    return unsub;
  }, []);

  useFrame(({ clock, size }, delta) => {
    if (!matRef.current) return;

    matRef.current.uniforms.uTime.value   = clock.getElapsedTime();
    matRef.current.uniforms.uAspect.value = size.width / size.height;

    // Decay pulse — mutates ref directly, no state, no re-render
    pulseRef.current = Math.max(0, pulseRef.current - delta * PULSE_DECAY);
    matRef.current.uniforms.uPulse.value = pulseRef.current;
  });

  return (
    <mesh rotation={[-0.22, 0, 0]}>
      <planeGeometry args={[5.5, 5.5, 1, 1]} />
      <shaderMaterial
        ref={matRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        side={THREE.DoubleSide}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  );
}
