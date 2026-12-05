import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { RsideBar } from 'src/app/shared/interfaces/interfaces';
import { SharedService } from 'src/app/shared/service/shared-service';
import { JavaScriptFundamentalsLessonId } from './fundamentals-lesson-id.type';
import { javascriptFundamentalsLessons } from './fundamentals-lessons.data';

@Component({
  selector: 'app-js-fundamentals-lesson',
  templateUrl: './fundamentals-lesson.component.html',
  styleUrls: ['./fundamentals-lesson.component.scss']
})
export class JavaScriptFundamentalsLessonComponent implements OnInit, OnDestroy {
  @Input({ required: true }) lessonId!: JavaScriptFundamentalsLessonId;

  constructor(private readonly sharedService: SharedService) { }

  get lesson() {
    return javascriptFundamentalsLessons[this.lessonId];
  }

  ngOnInit(): void {
    const sidebarItems: RsideBar[] = this.lesson.sections.map(section => ({
      name: section.heading,
      id: this.getSectionId(section.heading)
    }));
    this.sharedService.rSidebar_Id_Data$.next(sidebarItems);
  }

  ngOnDestroy(): void {
    this.sharedService.rSidebar_Id_Data$.next([]);
  }

  getSectionId(heading: string): string {
    const slug = heading.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    return `js-${this.lessonId}-${slug}`;
  }
}
