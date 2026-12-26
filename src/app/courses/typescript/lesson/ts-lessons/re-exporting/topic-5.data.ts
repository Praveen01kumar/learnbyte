import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Forwarding types`,
  level: `intermediate`,
  paragraphs: [
    `Types pass through re-exports like values, and tsc drops them from the output, provided it can see that they are types. Tools that compile one file at a time cannot. For them, export { Order } from "./order.js" is a promise that a value exists, and the bundler looks for it in vain.`,
    `The word type settles it. You can mark the whole statement, or single names in the braces. With isolatedModules or verbatimModuleSyntax switched on, tsc demands it and reports TS1205 where it is missing.`,
    `A forwarded type is a real public commitment, by the way. If your barrel exports a function that returns a Receipt, export Receipt as well, or callers will reach past the barrel to get it.`
  ],
  analogy: `On a removal list, "piano" and "photo of the piano" need different vans. If the list does not say which, somebody arrives with straps for a photo.`,
  wrongCode: `// file: order.ts
export interface Order { id: string; lines: number }
export const emptyOrder = (id: string): Order => ({ id, lines: 0 });
// file: index.ts
export { Order, emptyOrder } from "./order.js";`,
  compilerError: `index.ts(1,10): error TS1205: Re-exporting a type when 'isolatedModules' is enabled requires using 'export type'.`,
  code: `// file: order.ts
export interface Order {
  id: string;
  lines: number;
}
export type OrderId = Order["id"];
export const emptyOrder = (id: string): Order => ({ id, lines: 0 });
// file: index.ts
export { emptyOrder, type Order } from "./order.js";
export type { OrderId } from "./order.js";
import { emptyOrder } from "./order.js";

console.log(emptyOrder("O-7"));`,
  compilerResult: `No errors.`,
  emittedJs: `export { emptyOrder } from "./order.js";
import { emptyOrder } from "./order.js";
console.log(emptyOrder("O-7"));`,
  output: `{ id: 'O-7', lines: 0 }`,
  note: `In the output only emptyOrder is left in the export line. The type names are gone, as they should be.`,
  mistakes: [
    `Marking a class with export type in a barrel and then wondering why nobody can construct it. TS1362 says that it was exported using export type.`,
    `Turning a type into a value export by hand, with a dummy constant of the same name, to please a bundler.`
  ],
  edgeCases: [
    `Both forms are erased, so a barrel made only of type exports costs nothing at runtime.`
  ],
  subsections: [
    {
      heading: `5.1 Star exports for types only`,
      level: `intermediate`,
      paragraphs: [
        `TypeScript 5.0 added export type * from and export type * as name from. The first forwards everything as types, the second groups it. No import remains in the output, even if the source file also contains values.`,
        `It suits modules with generated types, for example from an API description, where listing sixty names would be silly.`
      ],
      analogy: `You may photograph every page of the pattern book. You may not take the sewing machine that stands next to it.`,
      wrongCode: `// file: api-types.ts
export interface Customer { id: number; name: string }
export class ApiClient { baseUrl = "/api" }
// file: contracts.ts
export type * from "./api-types.js";
// file: index.ts
import { ApiClient } from "./contracts.js";
console.log(new ApiClient().baseUrl);`,
      compilerError: `index.ts(2,17): error TS1362: 'ApiClient' cannot be used as a value because it was exported using 'export type'.`,
      code: `// file: api-types.ts
console.log("client code loaded");
export interface Customer {
  id: number;
  name: string;
}
export type Role = "admin" | "guest";
// file: index.ts
export type * from "./api-types.js";
export type * as api from "./api-types.js";
import type { Customer, Role } from "./api-types.js";

const role: Role = "guest";
const customer: Customer = { id: 4, name: "Oona" };
console.log(customer.name, role);`,
      compilerResult: `No errors.`,
      emittedJs: `const role = "guest";
const customer = { id: 4, name: "Oona" };
console.log(customer.name, role);`,
      output: `Oona guest`,
      note: `On versions before 5.0, list the names with export type { ... }. There is no star form for types there.`
    },
    {
      heading: `5.2 Hiding implementation types behind a barrel`,
      level: `advanced`,
      paragraphs: [
        `A barrel can narrow what outsiders see. Export an interface and a factory function, and leave the class out. The class can change completely, since its name never appeared in public.`,
        `The factory declares the interface as its return type. Without that annotation, the inferred type would be the class, and its extra members would leak.`
      ],
      analogy: `The menu says "soup of the day". Which pot it comes from, and that there is a second pot, is nobody's concern outside the kitchen.`,
      wrongCode: `// file: cache/memory-cache.ts
import type { Cache } from "./types.js";
export class MemoryCache implements Cache {
  readonly store = new Map<string, string>();
  get(key: string): string | undefined { return this.store.get(key); }
}
// file: cache/types.ts
export interface Cache { get(key: string): string | undefined }
// file: cache/index.ts
import type { Cache } from "./types.js";
import { MemoryCache } from "./memory-cache.js";
export type { Cache } from "./types.js";
export const createCache = (): Cache => new MemoryCache();
// file: index.ts
import { createCache } from "./cache/index.js";
console.log(createCache().store.size);`,
      compilerError: `index.ts(2,27): error TS2339: Property 'store' does not exist on type 'Cache'.`,
      code: `// file: cache/types.ts
export interface Cache {
  get(key: string): string | undefined;
  set(key: string, value: string): void;
}
// file: cache/memory-cache.ts
import type { Cache } from "./types.js";
export class MemoryCache implements Cache {
  private readonly store = new Map<string, string>();
  get(key: string): string | undefined {
    return this.store.get(key);
  }
  set(key: string, value: string): void {
    this.store.set(key, value);
  }
}
// file: cache/index.ts
import type { Cache } from "./types.js";
import { MemoryCache } from "./memory-cache.js";

export type { Cache } from "./types.js";
export const createCache = (): Cache => new MemoryCache();
// file: index.ts
import { createCache, type Cache } from "./cache/index.js";

const sessions: Cache = createCache();
sessions.set("u1", "dark mode");
console.log(sessions.get("u1"), sessions.get("u2"));`,
      compilerResult: `No errors.`,
      output: `dark mode undefined`,
      note: `A file named index.ts that contains one short factory is still a barrel in spirit. Once it grows to three functions, move them into a file and re-export.`
    }
  ]
};
