import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Signals and generic components`,
  level: `advanced`,
  paragraphs: [
    `Signals arrived in Angular 16 as a developer preview: fine to use, but with no promise that the API would stay the same. A signal is a function that returns the current value. signal(3) gives you WritableSignal<number>, and computed gives you Signal<number>, which has no set. The difference between "may read" and "may write" is a type, not a convention.`,
    `The type argument follows the usual inference rules. signal(null) is a WritableSignal<null> that never accepts anything else, and signal([]) has the same kind of problem. Write the argument in those cases.`,
    `Because reading is a function call, narrowing needs care. After if (jar()) a second jar() is typed as possibly null again. Store the value in a const and work with that.`
  ],
  analogy: `A kitchen scale has a display that everybody can read, and a tare button that only the cook should press. Handing out a photo of the display is safer than handing out the scale.`,
  wrongCode: `import { computed, signal } from '@angular/core';

const openJar = signal(null);
openJar.set('plum');

const grams = signal(250);
const kilos = computed(() => grams() / 1000);
kilos.set(2);`,
  compilerError: `index.ts(4,13): error TS2345: Argument of type '"plum"' is not assignable to parameter of type 'null'.
index.ts(8,7): error TS2339: Property 'set' does not exist on type 'Signal<number>'.`,
  code: `import { computed, signal } from '@angular/core';

class Pantry {
  private readonly jars = signal<readonly { fruit: string; grams: number }[]>([]);

  readonly all = this.jars.asReadonly();
  readonly totalGrams = computed(() => this.jars().reduce((sum, jar) => sum + jar.grams, 0));
  readonly heaviest = computed(() => [...this.jars()].sort((a, b) => b.grams - a.grams)[0]?.fruit ?? 'none');

  add(fruit: string, grams: number): void {
    this.jars.update((jars) => [...jars, { fruit, grams }]);
  }
}

const pantry = new Pantry();
console.log(pantry.heaviest(), pantry.totalGrams());
pantry.add('plum', 370);
pantry.add('quince', 450);
console.log(pantry.heaviest(), pantry.totalGrams(), pantry.all().length);`,
  compilerResult: `No errors.`,
  output: `none 0
quince 820 2`,
  note: `readonly in the array type stops pantry.all().push(...), which would change the data without telling anybody that it changed.`,
  mistakes: [
    `Forgetting the parentheses. In a .ts file, if (isOpen) at least gives you TS2774, because a function is always truthy. In a template of Angular 16, {{ total }} compiles and prints the function instead of the number.`,
    `Making a signal public and writable, so that every component can set it. Expose asReadonly() and methods.`
  ],
  edgeCases: [
    `Signal inputs and the model and output functions belong to later Angular versions and do not exist in 16. In 16, use @Input with a setter that writes into a signal.`
  ],
  subsections: [
    {
      heading: `6.1 Between observables and signals`,
      level: `advanced`,
      paragraphs: [
        `The package @angular/core/rxjs-interop connects the two worlds. toSignal(stream) subscribes and returns a Signal<T | undefined>, because a stream may not have a value yet. With { initialValue: 0 } the undefined disappears. With { requireSync: true } you promise that there is a value immediately, as with a BehaviorSubject, and Angular throws if you were wrong.`,
        `takeUntilDestroyed ends a subscription together with the component. It asks for the DestroyRef through inject(), and so it must be called in an injection context: in the constructor or a field, or anywhere if you pass a DestroyRef yourself.`
      ],
      analogy: `A radio announcer speaks when there is news. A notice board always shows something. To turn announcements into a board, you have to decide what hangs there before the first one.`,
      wrongCode: `import { toSignal } from '@angular/core/rxjs-interop';
import { Subject } from 'rxjs';

const queue$ = new Subject<number>();
const waiting = toSignal(queue$);
const minutes: number = waiting() * 4;`,
      compilerError: `index.ts(6,25): error TS2532: Object is possibly 'undefined'.`,
      code: `import { Component, computed } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { bootstrapApplication } from '@angular/platform-browser';
import { Subject } from 'rxjs';

const queue$ = new Subject<number>();

