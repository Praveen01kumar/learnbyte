import { ChangeDetectionStrategy, ChangeDetectorRef, Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PrismcodeComponent } from 'src/app/shared/components/prismcode/prismcode.component';
import { InViewDirective } from 'src/app/shared/directives/in-view.directive';
import { ILazyTopicState } from '../lazy-topic.interface';
import { ILessonTopicOutline } from '../ts-lesson-outline.interface';
import { TypeScriptLessonBlock, TypeScriptLessonSection } from '../ts-lesson.interface';
import { TypeScriptLessonLoaderService } from '../../ts-lessons/ts-lesson-loader.service';

/**
 * One topic (H2) of a lesson. The heading and its anchor id are always in the DOM; the body is a
 * fixed-height skeleton until the topic is near the viewport, requested from the table of contents,
 * or opened through a deep link.
 */
@Component({
  selector: 'app-lazy-topic',
  standalone: true,
  imports: [CommonModule, PrismcodeComponent, InViewDirective],
  templateUrl: './lazy-topic.component.html',
  styleUrls: ['./lazy-topic.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class LazyTopicComponent implements OnInit {
  @Input({ required: true }) lessonId!: string;
  /** 1-based, matches "1. Heading". */
  @Input({ required: true }) topicNumber!: number;
  @Input({ required: true }) outline!: ILessonTopicOutline;
  /** The first topic renders with the shell instead of waiting for the viewport. */
  @Input() eager = false;
  @Input() set requested(value: boolean) {
    if (value) {
      this.load();
    }
  }

  /** Fires once the body is rendered; the parent uses it to finish a pending scroll. */
  @Output() readonly loaded = new EventEmitter<number>();
  /** Fires when the reader reaches the middle of the loaded topic so the parent can prefetch the next one. */
  @Output() readonly halfVisible = new EventEmitter<number>();

  state: ILazyTopicState = { loaded: false, loading: false, error: false };
  section: TypeScriptLessonSection | null = null;

  constructor(private readonly loader: TypeScriptLessonLoaderService, private readonly cdr: ChangeDetectorRef) { }

  get topicId(): string {
    return `topic-${this.topicNumber}`;
  }

  get skeletonClass(): string {
    const words = this.outline.estimatedWords;
    return words < 1450 ? 'skeleton-s' : words < 1650 ? 'skeleton-m' : 'skeleton-l';
  }

  ngOnInit(): void {
    if (this.eager) {
      this.load();
    }
  }

  subtopicId(index: number): string {
    return `topic-${this.topicNumber}-${index + 1}`;
  }

  load(): void {
    if (this.state.loaded || this.state.loading) {
      return;
    }
    this.state = { loaded: false, loading: true, error: false };
    this.cdr.markForCheck();
    this.loader.getTopic(this.lessonId, this.topicNumber).subscribe({
      next: section => {
        this.section = section;
        this.state = { loaded: true, loading: false, error: false };
        this.cdr.markForCheck();
        // Emit after the change-detection pass that renders the body, so the parent can scroll to an anchor inside it.
        setTimeout(() => this.loaded.emit(this.topicNumber), 0);
      },
      error: () => {
        this.state = { loaded: false, loading: false, error: true };
        this.cdr.markForCheck();
      }
    });
  }

  retry(): void {
    this.load();
  }

  halfIndex(section: TypeScriptLessonSection): number {
    return Math.floor((section.subsections?.length ?? 0) / 2);
  }

  onHalfVisible(): void {
    this.halfVisible.emit(this.topicNumber);
  }

  trackByIndex(index: number): number {
    return index;
  }

  trackByHeading(_: number, item: TypeScriptLessonBlock): string {
    return item.heading;
  }
}
