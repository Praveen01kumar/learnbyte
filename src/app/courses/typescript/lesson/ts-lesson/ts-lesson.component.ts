import { ChangeDetectionStrategy, ChangeDetectorRef, Component, Input, OnDestroy, OnInit, QueryList, ViewChildren } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Observable, Subscription, catchError, map, of, shareReplay, startWith, tap } from 'rxjs';
import { RsideBar } from 'src/app/shared/interfaces/interfaces';
import { SeoService } from 'src/app/shared/service/seo.service';
import { SharedService } from 'src/app/shared/service/shared-service';
import { TypeScriptLessonLoaderService } from '../ts-lessons/ts-lesson-loader.service';
import { LazyTopicComponent } from './lazy-topic/lazy-topic.component';
import { ILazyTopicState, LazyBlockKind } from './lazy-topic.interface';
import { ILessonOutline } from './ts-lesson-outline.interface';
import { TypeScriptExercise, TypeScriptMiniProject, TypeScriptReviewQuestion } from './ts-lesson.interface';

@Component({
  selector: 'app-ts-lesson',
  templateUrl: './ts-lesson.component.html',
  styleUrls: ['./ts-lesson.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TypeScriptLessonComponent implements OnInit, OnDestroy {
  /** Optional: when the component is used as a child. Routed lessons pass `lessonId` through route data. */
  @Input() lessonId = '';

  @ViewChildren(LazyTopicComponent) private topicComponents!: QueryList<LazyTopicComponent>;

  /** undefined while loading (async pipe), null when the id is unknown, otherwise the lesson shell. */
  lesson$!: Observable<ILessonOutline | null | undefined>;

  /** Topic numbers (1-based) requested by the table of contents, the sidebar or a deep link. */
  readonly requestedTopics = new Set<number>();
  readonly blockStates: Record<LazyBlockKind, ILazyTopicState> = {
    'mini-project': { loaded: false, loading: false, error: false },
    exercises: { loaded: false, loading: false, error: false },
    interview: { loaded: false, loading: false, error: false }
  };
  miniProject: TypeScriptMiniProject | null = null;
  exercises: TypeScriptExercise[] | null = null;
  interviewQuestions: TypeScriptReviewQuestion[] | null = null;

  private outline: ILessonOutline | null = null;
  private pendingAnchor: string | null = null;
  private readonly subscriptions = new Subscription();

  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly sharedService: SharedService,
    private readonly seoService: SeoService,
    private readonly loader: TypeScriptLessonLoaderService,
    private readonly cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    if (!this.lessonId) {
      this.lessonId = String(this.route.snapshot.data['lessonId'] ?? '');
    }
    this.pendingAnchor = this.route.snapshot.fragment ?? null;
    this.sharedService.ownsPageHeading$.next(true);
    this.lesson$ = this.loader.getOutline(this.lessonId).pipe(
      map(outline => outline as ILessonOutline | null),
      catchError(error => {
        console.error(`Lesson "${this.lessonId}" failed to load`, error);
        return of(null);
      }),
      tap(outline => {
        if (outline) {
          this.onOutlineLoaded(outline);
        }
      }),
      startWith(undefined),
      shareReplay(1)
    );
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
    this.sharedService.ownsPageHeading$.next(false);
    this.sharedService.rSidebar_Id_Data$.next([]);
    this.seoService.clearPageOverride();
  }

  anchor(name: string): string {
    return name;
  }

  topicAnchor(topicNumber: number, subtopicNumber?: number): string {
    return subtopicNumber ? `topic-${topicNumber}-${subtopicNumber}` : `topic-${topicNumber}`;
  }

  /** Table-of-contents and sidebar clicks: load the target, then scroll once its body exists. */
  goTo(event: Event, anchorId: string): void {
    event.preventDefault();
    this.navigateToAnchor(anchorId);
    const path = this.router.url.split(/[?#]/)[0];
    history.replaceState(history.state, '', `${path}#${anchorId}`);
  }

  hrefFor(anchorId: string): string {
    return `${this.router.url.split(/[?#]/)[0]}#${anchorId}`;
  }

  /** Called when the reader reaches the middle of topic n: warm the cache for topic n+1. */
  prefetchNext(topicNumber: number): void {
    if (this.outline && topicNumber < this.outline.topics.length) {
      this.loader.getTopic(this.lessonId, topicNumber + 1).subscribe({ error: () => undefined });
    }
  }

  onTopicLoaded(topicNumber: number): void {
    if (this.pendingAnchor && this.pendingAnchor.startsWith(`topic-${topicNumber}`)) {
      this.scrollToAnchor(this.pendingAnchor);
    }
  }

  loadBlock(kind: LazyBlockKind): void {
    const state = this.blockStates[kind];
    if (state.loaded || state.loading) {
      return;
    }
    this.blockStates[kind] = { loaded: false, loading: true, error: false };
    this.cdr.markForCheck();
    const done = (): void => {
      this.blockStates[kind] = { loaded: true, loading: false, error: false };
      this.cdr.markForCheck();
      this.finishPendingScroll(kind);
    };
    const failed = (): void => {
      this.blockStates[kind] = { loaded: false, loading: false, error: true };
      this.cdr.markForCheck();
    };
    if (kind === 'mini-project') {
      this.subscriptions.add(this.loader.getMiniProject(this.lessonId).subscribe({ next: value => { this.miniProject = value; done(); }, error: failed }));
    } else if (kind === 'exercises') {
      this.subscriptions.add(this.loader.getExercises(this.lessonId).subscribe({ next: value => { this.exercises = value; done(); }, error: failed }));
    } else {
      this.subscriptions.add(this.loader.getInterviewQuestions(this.lessonId).subscribe({ next: value => { this.interviewQuestions = value; done(); }, error: failed }));
    }
  }

  isTopicRequested(topicNumber: number): boolean {
    return this.requestedTopics.has(topicNumber);
  }

  trackByIndex(index: number): number {
    return index;
  }

  private onOutlineLoaded(outline: ILessonOutline): void {
    this.outline = outline;
    const sidebarItems: RsideBar[] = outline.topics.map((topic, index) => ({
      name: topic.heading,
      id: this.topicAnchor(index + 1)
    }));
    sidebarItems.push({ name: 'Mini-project', id: 'mini-project' });
    sidebarItems.push({ name: 'Mistakes and best practices', id: 'mistakes-practices' });
    sidebarItems.push({ name: 'Practice exercises', id: 'exercises' });
    sidebarItems.push({ name: 'Interview questions', id: 'interview' });
    if (outline.faq?.length) {
      sidebarItems.push({ name: 'FAQ', id: 'faq' });
    }
    this.sharedService.rSidebar_Id_Data$.next(sidebarItems);

    const path = this.router.url.split(/[?#]/)[0].replace(/\/+$/, '');
    this.seoService.setPageOverride({
      path,
      title: outline.metaTitle,
      description: outline.metaDescription,
      keywords: outline.keywords,
      headline: outline.title,
      level: outline.level,
      readTimeMinutes: outline.readTime,
      faq: outline.faq?.map(item => ({ question: item.question, answer: item.answer }))
    });

    // Prefetch the next lesson's shell when the browser is idle.
    const nextSlug = outline.next?.lessonId ?? outline.next?.path.split('/').pop();
    if (nextSlug) {
      const prefetch = (): void => { this.loader.getOutline(nextSlug).subscribe({ error: () => undefined }); };
      if (typeof requestIdleCallback === 'function') {
        requestIdleCallback(prefetch);
      } else {
        setTimeout(prefetch, 2000);
      }
    }

    // A deep link (#topic-3 or #topic-3-2) opens that topic as soon as the shell renders.
    if (this.pendingAnchor) {
      const anchorId = this.pendingAnchor;
      queueMicrotask(() => this.navigateToAnchor(anchorId));
    }
  }

  private navigateToAnchor(anchorId: string): void {
    this.pendingAnchor = anchorId;
    const topicMatch = /^topic-(\d+)/.exec(anchorId);
    if (topicMatch) {
      const topicNumber = Number(topicMatch[1]);
      this.requestedTopics.add(topicNumber);
      this.cdr.markForCheck();
      const topic = this.topicComponents?.find(component => component.topicNumber === topicNumber);
      if (topic?.state.loaded) {
        this.scrollToAnchor(anchorId);
      }
      return;
    }
    const kind = this.blockKindFor(anchorId);
    if (kind && !this.blockStates[kind].loaded) {
      this.loadBlock(kind);
      return;
    }
    this.scrollToAnchor(anchorId);
  }

  private blockKindFor(anchorId: string): LazyBlockKind | null {
    return anchorId === 'mini-project' || anchorId === 'exercises' || anchorId === 'interview' ? anchorId : null;
  }

  private finishPendingScroll(kind: LazyBlockKind): void {
    if (this.pendingAnchor === kind) {
      setTimeout(() => this.scrollToAnchor(kind), 0);
    }
  }

  private scrollToAnchor(anchorId: string): void {
    const element = document.getElementById(anchorId);
    if (element) {
      element.scrollIntoView({ behavior: 'auto', block: 'start' });
      this.pendingAnchor = null;
    }
  }
}