@Component({ selector: 'app-queue', standalone: true, template: '{{ minutes() }} minutes' })
class QueueComponent {
  private readonly waiting = toSignal(queue$, { initialValue: 0 });
  protected readonly minutes = computed(() => this.waiting() * 4);

  constructor() {
    queue$.pipe(takeUntilDestroyed()).subscribe((people) => console.log('queue is now', people));
  }
}

document.body.innerHTML = '<app-queue></app-queue>';
bootstrapApplication(QueueComponent).then((app) => {
  const host = document.querySelector('app-queue');
  console.log(host?.textContent);
  queue$.next(3);
  app.tick();
  console.log(host?.textContent);
  app.destroy();
  queue$.next(8);
  console.log('still subscribed:', queue$.observed);
});`,
      compilerResult: `No errors.`,
      output: `Angular is running in development mode.
0 minutes
queue is now 3
12 minutes
still subscribed: false`,
      note: `app.tick() is only needed here because the value comes from outside of Angular. Inside an application, zone.js triggers change detection for you.`
    },
    {
      heading: `6.2 Components with a type parameter`,
      level: `advanced`,
      paragraphs: [
        `A component class can be generic. Nobody writes the type argument in a template; the compiler infers it from the inputs, exactly as in a function call. A list that takes items: T[] and emits T then gives each parent back its own type, with no any and no cast.`,
        `Every input that mentions T takes part. Pass a function for the label as an input too, and its parameter has to accept the same T. Angular's own NgFor works this way, which is how the row variable in *ngFor gets its type.`,
        `There are limits. A constraint such as T extends { id: string } works, a type parameter cannot be written explicitly in the template, and with strictTemplates off T becomes any.`
      ],
      analogy: `A gift-wrapping service does not care what you bring in. You brought a teapot, so a teapot is what you carry out, not "an item".`,
      wrongCode: `import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({ selector: 'app-choice', standalone: true, template: '' })
export class ChoiceComponent<T> {
  @Input({ required: true }) items!: readonly T[];
  @Output() chosen = new EventEmitter<T>();
}

@Component({
  selector: 'app-hire',
  standalone: true,
  imports: [ChoiceComponent],
  template: \`<app-choice [items]="canoes" (chosen)="hire($event)"></app-choice>\`,
})
export class HireComponent {
  canoes = [{ hull: 'cedar', places: 2 }];
  hire(canoe: { hull: string; paddles: number }): void {}
}`,
      compilerError: `index.ts(13,58): error TS2345: Argument of type '{ hull: string; places: number; }' is not assignable to parameter of type '{ hull: string; paddles: number; }'.
  Property 'paddles' is missing in type '{ hull: string; places: number; }' but required in type '{ hull: string; paddles: number; }'.`,
      code: `import { NgFor } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';

@Component({
  selector: 'app-choice',
  standalone: true,
  imports: [NgFor],
  template: \`<button *ngFor="let item of items" (click)="chosen.emit(item)">{{ label(item) }}</button>\`,
})
class ChoiceComponent<T> {
  @Input({ required: true }) items!: readonly T[];
  @Input({ required: true }) label!: (item: T) => string;
  @Output() chosen = new EventEmitter<T>();
}

interface Canoe {
  hull: string;
  places: number;
}

@Component({
  selector: 'app-hire',
  standalone: true,
  imports: [ChoiceComponent],
  template: \`<app-choice [items]="canoes" [label]="nameOf" (chosen)="hire($event)"></app-choice>\`,
})
class HireComponent {
  canoes: Canoe[] = [{ hull: 'cedar', places: 2 }, { hull: 'birch', places: 3 }];
  nameOf = (canoe: Canoe): string => \`\${canoe.hull} for \${canoe.places}\`;
  hire(canoe: Canoe): void {
    console.log('hired', canoe.hull, canoe.places + 1, 'life vests');
  }
}

document.body.innerHTML = '<app-hire></app-hire>';
bootstrapApplication(HireComponent).then(() => {
  const buttons = document.querySelectorAll('button');
  buttons.forEach((button) => console.log(button.textContent));
  buttons[1]?.click();
});`,
      compilerResult: `No errors.`,
      output: `Angular is running in development mode.
cedar for 2
birch for 3
hired birch 4 life vests`,
      note: `The function nameOf is a field, not a method, so it can be passed around without losing this.`
    }
  ]
};
