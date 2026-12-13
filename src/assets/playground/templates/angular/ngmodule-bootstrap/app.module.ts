import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';
import { AppComponent } from './app.component';
import { BadgeComponent } from './badge.component';
import { InitialsPipe } from './initials.pipe';
import { HighlightDirective } from './highlight.directive';
import { StaffService } from './staff.service';

@NgModule({
  // Everything non-standalone must be declared in exactly one module.
  declarations: [AppComponent, BadgeComponent, InitialsPipe, HighlightDirective],
  imports: [BrowserModule, FormsModule],
  providers: [StaffService],
  bootstrap: [AppComponent]
})
export class AppModule {}
