import { useRef, useState, useCallback } from 'react';
import { useBrewStore } from '../../store/useBrewStore';

const INGREDIENTS = [
  { id: 'hops',    label: 'HOPS',    desc: 'Bitterness',  image: 'ing-hops.png',    accent: '#44FF44' },
  { id: 'haze',    label: 'HAZE',    desc: 'Tropical',    image: 'ing-haze.png',    accent: '#00CFFF' },
  { id: 'wheat',   label: 'WHEAT',   desc: 'Body',        image: 'ing-wheat.png',   accent: '#F0C030' },
  { id: 'oats',    label: 'OATS',    desc: 'Silk',        image: 'ing-oats.png',    accent: '#D4A060' },
  { id: 'crystal', label: 'CRYSTAL', desc: 'Caramel',     image: 'ing-crystal.png', accent: '#C8891A' },
  { id: 'charge',  label: 'CHARGE',  desc: 'Kick',        image: 'ing-charge.png',  accent: '#FFD700' },
  { id: 'toffee',  label: 'TOFFEE',  desc: 'Depth',       image: 'ing-toffee.png',  accent: '#B8620A' },
];

// ── Individual Card ───────────────────────────────────────────────────────────
function IngredientCard({ id, label, desc, image, accent, totalLocked }) {
  const dropCount = useBrewStore(s => s.ingredients[id]);
  const [flash, setFlash]     = useState(false);
  const [hovered, setHovered] = useState(false);
  const dragRef = useRef({ active: false, moved: false, ghost: null });

  const used   = dropCount > 0;
  const maxed  = dropCount >= 3;
  const locked = totalLocked || maxed;
  const dimmed = totalLocked && !used;

  const doDrop = useCallback(() => {
    if (locked) return;
    useBrewStore.getState().dropIngredient(id);
    setFlash(true);
    setTimeout(() => setFlash(false), 350);
  }, [id, locked]);

  const onPointerDown = useCallback((e) => {
    if (locked) return;
    e.preventDefault();
    const d = dragRef.current;
    d.active = true;
    d.moved  = false;
    d.startX = e.clientX;
    d.startY = e.clientY;

    const onMove = (ev) => {
      if (!d.active) return;
      const dist = Math.hypot(ev.clientX - d.startX, ev.clientY - d.startY);

      if (!d.moved && dist > 10) {
        d.moved = true;
        const ghost = document.createElement('div');
        ghost.innerHTML = `
          <img src="${image}" style="width:56px;height:56px;object-fit:contain;display:block;margin:0 auto 6px" />
          <div style="font-family:'Share Tech Mono',monospace;font-size:11px;letter-spacing:0.2em;color:${accent};text-align:center;text-transform:uppercase">${label}</div>
        `;
        ghost.style.cssText = [
          'position:fixed',
          'pointer-events:none',
          'z-index:9999',
          'background:rgba(6,6,15,0.92)',
          `border:1.5px solid ${accent}`,
          'border-radius:10px',
          'padding:10px',
          'opacity:0.92',
          `box-shadow:0 0 24px ${accent}66`,
          'transform:translate(-50%,-50%) scale(0.92)',
          `left:${ev.clientX}px`,
          `top:${ev.clientY}px`,
        ].join(';');
        document.body.appendChild(ghost);
        d.ghost = ghost;
      }

      if (d.ghost) {
        d.ghost.style.left = ev.clientX + 'px';
        d.ghost.style.top  = ev.clientY + 'px';
      }
    };

    const onUp = (ev) => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);

      if (d.ghost) { document.body.removeChild(d.ghost); d.ghost = null; }

      if (d.moved) {
        const canvas = document.getElementById('brew-canvas-container');
        if (canvas) {
          const r = canvas.getBoundingClientRect();
          if (ev.clientX >= r.left && ev.clientX <= r.right &&
              ev.clientY >= r.top  && ev.clientY <= r.bottom) {
            doDrop();
          }
        }
      } else {
        doDrop();
      }
      d.active = false;
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  }, [id, image, label, accent, doDrop, locked]);

  return (
    <div
      onPointerDown={onPointerDown}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        cursor:        locked ? 'not-allowed' : 'grab',
        userSelect:    'none',
        touchAction:   'none',
        opacity:       dimmed ? 0.3 : 1,
        transform:     flash ? 'scale(0.86)' : hovered && !locked ? 'scale(1.04)' : 'scale(1)',
        transition:    'transform 0.2s ease, opacity 0.3s ease, box-shadow 0.2s ease',
        display:       'flex',
        flexDirection: 'column',
        borderRadius:  '10px',
        overflow:      'hidden',
        minWidth:      '0',
        border:        `1.5px solid ${used ? accent : 'rgba(0,255,255,0.14)'}`,
        boxShadow:     flash
          ? `0 0 32px ${accent}cc`
          : hovered && !locked
          ? `0 0 18px ${accent}60`
          : used
          ? `0 0 12px ${accent}40`
          : 'none',
      }}
    >
      {/* Illustration */}
      <div style={{
        background:     'rgba(250,246,236,0.97)',
        padding:        '10px 8px 8px',
        display:        'flex',
        alignItems:     'center',
        justifyContent: 'center',
        minHeight:      '90px',
        filter:         dimmed
          ? 'saturate(0.1) brightness(0.7)'
          : used
          ? `drop-shadow(0 0 8px ${accent}99)`
          : 'none',
        transition:     'filter 0.3s ease',
      }}>
        <img
          src={image}
          alt={label}
          draggable={false}
          style={{
            width:     '72px',
            height:    '72px',
            objectFit: 'contain',
            display:   'block',
          }}
        />
      </div>

      {/* Label band */}
      <div style={{
        background:     'rgba(0,4,12,0.95)',
        backdropFilter: 'blur(10px)',
        padding:        '8px 6px 10px',
        textAlign:      'center',
        fontFamily:     'var(--font-mono, "Share Tech Mono", monospace)',
        borderTop:      `1px solid ${used ? accent + '55' : 'rgba(0,255,255,0.08)'}`,
        flex:           1,
        display:        'flex',
        flexDirection:  'column',
        justifyContent: 'center',
        gap:            '3px',
      }}>
        <div style={{
          fontSize:      '11px',
          letterSpacing: '0.2em',
          color:         used ? accent : 'rgba(0,255,255,0.6)',
          textTransform: 'uppercase',
          textShadow:    used ? `0 0 8px ${accent}` : 'none',
          fontWeight:    700,
          lineHeight:    1,
        }}>
          {label}
        </div>
        <div style={{
          fontSize:      '10px',
          letterSpacing: '0.1em',
          color:         'rgba(0,255,255,0.35)',
          textTransform: 'uppercase',
          lineHeight:    1,
        }}>
          {desc}
        </div>
        <div style={{
          fontSize:      '11px',
          letterSpacing: '4px',
          color:         dropCount > 0 ? '#00FFFF' : 'rgba(0,255,255,0.18)',
          textShadow:    dropCount > 0 ? '0 0 8px #00FFFF' : 'none',
          marginTop:     '1px',
          lineHeight:    1,
          minHeight:     '14px',
        }}>
          {dropCount > 0 ? '◈'.repeat(dropCount) : '○'}
        </div>
      </div>
    </div>
  );
}

