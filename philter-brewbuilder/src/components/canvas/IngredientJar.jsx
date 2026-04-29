import { useRef, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { useBrewStore } from '../../store/useBrewStore';

const DROP_RADIUS = 1.15;

// Per-ingredient visual config — images sit in same folder as Philter.html
const SPRITE_CONFIG = {
  hops:    { image: 'ing-hops.png',    accent: '#44FF44', label: 'HOPS',    desc: 'Bitterness'  },
  haze:    { image: 'ing-haze.png',    accent: '#00CFFF', label: 'HAZE',    desc: 'Tropical'    },
  wheat:   { image: 'ing-wheat.png',   accent: '#F0C030', label: 'WHEAT',   desc: 'Body'        },
  oats:    { image: 'ing-oats.png',    accent: '#D4A060', label: 'OATS',    desc: 'Silk'        },
  crystal: { image: 'ing-crystal.png', accent: '#C8891A', label: 'CRYSTAL', desc: 'Caramel'     },
  charge:  { image: 'ing-charge.png',  accent: '#FFD700', label: 'CHARGE',  desc: 'Kick'        },
  toffee:  { image: 'ing-toffee.png',  accent: '#B8620A', label: 'TOFFEE',  desc: 'Depth'       },
};

function pointerToWorld(e, camera, canvasEl) {
  const rect = canvasEl.getBoundingClientRect();
  const nx   = ((e.clientX - rect.left) / rect.width)  *  2 - 1;
  const ny   = -((e.clientY - rect.top)  / rect.height) *  2 + 1;
  const vec  = new THREE.Vector3(nx, ny, 0.5).unproject(camera);
  const dir  = vec.sub(camera.position).normalize();
  const t    = -camera.position.z / dir.z;
  return camera.position.clone().add(dir.multiplyScalar(t));
}

export function IngredientJar({ ingredient, startPosition }) {
  const { camera, gl } = useThree();

  const groupRef   = useRef();
  const isDragging = useRef(false);
  const pos        = useRef([...startPosition]);
  const scaleVal   = useRef(1);
  const absorbing  = useRef(false);

  const dropCount  = useBrewStore(s => s.ingredients[ingredient]);
  const totalDrops = useBrewStore(s => s.totalDrops);
  const locked     = totalDrops >= 3;

  const cfg = SPRITE_CONFIG[ingredient];

  useEffect(() => {
    const canvas = gl.domElement;

    const onMove = (e) => {
      if (!isDragging.current || locked) return;
      const wp = pointerToWorld(e, camera, canvas);
      pos.current = [wp.x, wp.y];
    };

    const onUp = () => {
      if (!isDragging.current) return;
      isDragging.current = false;

      const dist = Math.hypot(pos.current[0], pos.current[1]);
      if (dist < DROP_RADIUS && !locked) {
        useBrewStore.getState().dropIngredient(ingredient);
        absorbing.current = true;
      }
    };

    canvas.addEventListener('pointermove', onMove, { passive: true });
    canvas.addEventListener('pointerup',   onUp);
    return () => {
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup',   onUp);
    };
  }, [camera, gl, ingredient, locked]);

  useEffect(() => {
    if (!absorbing.current) {
      pos.current      = [...startPosition];
      scaleVal.current = 1;
    }
  }, [dropCount, startPosition]);

  useFrame((_, delta) => {
    if (!groupRef.current) return;

    const [sx, sy] = startPosition;
    const [cx, cy] = pos.current;

    if (absorbing.current) {
      scaleVal.current = Math.max(0, scaleVal.current - delta * 5);
      pos.current = [cx * (1 - delta * 4), cy * (1 - delta * 4)];

      if (scaleVal.current < 0.02) {
        absorbing.current = false;
        pos.current       = [...startPosition];
        scaleVal.current  = 0;
        setTimeout(() => { scaleVal.current = 0.01; }, 350);
      }
    } else if (!isDragging.current) {
      const speed = Math.min(1, delta * 9);
      pos.current = [
        cx + (sx - cx) * speed,
        cy + (sy - cy) * speed,
      ];
      scaleVal.current = Math.min(1, scaleVal.current + delta * 7);
    } else {
      scaleVal.current = Math.min(1.12, scaleVal.current + delta * 4);
    }

    groupRef.current.position.set(pos.current[0], pos.current[1], 0);
    groupRef.current.scale.setScalar(scaleVal.current);
  });

  const isOver = !locked && dropCount > 0;
  const cardOpacity = locked && dropCount === 0 ? 0.35 : 1;

  return (
    <group ref={groupRef} position={startPosition}>

      {/* Invisible hit mesh — handles all pointer/drag interaction */}
      <mesh
        onPointerDown={(e) => {
          if (locked) return;
          e.stopPropagation();
          isDragging.current = true;
        }}
      >
        <planeGeometry args={[1.1, 1.4]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      {/* 2D illustrated card via Drei Html */}
      <Html
        center
        distanceFactor={5}
        style={{ pointerEvents: 'none', userSelect: 'none' }}
      >
        <div style={{
          opacity:    cardOpacity,
          transition: 'opacity 0.3s ease',
          cursor:     locked ? 'default' : 'grab',
          width:      '88px',
          filter:     locked && dropCount === 0
            ? 'saturate(0.2) brightness(0.6)'
            : `drop-shadow(0 0 ${isOver ? 16 : 8}px ${cfg.accent}${isOver ? 'cc' : '66'})`,
        }}>
          {/* Illustration area — cream/warm white so image background blends */}
          <div style={{
            background:   'rgba(248, 244, 234, 0.96)',
            borderRadius: '8px 8px 0 0',
            border:       `2px solid ${cfg.accent}`,
            borderBottom: 'none',
            padding:      '8px 8px 4px',
            textAlign:    'center',
          }}>
            <img
              src={cfg.image}
              alt={cfg.label}
              style={{
                width:     '68px',
                height:    '68px',
                objectFit: 'contain',
                display:   'block',
                margin:    '0 auto',
              }}
              draggable={false}
            />
          </div>

          {/* Label band */}
          <div style={{
            background:    '#06060F',
            borderRadius:  '0 0 8px 8px',
            border:        `2px solid ${cfg.accent}`,
            borderTop:     `1px solid ${cfg.accent}40`,
            padding:       '5px 4px 6px',
            textAlign:     'center',
            fontFamily:    '"Share Tech Mono", monospace',
          }}>
            <div style={{
              fontSize:      '7px',
              letterSpacing: '0.22em',
              color:         cfg.accent,
              textTransform: 'uppercase',
              textShadow:    `0 0 8px ${cfg.accent}80`,
              marginBottom:  '4px',
            }}>
              {cfg.label}
            </div>
            {/* Drop pips */}
            <div style={{
              fontSize:      '10px',
              letterSpacing: '3px',
              color:         dropCount > 0 ? '#00FFFF' : 'rgba(0,255,255,0.25)',
              textShadow:    dropCount > 0 ? '0 0 8px #00FFFF' : 'none',
            }}>
              {'◈'.repeat(dropCount)}
              {'○'.repeat(Math.max(0, 3 - dropCount))}
            </div>
          </div>
        </div>
      </Html>

    </group>
  );
}
