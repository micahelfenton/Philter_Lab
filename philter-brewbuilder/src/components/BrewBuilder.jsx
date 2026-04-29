import { BrewCanvas } from './canvas/BrewCanvas';
import { IngredientPanel } from './ui/IngredientPanel';
import { RevealPanel } from './ui/RevealPanel';

export function BrewBuilder() {
  return (
    <div className="w-full bg-canvas-bg">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 md:py-14">

        {/* Section header */}
        <div className="text-center mb-7 md:mb-10">
          <p className="font-mono text-[10px] tracking-[0.38em] text-holo-cyan/50 uppercase mb-3 animate-crt-flicker">
            ◈ Philter System: Active ◈
          </p>
          <h2
            className="font-heading font-black text-cream uppercase leading-none tracking-tight mb-3"
            style={{ fontSize: 'clamp(30px, 4.5vw, 62px)', letterSpacing: '-0.04em' }}
          >
            Brew{' '}
            <span className="text-holo-cyan" style={{ textShadow: '0 0 40px rgba(0,255,255,0.5)' }}>
              Builder
            </span>
          </h2>
          <p className="font-mono text-xs text-holo-cyan/40 tracking-[0.25em] uppercase">
            Drop your ingredients — discover your beer.
          </p>
        </div>

        {/*
         * `relative` anchors RevealPanel's absolute inset-0 so it overlays
         * both columns, not just the canvas.
         */}
        <div className="relative">
          <div className="grid grid-cols-1 md:grid-cols-[5fr_7fr] gap-5 md:gap-6 items-start">
            {/* Left on desktop / bottom on mobile */}
            <div className="order-2 md:order-1">
              <IngredientPanel />
            </div>
            {/* Right on desktop / top on mobile */}
            <div className="order-1 md:order-2">
              <BrewCanvas />
            </div>
          </div>
          <RevealPanel />
        </div>

      </div>
    </div>
  );
}
