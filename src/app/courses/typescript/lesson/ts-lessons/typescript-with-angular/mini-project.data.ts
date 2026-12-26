import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `A lost-property desk`,
  description: [
    `A small desk for lost umbrellas and hats uses every checked door of the lesson. The configuration comes through a token with a helper that checks the value. The service loads items with http.get<unknown>, parses them, and keeps them in a private signal. A generic list shows them and hands the chosen one back with its own type. A typed form with a filter field sits on top.`,
    `The server is a small HttpHandler that answers from memory, so nothing leaves your machine. One of the records in its answer is broken on purpose. Follow it: the parser counts it and drops it, and no component ever has to know.`,
    `Try changing the type of maxShown to a string in the provider, or renaming place in FoundItem. The compiler leads you to every spot that has to change, including the template.`
  ],
  code: `import { NgFor } from '@angular/common';
import { HttpClient, HttpHandler, HttpResponse } from '@angular/common/http';
import {
  ChangeDetectionStrategy, Component, computed, EventEmitter, inject, Injectable,
  InjectionToken, Input, Output, signal, ValueProvider,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { bootstrapApplication } from '@angular/platform-browser';
import { map, of } from 'rxjs';

interface FoundItem {
  id: number;
  what: string;
  place: string;
}

const DESK = new InjectionToken<{ maxShown: number }>('desk settings');
const provideValue = <T>(token: InjectionToken<T>, useValue: T): ValueProvider => ({ provide: token, useValue });

function isFoundItem(value: unknown): value is FoundItem {
  return typeof value === 'object' && value !== null
    && 'id' in value && typeof value.id === 'number'
    && 'what' in value && typeof value.what === 'string'
    && 'place' in value && typeof value.place === 'string';
}

@Injectable({ providedIn: 'root' })
class LostPropertyService {
  private readonly http = inject(HttpClient);
  private readonly items = signal<readonly FoundItem[]>([]);
  readonly all = this.items.asReadonly();

  load(): void {
    this.http.get<unknown>('/found').pipe(
      map((body) => (Array.isArray(body) ? body : [])),
    ).subscribe((records: unknown[]) => {
      const valid = records.filter(isFoundItem);
      console.log(\`\${valid.length} usable, \${records.length - valid.length} dropped\`);
      this.items.set(valid);
    });
  }
  handOver(item: FoundItem): void {
    this.items.update((items) => items.filter(({ id }) => id !== item.id));
  }
}

@Component({
  selector: 'app-pick-list',
  standalone: true,
  imports: [NgFor],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: \`<button *ngFor="let item of items" (click)="picked.emit(item)">{{ label(item) }}</button>\`,
})
class PickListComponent<T> {
  @Input({ required: true }) items!: readonly T[];
  @Input({ required: true }) label!: (item: T) => string;
  @Output() picked = new EventEmitter<T>();
}

@Component({
  selector: 'app-desk',
  standalone: true,
  imports: [PickListComponent, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: \`
    <form [formGroup]="search"><input formControlName="term"></form>
    <app-pick-list [items]="shown()" [label]="describe" (picked)="handOver($event)"></app-pick-list>
  \`,
})
class DeskComponent {
  private readonly service = inject(LostPropertyService);
  private readonly settings = inject(DESK);
  protected readonly search = new FormGroup({ term: new FormControl('', { nonNullable: true }) });
  private readonly term = toSignal(this.search.controls.term.valueChanges, { initialValue: '' });

  protected readonly shown = computed(() =>
    this.service.all().filter(({ what }) => what.includes(this.term())).slice(0, this.settings.maxShown));
  protected readonly describe = (item: FoundItem): string => \`\${item.what} (\${item.place})\`;

  constructor() {
    this.service.load();
  }
  protected handOver(item: FoundItem): void {
    console.log('handed over:', item.what);
    this.service.handOver(item);
  }
}

class MemoryServer implements HttpHandler {
  handle() {
    const body = [
      { id: 1, what: 'striped umbrella', place: 'platform 2' },
      { id: 2, what: 'felt hat', place: 'waiting room' },
      { id: '3', what: 'left glove' },
      { id: 4, what: 'black umbrella', place: 'ticket hall' },
    ];
    return of(new HttpResponse({ body }));
  }
}

document.body.innerHTML = '<app-desk></app-desk>';
bootstrapApplication(DeskComponent, {
  providers: [provideValue(DESK, { maxShown: 2 }), { provide: HttpClient, useFactory: (): HttpClient => new HttpClient(new MemoryServer()) }],
}).then(() => {
  const show = (): void => console.log(Array.from(document.querySelectorAll('button'), (button) => button.textContent));
  show();
  const input = document.querySelector('input');
  if (!input) return;
  input.value = 'umbrella';
  input.dispatchEvent(new Event('input'));
  show();
  document.querySelector('button')?.click();
  show();
});`,
  compilerResult: `No errors.`,
  output: `3 usable, 1 dropped
Angular is running in development mode.
[ 'striped umbrella (platform 2)', 'felt hat (waiting room)' ]
[ 'striped umbrella (platform 2)', 'black umbrella (ticket hall)' ]
handed over: striped umbrella
[ 'black umbrella (ticket hall)' ]`
};
