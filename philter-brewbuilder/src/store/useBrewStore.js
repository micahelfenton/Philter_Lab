import { create } from 'zustand';

// ── INGREDIENT CONTRIBUTION MATRIX ───────────────────────────────────────────
// 7 ingredients — each drop adds to IBU / ABV / SRM
export const INGREDIENT_WEIGHTS = {
  hops:    { ibu: 25, abv: 0.3, srm: 1  }, // bitter, aromatic
  haze:    { ibu: 14, abv: 0.3, srm: 2  }, // soft tropical bitterness
  wheat:   { ibu: 2,  abv: 0.5, srm: 3  }, // base malt, light bready
  oats:    { ibu: 1,  abv: 0.4, srm: 2  }, // smooth, creamy
  crystal: { ibu: 4,  abv: 0.4, srm: 5  }, // caramel, amber colour
  charge:  { ibu: 0,  abv: 0.8, srm: 1  }, // fermentable sugar — pure ABV kick
  toffee:  { ibu: 2,  abv: 0.5, srm: 6  }, // dark malt, rich & sweet
};

const BASE_STATS = { ibu: 0, abv: 0.0, srm: 0 };

// Normalisation ceilings for Euclidean distance (max with 3 drops of one type)
const NORM = { ibu: 75, abv: 2.4, srm: 18 };

// ── PHILTER PRODUCTS ─────────────────────────────────────────────────────────
export const PHILTER_PRODUCTS = [
  {
    id:         'haze',
    name:       'Haze',
    style:      'Tropical Hazy Lager',
    abvDisplay: '4.0%',
    image:      'hazecan-removebg-preview.png',
    desc:       'Sun-drenched haze. Brewed for maximum tropical juice and zero regrets.',
    accent:     '#3a8c24',
    ibu: 15, abv: 1.0, srm: 3,
  },
  {
    id:         'hazy-pale',
    name:       'Hazy Pale',
    style:      'New England Pale Ale',
    abvDisplay: '5.3%',
    image:      'hazypalecan-removebg-preview.png',
    desc:       'Soft, pillowy, aromatic. Hop-forward without the bite. Inner West gold.',
    accent:     '#c8891a',
    ibu: 30, abv: 1.4, srm: 5,
  },
  {
    id:         'double-red',
    name:       'Double Red',
    style:      'American Red Ale',
    abvDisplay: '6.8%',
    image:      'redcan-removebg-preview.png',
    desc:       'Bold caramel malt backbone. West-coast kick. Not here to apologise.',
    accent:     '#b51c1c',
    ibu: 45, abv: 1.8, srm: 14,
  },
  {
    id:         'iipa',
    name:       'IIPA',
    style:      'Imperial India Pale Ale',
    abvDisplay: '8.5%',
    image:      'iipacan-removebg-preview.png',
    desc:       'Double dry-hopped. Absolutely electric. Handle with extreme pleasure.',
    accent:     '#1e6b10',
    ibu: 70, abv: 2.2, srm: 8,
  },
  {
    id:         'pale-ale',
    name:       'Pale Ale',
    style:      'Australian Pale Ale',
    abvDisplay: '4.8%',
    image:      'palealecan-removebg-preview.png',
    desc:       'Clean, crisp, Australian to the core. Crafted for the long summer arvo.',
    accent:     '#1a3a8c',
    ibu: 28, abv: 1.2, srm: 5,
  },
  {
    id:         'south-pacific',
    name:       'South Pacific',
    style:      'Pacific Ale',
    abvDisplay: '4.5%',
    image:      'southpacificcan-removebg-preview.png',
    desc:       'Bright, easy-drinking ocean vibes. Salt air, good company, cold glass.',
    accent:     '#0e7a8a',
    ibu: 18, abv: 1.1, srm: 4,
  },
];

function brewDistance(stats, product) {
  const di = (stats.ibu - product.ibu) / NORM.ibu;
  const da = (stats.abv - product.abv) / NORM.abv;
  const ds = (stats.srm - product.srm) / NORM.srm;
  return Math.sqrt(di * di + da * da + ds * ds);
}

function computeRecommendation(stats) {
  let best = null;
  let bestDist = Infinity;
  for (const p of PHILTER_PRODUCTS) {
    const d = brewDistance(stats, p);
    if (d < bestDist) { bestDist = d; best = p; }
  }
  const matchPct = Math.round(Math.max(0, (1 - bestDist / Math.sqrt(3)) * 100));
  return { ...best, matchPct };
}

function computeStats(ingredients) {
  return Object.entries(ingredients).reduce((acc, [key, count]) => {
    const w = INGREDIENT_WEIGHTS[key];
    return {
      ibu: +(acc.ibu + w.ibu * count).toFixed(1),
      abv: +(acc.abv + w.abv * count).toFixed(2),
      srm: +(acc.srm + w.srm * count).toFixed(1),
    };
  }, { ...BASE_STATS });
}

// ── STORE ─────────────────────────────────────────────────────────────────────
export const useBrewStore = create((set, get) => ({

  ingredients:    { hops: 0, haze: 0, wheat: 0, oats: 0, crystal: 0, charge: 0, toffee: 0 },
  stats:          { ...BASE_STATS },
  totalDrops:     0,
  phase:          'idle',
  recommendation: null,

  dropIngredient: (ingredient) => {
    const { ingredients, totalDrops, phase } = get();

    if (phase === 'reveal') return;
    if (totalDrops >= 3)    return;
    if (!INGREDIENT_WEIGHTS[ingredient]) return;

    const newIngredients = {
      ...ingredients,
      [ingredient]: Math.min(3, ingredients[ingredient] + 1),
    };
    const newTotal = totalDrops + 1;
    const newStats = computeStats(newIngredients);
    const newPhase = newTotal >= 3 ? 'reveal' : 'brewing';
    const rec      = newPhase === 'reveal' ? computeRecommendation(newStats) : null;

    set({
      ingredients:    newIngredients,
      stats:          newStats,
      totalDrops:     newTotal,
      phase:          newPhase,
      recommendation: rec,
    });
  },

  setRecommendation: (product) => set({ recommendation: product }),

  resetBrew: () => set({
    ingredients:    { hops: 0, haze: 0, wheat: 0, oats: 0, crystal: 0, charge: 0, toffee: 0 },
    stats:          { ...BASE_STATS },
    totalDrops:     0,
    phase:          'idle',
    recommendation: null,
  }),
}));
