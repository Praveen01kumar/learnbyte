import { ChangeDetectionStrategy, Component, Input, OnDestroy, OnInit } from '@angular/core';
import { RsideBar } from 'src/app/shared/interfaces/interfaces';
import { SharedService } from 'src/app/shared/service/shared-service';
import { SeoService } from 'src/app/shared/service/seo.service';
import { Router } from '@angular/router';
import { Observable, catchError, from, map, of, shareReplay, startWith, tap } from 'rxjs';
import { JavaScriptLesson, JavaScriptLessonSection, JavaScriptLessonSubsection } from './fundamentals-lesson.interface';
import { loadJavaScriptLesson } from '../js-lessons/js-lessons.registry';

@Component({
  selector: 'app-js-fundamentals-lesson',
  templateUrl: './fundamentals-lesson.component.html',
  styleUrls: ['./fundamentals-lesson.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class JavaScriptFundamentalsLessonComponent implements OnInit, OnDestroy {
  @Input({ required: true }) lessonId!: string;

  constructor(
    private readonly sharedService: SharedService,
    private readonly seoService: SeoService,
    private readonly router: Router
  ) { }

  /** undefined while loading (async pipe), null when the id is unknown, otherwise the lesson. */
  lesson$!: Observable<JavaScriptLesson | null | undefined>;

  ngOnInit(): void {
    this.sharedService.ownsPageHeading$.next(true);
    this.lesson$ = from(loadJavaScriptLesson(this.lessonId)).pipe(
      map(lesson => lesson ?? null),
      catchError(error => {
        console.error(`Lesson "${this.lessonId}" failed to load`, error);
        return of(null);
      }),
      tap(lesson => {
        if (!lesson) {
          console.error(`Lesson "${this.lessonId}" was not found in the lesson registry`);
          return;
        }
        try {
          this.onLessonLoaded(lesson);
        } catch (error) {
          console.error(`Lesson "${this.lessonId}" loaded but sidebar/SEO setup failed`, error);
        }
      }),
      startWith(undefined),
      shareReplay(1)
    );
  }

  private onLessonLoaded(lesson: JavaScriptLesson): void {
    const sidebarItems: RsideBar[] = lesson.sections.map(section => ({
      name: section.heading,
      id: this.getSectionId(section.heading)
    }));
    if (lesson.miniProject) {
      sidebarItems.push({ name: 'Mini-project', id: this.anchor('mini-project') });
    }
    if (lesson.commonMistakes?.length || lesson.bestPractices?.length) {
      sidebarItems.push({ name: 'Mistakes and best practices', id: this.anchor('mistakes-practices') });
    }
    if (lesson.faq?.length) {
      sidebarItems.push({ name: 'FAQ', id: this.anchor('faq') });
    }
    this.sharedService.rSidebar_Id_Data$.next(sidebarItems);
    this.applySeo(lesson);
  }

  ngOnDestroy(): void {
    this.sharedService.ownsPageHeading$.next(false);
    this.sharedService.rSidebar_Id_Data$.next([]);
    this.seoService.clearPageOverride();
  }

  getSectionId(heading: string): string {
    const slug = heading.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    return `js-${this.lessonId}-${slug}`;
  }

  anchor(name: string): string {
    return `js-${this.lessonId}-${name}`;
  }

  /** HTML snippets (markup, <script> tags) get the markup grammar; everything else is JavaScript. */
  codeLanguage(code: string | undefined): string {
    return code && /^\s*<(!doctype|[a-z])/i.test(code) ? 'markup' : 'javascript';
  }

  trackByIndex(index: number): number {
    return index;
  }

  trackByHeading(_: number, item: JavaScriptLessonSection | JavaScriptLessonSubsection): string {
    return item.heading;
  }

  private applySeo(lesson: JavaScriptLesson): void {
    const path = this.router.url.split(/[?#]/)[0].replace(/\/+$/, '');
    this.seoService.setPageOverride({
      path,
      title: lesson.metaTitle,
      description: lesson.metaDescription,
      keywords: lesson.keywords,
      headline: lesson.title,
      level: lesson.level,
      readTimeMinutes: lesson.readTime,
      faq: lesson.faq?.map(item => ({ question: item.question, answer: item.answer }))
    });
  }
}
