import { useEffect, useRef } from 'react';
import { useBrewStore } from '../../store/useBrewStore';

const IBU_MAX = 75;
const ABV_MAX = 2.4;
const SRM_MAX = 18;

function StatBar({ label, value, max, accent }) {
  const pct = Math.min(100, Math.round((value / max) * 100));
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
      <span style={{
        fontFamily:    'var(--font-mono, "Share Tech Mono", monospace)',
        fontSize:      '11px',
        letterSpacing: '0.16em',
        color:         'rgba(0,255,255,0.45)',
        width:         '32px',
        textTransform: 'uppercase',
        flexShrink:    0,
      }}>
        {label}
      </span>
      <div style={{
        flex:         1,
        height:       '4px',
        background:   'rgba(0,255,255,0.1)',
        borderRadius: '3px',
        overflow:     'hidden',
      }}>
        <div style={{
          width:        `${pct}%`,
          height:       '100%',
          background:   accent,
          borderRadius: '3px',
          boxShadow:    `0 0 10px ${accent}`,
          transition:   'width 1.4s cubic-bezier(0.16, 1, 0.3, 1)',
        }} />
      </div>
      <span style={{
        fontFamily:         'var(--font-mono, "Share Tech Mono", monospace)',
        fontSize:           '12px',
        color:              'rgba(0,255,255,0.7)',
        width:              '34px',
        textAlign:          'right',
        flexShrink:         0,
        fontVariantNumeric: 'tabular-nums',
      }}>
        {value}
      </span>
    </div>
  );
}

