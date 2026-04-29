import { useBrewStore } from '../../store/useBrewStore';

export function StatusStrip() {
  const { ingredients, phase, totalDrops } = useBrewStore(s => ({
    ingredients: s.ingredients,
    phase:       s.phase,
    totalDrops:  s.totalDrops,
  }));

  const LABELS = {
    hops: 'HOPS', haze: 'HAZE', wheat: 'WHEAT',
    oats: 'OATS', crystal: 'CRYSTAL', charge: 'CHARGE', toffee: 'TOFFEE',
  };

  const active = Object.entries(ingredients)
    .filter(([, count]) => count > 0)
    .map(([key, count]) => `${LABELS[key]}${count > 1 ? ' ×' + count : ' ✓'}`);

  const statusLeft = active.length > 0
    ? active.join('  ·  ')
    : 'Awaiting ingredients';

  const remaining = 3 - totalDrops;
  const hint = phase === 'reveal'
    ? '▶ Reveal Ready'
    : remaining > 0
    ? `${remaining} drop${remaining !== 1 ? 's' : ''} remaining`
    : '';

  return (
    <div
      className="absolute bottom-0 inset-x-0 z-10 flex items-center justify-between overflow-hidden"
      style={{
        /* ≥ 44px height for accessibility */
        minHeight:      '44px',
        height:         '44px',
        background:     'rgba(0,4,10,0.82)',
        backdropFilter: 'blur(10px)',
        borderTop:      '1px solid rgba(0,255,255,0.14)',
        fontFamily:     'var(--font-mono, "Share Tech Mono", monospace)',
        padding:        '0 20px',
        gap:            '16px',
      }}
    >
      {/* Left — system tag + active ingredients */}
      <div className="flex items-center overflow-hidden" style={{ gap: '20px', minWidth: 0 }}>
        <span style={{
          fontSize:      '11px',
          letterSpacing: '0.18em',
          color:         'rgba(0,255,255,0.75)',
          textTransform: 'uppercase',
          whiteSpace:    'nowrap',
          flexShrink:    0,
        }}>
          Philter System: Active
        </span>
        {active.length > 0 && (
          <span style={{
            fontSize:      '11px',
            letterSpacing: '0.14em',
            color:         'rgba(0,255,255,0.55)',
            textTransform: 'uppercase',
            whiteSpace:    'nowrap',
            overflow:      'hidden',
            textOverflow:  'ellipsis',
          }}>
            {statusLeft}
          </span>
        )}
      </div>

      {/* Right — drops remaining / reveal */}
      {hint && (
        <span style={{
          fontSize:      '11px',
          letterSpacing: '0.16em',
          fontWeight:    600,
          color:         phase === 'reveal' ? 'var(--amber, #C8891A)' : 'rgba(0,255,255,0.6)',
          textShadow:    phase === 'reveal' ? '0 0 10px var(--amber, #C8891A)' : 'none',
          textTransform: 'uppercase',
          whiteSpace:    'nowrap',
          flexShrink:    0,
        }}>
          {hint}
        </span>
      )}
    </div>
  );
}
