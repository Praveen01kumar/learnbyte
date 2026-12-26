import { Injectable } from '@angular/core';
import { Observable, catchError, from, shareReplay, throwError } from 'rxjs';
import { ILessonOutline } from '../ts-lesson/ts-lesson-outline.interface';
import { TypeScriptExercise, TypeScriptLessonSection, TypeScriptMiniProject, TypeScriptReviewQuestion } from '../ts-lesson/ts-lesson.interface';

/**
 * Loads lesson content on demand. Every part of a lesson (shell, each topic, mini-project, exercises,
 * interview questions) is its own file and therefore its own lazy chunk under ts-lessons/<slug>/.
 * Results are cached per key with shareReplay(1); a failed load is evicted so "Retry" fetches again.
 */
@Injectable({ providedIn: 'root' })
export class TypeScriptLessonLoaderService {
  private readonly outlines = new Map<string, Observable<ILessonOutline>>();
  private readonly topics = new Map<string, Observable<TypeScriptLessonSection>>();
  private readonly miniProjects = new Map<string, Observable<TypeScriptMiniProject>>();
  private readonly exercises = new Map<string, Observable<TypeScriptExercise[]>>();
  private readonly interviews = new Map<string, Observable<TypeScriptReviewQuestion[]>>();

  getOutline(lessonId: string): Observable<ILessonOutline> {
    return this.cached(this.outlines, lessonId, () =>
      import(`../ts-lessons/${lessonId}/shell.data`).then((m: { lessonPart: ILessonOutline }) => m.lessonPart));
  }

  /** topicNumber is 1-based, matching the "1. Heading" numbering of the lesson. */
  getTopic(lessonId: string, topicNumber: number): Observable<TypeScriptLessonSection> {
    return this.cached(this.topics, `${lessonId}#${topicNumber}`, () =>
      import(`../ts-lessons/${lessonId}/topic-${topicNumber}.data`).then((m: { lessonPart: TypeScriptLessonSection }) => m.lessonPart));
  }

  getMiniProject(lessonId: string): Observable<TypeScriptMiniProject> {
    return this.cached(this.miniProjects, lessonId, () =>
      import(`../ts-lessons/${lessonId}/mini-project.data`).then((m: { lessonPart: TypeScriptMiniProject }) => m.lessonPart));
  }

  getExercises(lessonId: string): Observable<TypeScriptExercise[]> {
    return this.cached(this.exercises, lessonId, () =>
      import(`../ts-lessons/${lessonId}/exercises.data`).then((m: { lessonPart: TypeScriptExercise[] }) => m.lessonPart));
  }

  getInterviewQuestions(lessonId: string): Observable<TypeScriptReviewQuestion[]> {
    return this.cached(this.interviews, lessonId, () =>
      import(`../ts-lessons/${lessonId}/interview.data`).then((m: { lessonPart: TypeScriptReviewQuestion[] }) => m.lessonPart));
  }

  private cached<T>(store: Map<string, Observable<T>>, key: string, load: () => Promise<T>): Observable<T> {
    const existing = store.get(key);
    if (existing) {
      return existing;
    }
    const request = from(load()).pipe(
      catchError(error => {
        store.delete(key);
        return throwError(() => error);
      }),
      shareReplay(1)
    );
    store.set(key, request);
    return request;
  }
}
