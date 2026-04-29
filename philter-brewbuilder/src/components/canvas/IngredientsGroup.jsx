import { IngredientJar } from './IngredientJar';

// 7 ingredients — 4 on the left column, 3 on the right column.
// Camera at [0, 0.4, 5] fov=62: visible horizontal range at z=0 ≈ ±4.8 wu.
// x=±3.4 keeps cards well within frame; vertical spacing of 1.3 wu fits 4 rows.

const JARS = [
  // Left column — top to bottom
  { ingredient: 'hops',    startPosition: [-3.4,  1.95, 0] },
  { ingredient: 'wheat',   startPosition: [-3.4,  0.65, 0] },
  { ingredient: 'crystal', startPosition: [-3.4, -0.65, 0] },
  { ingredient: 'toffee',  startPosition: [-3.4, -1.95, 0] },

  // Right column — top to bottom
  { ingredient: 'haze',   startPosition: [3.4,  1.3, 0] },
  { ingredient: 'oats',   startPosition: [3.4,  0.0, 0] },
  { ingredient: 'charge', startPosition: [3.4, -1.3, 0] },
];

export function IngredientsGroup() {
  return (
    <>
      {JARS.map(({ ingredient, startPosition }) => (
        <IngredientJar
          key={ingredient}
          ingredient={ingredient}
          startPosition={startPosition}
        />
      ))}
    </>
  );
}
