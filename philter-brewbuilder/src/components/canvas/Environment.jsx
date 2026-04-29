// Environment — lighting for the brew-builder canvas.
// MeshToonMaterial requires at least one directional light to shade correctly.

export function Environment() {
  return (
    <>
      <ambientLight intensity={0.12} color="#001828" />

      {/* Key directional light — drives MeshToonMaterial step shading */}
      <directionalLight position={[3, 5, 3]} intensity={1.4} color="#ffffff" />

      {/* Cyan fill from the vortex direction */}
      <pointLight position={[0, 0, 2.5]} intensity={0.9} color="#00FFFF" />

      {/* Rim lights for ingredient jar depth */}
      <pointLight position={[ 5, 3, 1]} intensity={0.3} color="#004466" />
      <pointLight position={[-5, -3, 1]} intensity={0.3} color="#004466" />

      {/* Warm crimson under-glow — echoes the reference image's red ambience */}
      <pointLight position={[0, -4, -1]} intensity={0.2} color="#8B0000" />
    </>
  );
}
