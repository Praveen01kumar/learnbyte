import { ChangeDetectionStrategy, ChangeDetectorRef, Component, Input, OnChanges, OnDestroy, OnInit, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatExpansionModule } from '@angular/material/expansion';
import { NavigationEnd, Router, RouterModule } from '@angular/router';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Subscription, filter } from 'rxjs';
import { Content } from '../../interfaces/interfaces';

@Component({
  selector: 'lsidebar',
  standalone: true,
  imports: [
    CommonModule,
    MatExpansionModule,
    RouterModule,
    MatTooltipModule
  ],
  templateUrl: './lsidebar.component.html',
  styleUrls: ['./lsidebar.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class LsidebarComponent implements OnInit, OnChanges, OnDestroy {
  @Input() lsidebarData?: Content;
  currentRoute = '';
  private readonly routeSubscription: Subscription;

  constructor(
    private readonly router: Router,
    private readonly changeDetector: ChangeDetectorRef
  ) {
    this.routeSubscription = this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe(event => this.updateCurrentRoute(event.urlAfterRedirects));
  }

  ngOnInit(): void {
    this.updateCurrentRoute(this.router.url);
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['lsidebarData']) {
      this.changeDetector.markForCheck();
    }
  }

  isActiveGroup(groupHref: string): boolean {
    const groupRoute = `${this.lsidebarData?.route}/v1/${groupHref}`;
    return this.currentRoute === groupRoute || this.currentRoute.startsWith(`${groupRoute}/`);
  }

  isActiveSubItem(groupHref: string, subItemHref: string): boolean {
    const subItemRoute = `${this.lsidebarData?.route}/v1/${groupHref}/${subItemHref}`;
    return this.currentRoute === subItemRoute || this.currentRoute.startsWith(`${subItemRoute}/`);
  }

  gotoRout(url: string): void {
    this.router.navigateByUrl(url.startsWith('/') ? url : `/${url}`);
  }

  ngOnDestroy(): void {
    this.routeSubscription.unsubscribe();
  }

  private updateCurrentRoute(url: string): void {
    this.currentRoute = url.split(/[?#]/)[0].replace(/^\/+|\/+$/g, '');
    this.changeDetector.markForCheck();
  }
}
