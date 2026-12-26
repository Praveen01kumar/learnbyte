import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Dependency injection when types disappear`,
  level: `intermediate`,
  paragraphs: [
    `The injector works at runtime, and at runtime your interfaces are gone. A dependency therefore needs a token, some value that exists in JavaScript. A class is both a type and a value, so it can be its own token, and that is the case you see every day.`,
    `For everything else, such as a configuration object, a function or a plain string, Angular offers InjectionToken<T>. It is an object that acts as the key, and T is the type you get back. inject(TOKEN) returns T, or T | null if you pass { optional: true }.`,
    `A token can bring its own default through a factory, together with providedIn: 'root'. Then nobody has to remember to provide it, and the default is checked against T, unlike most of what comes next.`
  ],
  analogy: `In a cloakroom you get your coat for a numbered tag. Describing the coat ("a warm one, blue") does not help the attendant, although everybody knows what you mean.`,
  wrongCode: `import { inject } from '@angular/core';

interface UnitFormat {
  weight(grams: number): string;
}

export class ShelfLabel {
  private readonly format = inject(UnitFormat);
}`,
  compilerError: `index.ts(8,36): error TS2693: 'UnitFormat' only refers to a type, but is being used as a value here.`,
  code: `import { inject, InjectionToken, Injector, runInInjectionContext } from '@angular/core';

interface UnitFormat {
  weight(grams: number): string;
}

const UNIT_FORMAT = new InjectionToken<UnitFormat>('unit format', {
  providedIn: 'root',
  factory: () => ({ weight: (grams) => \`\${grams} g\` }),
});

class ShelfLabel {
  private readonly format = inject(UNIT_FORMAT);
  text(name: string, grams: number): string {
    return \`\${name}, \${this.format.weight(grams)}\`;
  }
}

const ounces: UnitFormat = { weight: (grams) => \`\${(grams / 28.35).toFixed(1)} oz\` };
const injector = Injector.create({ providers: [{ provide: UNIT_FORMAT, useValue: ounces }] });

const label = runInInjectionContext(injector, () => new ShelfLabel());
console.log(label.text('Pearl barley', 500));`,
  compilerResult: `No errors. The parameter grams in the factory is typed from T, without an annotation.`,
  output: `Pearl barley, 17.6 oz`,
  note: `runInInjectionContext (Angular 16) lets inject() run outside a constructor or field initializer. It makes small experiments like this one possible without a component.`,
  mistakes: [
    `Using a string as a token. Two libraries can pick the same string, and inject gives you no type for it.`,
    `Calling inject() in ngOnInit or in a click handler. The types allow it, at runtime you get error NG0203.`
  ],
  edgeCases: [
    `inject(TOKEN, { optional: true }) includes null in the type, not undefined. Use ?? to supply a fallback and both cases are covered.`
  ],
  subsections: [
    {
      heading: `3.1 Constructor parameters or inject()`,
      level: `intermediate`,
      paragraphs: [
        `Constructor injection depends on a parameter property and on the type of the parameter. The Angular compiler reads that type while compiling and turns it into a token. If the type is an interface or a primitive, there is no token to be made, and the build stops with NG2003.`,
        `Since Angular 14 you can call inject() in a field initializer instead. The type comes from the argument, no decorator is involved, and a subclass does not have to repeat the dependencies of its parent in super(...). Both ways are fine. Mixing them within a class is what makes it hard to read.`
      ],
      analogy: `You can order by pointing at the dish on the menu, or by saying its number. Either works, as long as what you point at is on the menu and not in your imagination.`,
      wrongCode: `import { Injectable } from '@angular/core';

interface Daylight {
  hoursIn(month: number): number;
}

@Injectable({ providedIn: 'root' })
export class SundialService {
  constructor(private readonly daylight: Daylight, private readonly offset: number) {}
}`,
      compilerError: `index.ts(9,32): error NG2003: No suitable injection token for parameter 'daylight' of class 'SundialService'.
  Consider using the @Inject decorator to specify an injection token.`,
      code: `import { inject, Injectable, InjectionToken, Injector } from '@angular/core';

const OFFSET = new InjectionToken<number>('offset in minutes');

@Injectable()
class DaylightTable {
  hoursIn(month: number): number {
    return month >= 4 && month <= 9 ? 14 : 9;
  }
}

@Injectable()
class SundialService {
  private readonly offset = inject(OFFSET, { optional: true }) ?? 0;
  constructor(private readonly daylight: DaylightTable) {}

  describe(month: number): string {
    return \`\${this.daylight.hoursIn(month)} hours, offset \${this.offset}\`;
  }
}

const injector = Injector.create({ providers: [DaylightTable, SundialService] });
console.log(injector.get(SundialService).describe(6));
console.log(injector.get(SundialService).describe(12));`,
      compilerResult: `No errors.`,
      output: `14 hours, offset 0
9 hours, offset 0`,
      note: `Do not import an injected class with import type. The class must survive compilation as a value to serve as a token.`
    },
    {
      heading: `3.2 Providers are where checking stops`,
      level: `advanced`,
      paragraphs: [
        `Look at the declaration of a value provider: provide is any, and useValue is any. The array of providers is therefore not checked against the tokens at all. A token typed as a number can be provided with a string, everything compiles, and inject still claims number.`,
        `You can win the check back with a one-line function. It takes the token and the value with the same type parameter, so they have to agree. Use it for configuration, where values are often edited by hand.`
      ],
      analogy: `The label on the drawer says "batteries, AA". Whoever fills the drawer can still put in AAA, and you will notice only when the torch stays dark. A tray with AA-shaped slots prevents it.`,
      wrongCode: `import { InjectionToken, Injector } from '@angular/core';

const MAX_GUESTS = new InjectionToken<number>('max guests');
const injector = Injector.create({
  providers: [{ provide: MAX_GUESTS, useValue: '20' }],
});

const max: number = injector.get(MAX_GUESTS);
console.log(max + 5);`,
      compilerError: `No compiler error. At runtime:
205`,
      code: `import { InjectionToken, Injector, ValueProvider } from '@angular/core';

interface HostelRules {
  maxGuests: number;
  quietFrom: string;
}

const RULES = new InjectionToken<HostelRules>('hostel rules');

function provideValue<T>(token: InjectionToken<T>, useValue: T): ValueProvider {
  return { provide: token, useValue };
}

const injector = Injector.create({
  providers: [provideValue(RULES, { maxGuests: 20, quietFrom: '22:00' })],
});

const rules = injector.get(RULES);
console.log(rules.maxGuests + 5, rules.quietFrom);`,
      compilerResult: `No errors. Changing 20 to '20' in this version is an error at the call of provideValue.`,
      output: `25 22:00`,
      note: `The same gap exists for useClass and useFactory. An explicit return type on the factory function closes it for that case.`
    }
  ]
};
