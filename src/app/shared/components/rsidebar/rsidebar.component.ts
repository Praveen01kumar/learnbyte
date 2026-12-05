import { CommonModule } from '@angular/common';
import { Component, HostListener, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { RsideBar } from '../../interfaces/interfaces';

@Component({
  selector: 'rsidebar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './rsidebar.component.html',
  styleUrls: ['./rsidebar.component.scss']
})
export class RsidebarComponent implements OnInit, OnChanges {
  @Input() rsidebarData: RsideBar[] = [];
  current_Id: string = '';

  ngOnInit(): void {
    this.updateActiveSection();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['rsidebarData']) {
      this.updateActiveSection();
    }
  }

  @HostListener('window:scroll')
  onWindowScroll(): void {
    this.updateActiveSection();
  }

  scroll(id: string, duration: number = 200): void {
    const element = document.querySelector<HTMLElement>(id);
    this.current_Id = id;
    if (!element) {
      return;
    }

    const startTime = performance.now();
    const startPosition = window.pageYOffset || document.documentElement.scrollTop;
    const targetPosition = element.getBoundingClientRect().top + startPosition - 50;
    const scrollStep = (timestamp: number): void => {
      const elapsed = timestamp - startTime;
      const progress = Math.min(elapsed / duration, 1);
      window.scrollTo(0, startPosition + (targetPosition - startPosition) * progress);
      if (progress < 1) {
        window.requestAnimationFrame(scrollStep);
      }
    };
    window.requestAnimationFrame(scrollStep);
  }

  private updateActiveSection(): void {
    if (!this.rsidebarData.length) {
      this.current_Id = '';
      return;
    }

    const activeItem = this.rsidebarData.reduce((active, item) => {
      const section = document.getElementById(item.id);
      return section && section.getBoundingClientRect().top <= 120 ? item : active;
    }, this.rsidebarData[0]);
    this.current_Id = `#${activeItem.id}`;
  }
}
