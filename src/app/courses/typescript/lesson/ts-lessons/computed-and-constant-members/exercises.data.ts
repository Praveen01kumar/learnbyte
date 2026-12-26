import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Sort the members`,
    task: `Declare an enum Mixed with five members: 3 * 4, "word".length, 1 << 3, Math.abs(-2) and a member without a value. Place the last one so that the enum compiles, and print all five values.`,
    hint: `The bare member must stand directly below a constant one, or at the very top.`,
    solution: `enum Mixed {
  Product = 3 * 4,
  Shifted = 1 << 3,
  AfterShifted,
  Letters = "word".length,
  Distance = Math.abs(-2),
}

console.log(Mixed.Product, Mixed.Shifted, Mixed.AfterShifted, Mixed.Letters, Mixed.Distance);`,
    expectedOutput: `12 8 9 4 2`
  },
  {
    title: `Versioned routes`,
    task: `Use a const variable for the version text "v2" and create a string enum ApiRoute with the members Orders and Clients whose values are /v2/orders and /v2/clients. Change the version to "v3" in one place and print both routes.`,
    hint: `Use template strings, and do not annotate the variable.`,
    solution: `const version = "v3";

enum ApiRoute {
  Orders = \`/\${version}/orders\`,
  Clients = \`/\${version}/clients\`,
}

console.log(ApiRoute.Orders);
console.log(ApiRoute.Clients);`,
    expectedOutput: `/v3/orders
/v3/clients`
  },
  {
    title: `From computed to constant`,
    task: `You get this enum: Cache with Minute = Number("60"), Hour = Math.imul(60, 60) and Day = 24 * Hour. Rewrite it so that every member is constant and it could be a const enum. Print the three values from a const enum.`,
    hint: `Replace each call by the plain expression behind it.`,
    solution: `const enum Cache {
  Minute = 60,
  Hour = Minute * 60,
  Day = Hour * 24,
}

console.log(Cache.Minute, Cache.Hour, Cache.Day);`,
    expectedOutput: `60 3600 86400`
  }
];
