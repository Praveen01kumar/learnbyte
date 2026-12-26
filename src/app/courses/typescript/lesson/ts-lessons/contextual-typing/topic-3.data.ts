import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. When the context is lost`,
  level: `intermediate`,
  paragraphs: [
    `Context is tied to the place. Take a callback out of the call and assign it to a variable, and there is no expectation left for it. The declaration is processed on its own, before the compiler sees that the variable is later passed to sort. It does not look ahead.`,
    `What you get is TS7006, the parameter implicitly has an any type. For a destructured parameter it is TS7031 with the same meaning.`,
    `You have three ways out. Annotate the parameters. Annotate the variable with a function type, which restores the context. Or leave the function where it was, because moving it did not make it clearer after all.`
  ],
  analogy: `The word "goal" on the sports page is something else than in a career guide. Cut out the sentence, pin it to a wall, and nobody knows which one is meant.`,
  wrongCode: `const players = [{ name: "Oda", rating: 1810 }, { name: "Finn", rating: 1932 }];

const byRating = (a, b) => b.rating - a.rating;
players.sort(byRating);`,
  compilerError: `index.ts(3,19): error TS7006: Parameter 'a' implicitly has an 'any' type.
index.ts(3,22): error TS7006: Parameter 'b' implicitly has an 'any' type.`,
  code: `interface Player {
  name: string;
  rating: number;
}

const players: Player[] = [{ name: "Oda", rating: 1810 }, { name: "Finn", rating: 1932 }];

type Compare<T> = (a: T, b: T) => number;
const byRating: Compare<Player> = (a, b) => b.rating - a.rating;

console.log([...players].sort(byRating).map((player) => player.name));`,
  compilerResult: `No errors.`,
  output: `[ 'Finn', 'Oda' ]`,
  note: `For one parameter, annotate the parameter. For several, or for functions you write often, name the function type.`,
  mistakes: [
    `Turning off noImplicitAny because "it worked inline".`,
    `Writing (a: any, b: any). The error is gone, and so is the check that rating exists.`
  ],
  edgeCases: [
    `A variable without annotation that is assigned a function later has no context either. The type is not taken from later uses.`
  ],
  subsections: [
    {
      heading: `3.1 Class members and interfaces`,
      level: `intermediate`,
      paragraphs: [
        `Many people expect that a class that implements an interface knows the parameter types of its methods. It does not. implements checks the finished class, it does not feed anything into it. The parameters have to be annotated.`,
        `The same holds for a subclass that overrides a method or a field. An object literal with the interface as its annotation is different, since there the context reaches every method.`
      ],
      analogy: `The building inspector compares the finished house with the regulations. He does not bring the bricks along. An architect who draws the plan for you is another matter.`,
      wrongCode: `interface SeedStore {
  germination(species: string, days: number): number;
}

class ColdRoom implements SeedStore {
  germination(species, days) {
    return species.length + days;
  }
}`,
      compilerError: `index.ts(6,15): error TS7006: Parameter 'species' implicitly has an 'any' type.
index.ts(6,24): error TS7006: Parameter 'days' implicitly has an 'any' type.`,
      code: `interface SeedStore {
  germination(species: string, days: number): number;
}

class ColdRoom implements SeedStore {
  germination(species: string, days: number): number {
    return species.startsWith("alpine") ? days * 2 : days;
  }
}

const shelfStore: SeedStore = {
  germination(species, days) {
    return species === "cress" ? 2 : days;
  },
};

console.log(new ColdRoom().germination("alpine poppy", 14));
console.log(shelfStore.germination("cress", 14));`,
      compilerResult: `No errors.`,
      output: `28
2`,
      note: `If you want to avoid the repetition in a class, declare a field with a function type and assign an arrow function to it. Mind that this creates one function for each instance.`
    },
    {
      heading: `3.2 Unions and overloads as unclear surroundings`,
      level: `advanced`,
      paragraphs: [
        `A context has to be unambiguous. If the expected type is a union of two function types whose parameters differ, TypeScript cannot choose and reports the implicit any. If the parameters agree, the union is no problem.`,
        `Overloaded functions are tricky for the same reason. The compiler tries the overloads one after another, and a callback without annotations can be settled with the wrong one. For your own functions, prefer one signature with a clear callback type to two overloads that differ only in the callback.`
      ],
      analogy: `If two conductors stand in front of the orchestra and one shows three beats while the other one shows four, the musicians stop playing. If both show the same, nobody minds.`,
      wrongCode: `type OnNote = ((pitch: string) => void) | ((pitch: number) => void);

const listener: OnNote = (pitch) => console.log(pitch);`,
      compilerError: `index.ts(3,27): error TS7006: Parameter 'pitch' implicitly has an 'any' type.`,
      code: `type OnNote = (pitch: string | number) => void;

const listener: OnNote = (pitch) => {
  console.log(typeof pitch === "number" ? \`\${pitch} Hz\` : \`note \${pitch}\`);
};

listener("A4");
listener(440);`,
      compilerResult: `No errors.`,
      output: `note A4
440 Hz`,
      note: `The two types say different things. A union of functions means: I will give you one of two functions. A function with a union parameter means: be ready for both.`
    }
  ]
};
