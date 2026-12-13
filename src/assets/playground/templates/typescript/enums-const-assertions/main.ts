// Enums, `as const` objects and literal unions, shown with a plant watering schedule.

// 1. Numeric enum: compiles to a real object, with reverse mapping (number -> name).
enum Sunlight {
  Shade, // 0
  Partial, // 1
  Full, // 2
}

// 2. String enum: no reverse mapping, but readable in logs and JSON.
enum WaterNeed {
  Low = 'low',
  Medium = 'medium',
  High = 'high',
}

// 3. `const` assertion: the object stays a plain object, and values become literal types.
//    Many teams prefer this over enums because it emits nothing extra and works with unions.
const Season = {
  Summer: 'summer',
  Monsoon: 'monsoon',
  Winter: 'winter',
} as const;

type SeasonName = (typeof Season)[keyof typeof Season]; // 'summer' | 'monsoon' | 'winter'

interface Plant {
  name: string;
  sun: Sunlight;
  water: WaterNeed;
}

const garden: Plant[] = [
  { name: 'Tulsi', sun: Sunlight.Full, water: WaterNeed.Medium },
  { name: 'Money plant', sun: Sunlight.Partial, water: WaterNeed.Low },
  { name: 'Curry leaf', sun: Sunlight.Full, water: WaterNeed.High },
];

// Days between watering, keyed by need, adjusted per season.
const baseGap: Record<WaterNeed, number> = {
  [WaterNeed.Low]: 6,
  [WaterNeed.Medium]: 3,
  [WaterNeed.High]: 2,
};

function wateringGap(plant: Plant, season: SeasonName): number {
  const gap = baseGap[plant.water];
  if (season === Season.Summer) return Math.max(1, gap - 1);
  if (season === Season.Monsoon) return gap + 2;
  return gap;
}

console.log('Sunlight object:', Sunlight);
console.log('Reverse lookup Sunlight[2]:', Sunlight[2]);
console.log('WaterNeed.High =', WaterNeed.High);
console.log('Season object:', Season);

for (const plant of garden) {
  console.log(`${plant.name} (${Sunlight[plant.sun]} sun): every ${wateringGap(plant, 'summer')} days in summer`);
}

// `as const` on arrays gives readonly tuples with literal members.
const wateringHours = [6, 18] as const;
type WateringHour = (typeof wateringHours)[number]; // 6 | 18
const next: WateringHour = 18;
console.log('Next watering hour:', next);

// const enum is erased at compile time. Playground transpiles one file at a time, so it
// is inlined here, but libraries should avoid exporting them (isolatedModules problems).
const enum Pot {
  Small = 'S',
  Large = 'L',
}
console.log('Pot size code:', Pot.Large);

// Gotchas:
//  - Numeric enums accept any number in older code paths; prefer string enums or `as const`.
//  - Object.keys(NumericEnum) returns both names and numbers because of the reverse mapping.
console.log('Keys of Sunlight:', Object.keys(Sunlight));

/*
Expected output:
Sunlight object: {
  '0': 'Shade',
  '1': 'Partial',
  '2': 'Full',
  Shade: 0,
  Partial: 1,
  Full: 2
}
Reverse lookup Sunlight[2]: Full
WaterNeed.High = high
Season object: { Summer: 'summer', Monsoon: 'monsoon', Winter: 'winter' }
Tulsi (Full sun): every 2 days in summer
Money plant (Partial sun): every 5 days in summer
Curry leaf (Full sun): every 1 days in summer
Next watering hour: 18
Pot size code: L
Keys of Sunlight: [ '0', '1', '2', 'Shade', 'Partial', 'Full' ]
*/

export {};
