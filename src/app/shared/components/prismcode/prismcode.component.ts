import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, ElementRef, Input, OnChanges, SimpleChanges, ViewChild } from '@angular/core';

import 'prismjs';
import 'prismjs/plugins/toolbar/prism-toolbar';
import 'prismjs/plugins/copy-to-clipboard/prism-copy-to-clipboard';
import 'prismjs/components/prism-css';
import 'prismjs/components/prism-json';
import 'prismjs/components/prism-bash';
import 'prismjs/components/prism-javascript';
import 'prismjs/components/prism-markup';
import 'prismjs/components/prism-typescript';
import 'prismjs/components/prism-sass';
import 'prismjs/components/prism-scss';

declare const Prism: any;

@Component({
  selector: 'prismcode',
  templateUrl: './prismcode.component.html',
  styleUrls: ['./prismcode.component.scss'],
  standalone: true,
  imports: [CommonModule],
})
export class PrismcodeComponent implements AfterViewInit, OnChanges {
  @ViewChild('codeEle') codeEle!: ElementRef<HTMLElement>;
  @Input() code?: string;
  @Input() language?: string;

  get highlightedCode(): string {
    return this.code?.replace(/^\r?\n/, '') ?? '';
  }

  ngAfterViewInit() {
    Prism.highlightElement(this.codeEle.nativeElement);
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes?.['code']) {
      if (this.codeEle?.nativeElement) {
        this.codeEle.nativeElement.textContent = this.highlightedCode;
        Prism.highlightElement(this.codeEle.nativeElement);
      }
    }
  }


}
