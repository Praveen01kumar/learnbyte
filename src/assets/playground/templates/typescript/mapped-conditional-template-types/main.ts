// Mapped, conditional and template-literal types. They exist only at compile time,
// so each one below is paired with a runtime value you can print.

// Tiny type-level test helpers. If the assertion is wrong, the line stops compiling.
type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;
function assertType<_T extends true>(): void {}

// 1. Mapped type: loop over keys and build a new shape.
interface SensorReading {
  temperature: number;
  humidity: number;
  station: string;
}

type Nullable<T> = { [K in keyof T]: T[K] | null };
type ReadingLabels = { [K in keyof SensorReading]: string };

const missingData: Nullable<SensorReading> = { temperature: null, humidity: 61, station: 'Kochi-2' };
const labels: ReadingLabels = { temperature: 'Temp (C)', humidity: 'Humidity (%)', station: 'Station' };
console.log(missingData, labels.temperature);

// 2. Key remapping with template literals: getReadingX() style accessors.
type Getters<T> = { [K in keyof T & string as `get${Capitalize<K>}`]: () => T[K] };

function makeGetters(data: SensorReading): Getters<SensorReading> {
  return {
    getTemperature: () => data.temperature,
    getHumidity: () => data.humidity,
    getStation: () => data.station,
  };
}
const g = makeGetters({ temperature: 29.5, humidity: 72, station: 'Kochi-2' });
console.log(g.getTemperature(), g.getStation(), Object.keys(g));

// 3. Conditional types: pick a type based on another type.
type ElementOf<T> = T extends readonly (infer U)[] ? U : T;
type Unwrap<T> = T extends Promise<infer R> ? R : T;

assertType<Equal<ElementOf<string[]>, string>>();
assertType<Equal<ElementOf<number>, number>>();
assertType<Equal<Unwrap<Promise<boolean>>, boolean>>();

function firstElement<T>(value: T): ElementOf<T> {
  return (Array.isArray(value) ? value[0] : value) as ElementOf<T>;
}
console.log(firstElement([4, 5, 6]), firstElement('solo'));

// Distributive conditional types spread over unions.
type OnlyStrings<T> = T extends string ? T : never;
type Picked = OnlyStrings<'rain' | 'sun' | 404 | true>; // 'rain' | 'sun'
assertType<Equal<Picked, 'rain' | 'sun'>>();
const forecast: Picked = 'rain';
console.log(forecast);

// 4. Template-literal types build string unions.
type Unit = 'mm' | 'cm' | 'km';
type Measure = `${number}${Unit}`;
type EventName<T extends string> = `on${Capitalize<T>}Changed`;

const rainfall: Measure = '12mm';
const handlerName: EventName<'humidity'> = 'onHumidityChanged';
console.log(rainfall, handlerName);

// Mapped + template + conditional together: turn field names into listener names.
type Listeners<T> = { [K in keyof T & string as EventName<K>]: (value: T[K]) => void };
const listeners: Listeners<SensorReading> = {
  onTemperatureChanged: (v) => console.log('temp is now', v),
  onHumidityChanged: (v) => console.log('humidity is now', v),
  onStationChanged: (v) => console.log('station is now', v),
};
listeners.onTemperatureChanged(31.2);
listeners.onStationChanged('Munnar-1');

// Gotchas:
//  - Recursive conditional types are limited in depth; keep them shallow.
//  - `keyof T & string` is needed in key remapping because keys can also be number or symbol.

/*
Expected output:
{ temperature: null, humidity: 61, station: 'Kochi-2' } Temp (C)
29.5 Kochi-2 [ 'getTemperature', 'getHumidity', 'getStation' ]
4 solo
rain
12mm onHumidityChanged
temp is now 31.2
station is now Munnar-1
*/

export {};