export function RevealPanel() {
  const { phase, recommendation, stats, resetBrew } = useBrewStore(s => ({
    phase:          s.phase,
    recommendation: s.recommendation,
    stats:          s.stats,
    resetBrew:      s.resetBrew,
  }));

  const panelRef = useRef();
  const cardRef  = useRef();

  useEffect(() => {
    if (phase !== 'reveal' || !panelRef.current) return;

    panelRef.current.style.opacity = '0';
    if (cardRef.current) {
      cardRef.current.style.opacity   = '0';
      cardRef.current.style.transform = 'translateY(28px)';
    }

    const t1 = setTimeout(() => {
      if (!panelRef.current) return;
      panelRef.current.style.transition = 'opacity 0.6s ease';
      panelRef.current.style.opacity    = '1';
    }, 500);

    const t2 = setTimeout(() => {
      if (!cardRef.current) return;
      cardRef.current.style.transition = 'opacity 0.7s ease, transform 0.7s cubic-bezier(0.16,1,0.3,1)';
      cardRef.current.style.opacity    = '1';
      cardRef.current.style.transform  = 'translateY(0)';
    }, 950);

    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [phase]);

  if (phase !== 'reveal' || !recommendation) return null;

  const { name, style, abvDisplay, image, desc, accent, matchPct } = recommendation;

  return (
    <div
      ref={panelRef}
      style={{
        position:       'absolute',
        inset:          0,
        /* z-50 ensures this sits above both grid columns and any canvas overlays */
        zIndex:         50,
        display:        'flex',
        alignItems:     'center',
        justifyContent: 'center',
        background:     'rgba(0,4,12,0.94)',
        backdropFilter: 'blur(16px)',
        opacity:        0,
        padding:        '24px 16px',
      }}
    >
      <div
        ref={cardRef}
        style={{
          maxWidth: '520px',
          width:    '100%',
          opacity:  0,
        }}
      >
        {/* System header */}
        <p style={{
          fontFamily:    'var(--font-mono, "Share Tech Mono", monospace)',
          fontSize:      '11px',
          letterSpacing: '0.24em',
          color:         'rgba(0,255,255,0.4)',
          textTransform: 'uppercase',
          textAlign:     'center',
          marginBottom:  '20px',
        }}>
          ◈ Analysis Complete · Brew Signature Identified ◈
        </p>

        {/* Card */}
        <div style={{
          background:     'rgba(0,6,18,0.92)',
          backdropFilter: 'blur(10px)',
          border:         `1.5px solid ${accent}55`,
          borderRadius:   '16px',
          padding:        '28px',
          boxShadow:      `0 0 80px ${accent}22, inset 0 0 40px rgba(0,0,0,0.5)`,
        }}>

          {/* Beer image + name row */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '24px', marginBottom: '22px' }}>
            <img
              src={image}
              alt={name}
              style={{
                height:    '120px',
                width:     'auto',
                objectFit: 'contain',
                filter:    `drop-shadow(0 0 18px ${accent}bb)`,
                flexShrink: 0,
              }}
              onError={(e) => { e.target.style.display = 'none'; }}
            />
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{
                fontFamily:    'var(--font-mono, "Share Tech Mono", monospace)',
                fontSize:      '11px',
                letterSpacing: '0.22em',
                color:         'rgba(0,255,255,0.4)',
                textTransform: 'uppercase',
                marginBottom:  '6px',
              }}>
                Your Match
              </p>
              <h3 style={{
                fontFamily:    'var(--font-heading, Syne, sans-serif)',
                fontWeight:    900,
                fontSize:      'clamp(22px, 4vw, 36px)',
                color:         'var(--cream, #F2ECD8)',
                lineHeight:    1,
                letterSpacing: '-0.02em',
                textTransform: 'uppercase',
                marginBottom:  '10px',
              }}>
                {name}
              </h3>
              <p style={{
                fontFamily:    'var(--font-mono, "Share Tech Mono", monospace)',
                fontSize:      '12px',
                letterSpacing: '0.16em',
                color:         accent,
                textTransform: 'uppercase',
                marginBottom:  '4px',
                textShadow:    `0 0 10px ${accent}88`,
              }}>
                {style}
              </p>
              <p style={{
                fontFamily:    'var(--font-mono, "Share Tech Mono", monospace)',
                fontSize:      '12px',
                letterSpacing: '0.16em',
                color:         'rgba(0,255,255,0.5)',
                textTransform: 'uppercase',
              }}>
                {abvDisplay} ABV
              </p>
            </div>
          </div>

          {/* Description */}
          <p style={{
            fontFamily:    'var(--font-mono, "Share Tech Mono", monospace)',
            fontSize:      '12px',
            color:         'rgba(242,236,216,0.65)',
            lineHeight:    1.75,
            marginBottom:  '22px',
            letterSpacing: '0.04em',
          }}>
            {desc}
          </p>

          {/* Stat bars */}
          <div style={{
            borderTop:     '1px solid rgba(0,255,255,0.08)',
            paddingTop:    '18px',
            display:       'flex',
            flexDirection: 'column',
            gap:           '12px',
            marginBottom:  '22px',
          }}>
            <StatBar label="IBU" value={stats.ibu} max={IBU_MAX} accent={accent} />
            <StatBar label="ABV" value={stats.abv} max={ABV_MAX} accent={accent} />
            <StatBar label="SRM" value={stats.srm} max={SRM_MAX} accent={accent} />
          </div>

          {/* Match score */}
          <div style={{
            display:        'flex',
            alignItems:     'center',
            justifyContent: 'space-between',
            marginBottom:   '22px',
            padding:        '14px 18px',
            background:     `${accent}0c`,
            borderRadius:   '10px',
            border:         `1px solid ${accent}25`,
          }}>
            <span style={{
              fontFamily:    'var(--font-mono, "Share Tech Mono", monospace)',
              fontSize:      '11px',
              letterSpacing: '0.2em',
              color:         'rgba(0,255,255,0.35)',
              textTransform: 'uppercase',
            }}>
              Brew Signature Match
            </span>
            <span style={{
              fontFamily:         'var(--font-mono, "Share Tech Mono", monospace)',
              fontSize:           '22px',
              fontWeight:         700,
              color:              accent,
              textShadow:         `0 0 20px ${accent}`,
              fontVariantNumeric: 'tabular-nums',
            }}>
              {matchPct}%
            </span>
          </div>

          {/* Brew Again */}
          <button
            onClick={resetBrew}
            style={{
              width:         '100%',
              padding:       '15px',
              background:    'transparent',
              border:        `1.5px solid ${accent}70`,
              borderRadius:  '10px',
              color:         accent,
              fontFamily:    'var(--font-mono, "Share Tech Mono", monospace)',
              fontSize:      '12px',
              letterSpacing: '0.28em',
              textTransform: 'uppercase',
              cursor:        'pointer',
              textShadow:    `0 0 8px ${accent}88`,
              transition:    'background 0.2s ease, box-shadow 0.2s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = `${accent}1a`;
              e.currentTarget.style.boxShadow  = `0 0 32px ${accent}50`;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'transparent';
              e.currentTarget.style.boxShadow  = 'none';
            }}
          >
            ◈ Brew Again ◈
          </button>
        </div>
      </div>
    </div>
  );
}
