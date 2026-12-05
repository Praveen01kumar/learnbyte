import { Component } from '@angular/core';
import { SeoService } from './shared/service/seo.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent {
  title = 'learnbyte';

  constructor(private readonly seoService: SeoService) { }
}
