import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { RsideBar } from 'src/app/shared/interfaces/interfaces';
import { SharedService } from 'src/app/shared/service/shared-service';
import { CodeQualityTopicId } from './code-quality-topic.interface';
import { codeQualityTopics } from './code-quality-topics.data';

@Component({
  selector: 'app-code-quality-topic',
  templateUrl: './code-quality-topic.component.html',
  styleUrls: ['./code-quality-topic.component.scss']
})
export class CodeQualityTopicComponent implements OnInit, OnDestroy {
  @Input({ required: true }) topicId!: CodeQualityTopicId;

  constructor(private readonly sharedService: SharedService) { }

  get topic() {
    return codeQualityTopics[this.topicId];
  }

  ngOnInit(): void {
    const sidebarItems: RsideBar[] = this.topic.sections.map(section => ({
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
    return `code-quality-${this.topicId}-${slug}`;
  }
}
