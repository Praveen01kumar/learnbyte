import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Turn a hopeful input into a checked one`,
    task: `Build a component app-tide-line with a required input tide of type { time: string; metres: number } and an optional input unit of type 'm' | 'ft' with the default 'm'. Render both units from a parent and print the two lines.`,
    hint: `One metre is 3.281 feet. Put the conversion into a getter. A static attribute unit="ft" is enough in the parent.`,
    solution: `import { Component, Input } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';

interface Tide {
  time: string;
  metres: number;
}

@Component({ selector: 'app-tide-line', standalone: true, template: '{{ tide.time }} {{ height }}' })
class TideLineComponent {
  @Input({ required: true }) tide!: Tide;
  @Input() unit: 'm' | 'ft' = 'm';
  get height(): string {
    const value = this.unit === 'm' ? this.tide.metres : this.tide.metres * 3.281;
    return \`\${value.toFixed(1)} \${this.unit}\`;
  }
}

@Component({
  selector: 'app-tides',
  standalone: true,
  imports: [TideLineComponent],
  template: \`<app-tide-line [tide]="high"></app-tide-line><app-tide-line [tide]="high" unit="ft"></app-tide-line>\`,
})
class TidesComponent {
  high: Tide = { time: '06:40', metres: 4.2 };
}

document.body.innerHTML = '<app-tides></app-tides>';
bootstrapApplication(TidesComponent).then(() => {
  document.querySelectorAll('app-tide-line').forEach((line) => console.log(line.textContent));
});`,
    expectedOutput: `Angular is running in development mode.
06:40 4.2 m
06:40 13.8 ft`
  },
  {
    title: `A typed settings reader`,
    task: `Create a token for a function type (key: 'theme' | 'language') => string. Write a class that injects it and builds a greeting from both values. Create the injector with a checked provider helper.`,
    hint: `InjectionToken<ReadSetting> works for function types like for objects. useValue stores the function itself and does not call it.`,
    solution: `import { inject, InjectionToken, Injector, runInInjectionContext, ValueProvider } from '@angular/core';

type ReadSetting = (key: 'theme' | 'language') => string;
const READ_SETTING = new InjectionToken<ReadSetting>('read setting');

function provideChecked<T>(token: InjectionToken<T>, useValue: T): ValueProvider {
  return { provide: token, useValue };
}

class Welcome {
  private readonly read = inject(READ_SETTING);
  text(): string {
    return \`\${this.read('language') === 'nl' ? 'Welkom' : 'Welcome'}, \${this.read('theme')} mode is on\`;
  }
}

const stored = { theme: 'dark', language: 'nl' };
const injector = Injector.create({ providers: [provideChecked(READ_SETTING, (key) => stored[key])] });
console.log(runInInjectionContext(injector, () => new Welcome()).text());`,
    expectedOutput: `Welkom, dark mode is on`
  },
  {
    title: `A form that follows its model`,
    task: `Given an interface Workshop with title: string, seats: number and online: boolean, write toForm(workshop) that returns a FormGroup with one non-nullable control per property. Change a value, disable a control, and print value and getRawValue.`,
    hint: `Reuse the mapped type { [K in keyof T]: FormControl<T[K]> } for the return type. Create the controls by hand, one line each.`,
    solution: `import { FormControl, FormGroup } from '@angular/forms';

interface Workshop {
  title: string;
  seats: number;
  online: boolean;
}
type ControlsOf<T> = { [K in keyof T]: FormControl<T[K]> };

function toForm({ title, seats, online }: Workshop): FormGroup<ControlsOf<Workshop>> {
  return new FormGroup<ControlsOf<Workshop>>({
    title: new FormControl(title, { nonNullable: true }),
    seats: new FormControl(seats, { nonNullable: true }),
    online: new FormControl(online, { nonNullable: true }),
  });
}

const form = toForm({ title: 'Bookbinding', seats: 8, online: false });
form.controls.seats.setValue(10);
form.controls.online.disable();
console.log(form.value);
console.log(form.getRawValue());`,
    expectedOutput: `{ title: 'Bookbinding', seats: 10 }
{ title: 'Bookbinding', seats: 10, online: false }`
  },
  {
    title: `A store with a narrow public side`,
    task: `Write a function createStore<T extends { id: number }>(initial) that keeps a list in a signal and returns an object with items (read only), byId(id) as a computed signal, and patch(id, changes) that accepts any part of T except the id. Print an item before and after a patch.`,
    hint: `changes has the type Partial<Omit<T, 'id'>>. byId returns Signal<T | undefined>, and reading it after the patch shows the new value.`,
    solution: `import { computed, signal, Signal } from '@angular/core';

function createStore<T extends { id: number }>(initial: readonly T[]) {
  const items = signal(initial);
  return {
    items: items.asReadonly(),
    byId: (id: number): Signal<T | undefined> => computed(() => items().find((item) => item.id === id)),
    patch(id: number, changes: Partial<Omit<T, 'id'>>): void {
      items.update((list) => list.map((item) => (item.id === id ? { ...item, ...changes } : item)));
    },
  };
}

const looms = createStore([{ id: 7, colour: 'ochre', rows: 120 }, { id: 8, colour: 'slate', rows: 40 }]);
const slate = looms.byId(8);
console.log(slate());
looms.patch(8, { rows: 55 });
console.log(slate()?.rows, looms.items().length, looms.byId(1)());`,
    expectedOutput: `{ id: 8, colour: 'slate', rows: 40 }
55 2 undefined`
  }
];
