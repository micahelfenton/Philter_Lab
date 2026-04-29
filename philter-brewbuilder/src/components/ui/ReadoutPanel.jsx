import { useRef, useEffect, useState } from 'react';
import { useBrewStore } from '../../store/useBrewStore';

const SRM_STOPS = [
  [2,  '#F8F753'], [4,  '#F6E010'], [6,  '#F0C000'],
  [8,  '#E8A000'], [10, '#DC6800'], [13, '#C84000'],
  [17, '#A02808'], [22, '#801808'], [30, '#4E0E0E'],
];
function srmToHex(srm) {
  for (const [max, hex] of SRM_STOPS) {
    if (srm <= max) return hex;
  }
  return '#1E0606';
}

function ReadoutRow({ label, value, unit = '', extra }) {
  const [flicker, setFlicker] = useState(false);
  const prev = useRef(value);

  useEffect(() => {
    if (value !== prev.current) {
      setFlicker(true);
      const t = setTimeout(() => setFlicker(false), 220);
      prev.current = value;
      return () => clearTimeout(t);
    }
  }, [value]);

  return (
    <div
      style={{
        display:     'flex',
        alignItems:  'center',
        gap:         '12px',
        opacity:     flicker ? 0.7 : 1,
        transition:  'opacity 0.1s ease',
      }}
    >
      <span style={{
        fontFamily:    'var(--font-mono, "Share Tech Mono", monospace)',
        fontSize:      '11px',
        letterSpacing: '0.18em',
        color:         'rgba(0,255,255,0.45)',
        width:         '32px',
        textTransform: 'uppercase',
        flexShrink:    0,
      }}>
        {label}
      </span>
      <span style={{
        fontFamily:    'var(--font-mono, "Share Tech Mono", monospace)',
        fontSize:      '15px',
        fontWeight:    700,
        color:         '#00FFFF',
        letterSpacing: '0.04em',
        minWidth:      '44px',
        fontVariantNumeric: 'tabular-nums',
      }}>
        {value}{unit}
      </span>
      {extra}
    </div>
  );
}

export function ReadoutPanel() {
  const stats = useBrewStore(s => s.stats);
  const phase = useBrewStore(s => s.phase);

  const srmColor = srmToHex(stats.srm);

  if (phase === 'idle') return null;

  return (
    <div
      className="absolute top-4 right-4 z-10 rounded-xl px-5 py-4 flex flex-col gap-3"
      style={{
        background:     'rgba(0,6,14,0.85)',
        backdropFilter: 'blur(10px)',
        border:         '1px solid rgba(0,255,255,0.18)',
      }}
    >
      {/* Header */}
      <div style={{
        fontFamily:    'var(--font-mono, "Share Tech Mono", monospace)',
        fontSize:      '10px',
        letterSpacing: '0.28em',
        color:         'rgba(0,255,255,0.4)',
        textTransform: 'uppercase',
        borderBottom:  '1px solid rgba(0,255,255,0.1)',
        paddingBottom: '10px',
        marginBottom:  '2px',
      }}>
        Brew Analysis
      </div>

      <ReadoutRow label="IBU" value={stats.ibu} />
      <ReadoutRow label="ABV" value={stats.abv} unit="%" />
      <ReadoutRow
        label="SRM"
        value={stats.srm}
        extra={
          <span
            style={{
              display:     'inline-block',
              width:       '18px',
              height:      '18px',
              borderRadius: '4px',
              flexShrink:  0,
              background:  srmColor,
              boxShadow:   `0 0 8px ${srmColor}99`,
              border:      '1px solid rgba(255,255,255,0.15)',
            }}
          />
        }
      />
    </div>
  );
}