// ── Panel ─────────────────────────────────────────────────────────────────────
export function IngredientPanel() {
  const { totalDrops } = useBrewStore(s => ({ totalDrops: s.totalDrops }));

  const remaining = 3 - totalDrops;
  const allUsed   = totalDrops >= 3;

  return (
    <div style={{
      padding:        '16px 16px 18px',
      background:     'rgba(0,4,12,0.72)',
      backdropFilter: 'blur(10px)',
      border:         '1px solid rgba(0,255,255,0.1)',
      borderRadius:   '14px',
      height:         '100%',
      boxSizing:      'border-box',
    }}>

      {/* Header row */}
      <div style={{
        display:        'flex',
        alignItems:     'center',
        justifyContent: 'space-between',
        marginBottom:   '12px',
        flexWrap:       'wrap',
        gap:            '6px',
      }}>
        <span style={{
          fontFamily:    'var(--font-mono, "Share Tech Mono", monospace)',
          fontSize:      '11px',
          letterSpacing: '0.2em',
          color:         allUsed ? 'var(--amber, #C8891A)' : 'rgba(0,255,255,0.45)',
          textTransform: 'uppercase',
          textShadow:    allUsed ? '0 0 8px var(--amber, #C8891A)' : 'none',
        }}>
          {allUsed ? '◈ Brew Locked' : 'Select or Drag →'}
        </span>
        <span style={{
          fontFamily:    'var(--font-mono, "Share Tech Mono", monospace)',
          fontSize:      '12px',
          letterSpacing: '0.14em',
          fontWeight:    700,
          color:         allUsed ? 'var(--amber, #C8891A)' : '#00FFFF',
          textShadow:    allUsed ? '0 0 10px var(--amber, #C8891A)' : '0 0 8px rgba(0,255,255,0.5)',
        }}>
          {remaining > 0
            ? `${remaining} drop${remaining !== 1 ? 's' : ''} left`
            : '▶ Reveal ready'}
        </span>
      </div>

      {/* Ingredient grid */}
      <div style={{
        display:             'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))',
        gap:                 '10px',
      }}>
        {INGREDIENTS.map(ing => (
          <IngredientCard
            key={ing.id}
            {...ing}
            totalLocked={allUsed}
          />
        ))}
      </div>

      {/* Hint */}
      <p style={{
        fontFamily:    'var(--font-mono, "Share Tech Mono", monospace)',
        fontSize:      '10px',
        letterSpacing: '0.16em',
        color:         'rgba(0,255,255,0.2)',
        textTransform: 'uppercase',
        textAlign:     'center',
        marginTop:     '12px',
        marginBottom:  0,
      }}>
        Tap to add · Drag onto the vortex
      </p>
    </div>
  );
}
