import { DOCUMENT } from '@angular/common';
import { Inject, Injectable, OnDestroy } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { ActivatedRouteSnapshot, NavigationEnd, Router } from '@angular/router';
import { Subscription, filter } from 'rxjs';
import { RouteMetadata } from '../interfaces/route-metadata.interface';

@Injectable({ providedIn: 'root' })
export class SeoService implements OnDestroy {
  private readonly navigationSubscription: Subscription;

  constructor(
    private readonly router: Router,
    private readonly title: Title,
    private readonly meta: Meta,
    @Inject(DOCUMENT) private readonly document: Document
  ) {
    this.navigationSubscription = this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe(() => this.updateMetadata());
    this.updateMetadata();
  }

  ngOnDestroy(): void {
    this.navigationSubscription.unsubscribe();
  }

  private updateMetadata(): void {
    const segments = this.router.url.split(/[?#]/)[0].split('/').filter(Boolean);
    const routeMetadata = this.getRouteMetadata(this.router.routerState.snapshot.root);
    const pageName = this.getPageName(segments);
    const pageTitle = routeMetadata.title ?? `${pageName} | Learnbyte`;
    const description = routeMetadata.description ?? `Learn ${pageName} with practical programming tutorials and examples on Learnbyte.`;
    const keywords = routeMetadata.keywords ?? this.getKeywords(pageName);
    const canonicalUrl = this.document.location.href.split(/[?#]/)[0];
    const pageType = routeMetadata.type ?? (segments[0] === 'posts' ? 'article' : 'website');

    this.title.setTitle(pageTitle);
    this.meta.updateTag({ name: 'description', content: description });
    this.meta.updateTag({ name: 'keywords', content: keywords });
    this.meta.updateTag({ name: 'robots', content: routeMetadata.robots ?? 'index, follow' });
    this.meta.updateTag({ property: 'og:title', content: pageTitle });
    this.meta.updateTag({ property: 'og:description', content: description });
    this.meta.updateTag({ property: 'og:type', content: pageType });
    this.meta.updateTag({ property: 'og:url', content: canonicalUrl });
    this.meta.updateTag({ name: 'twitter:card', content: 'summary' });
    this.meta.updateTag({ name: 'twitter:title', content: pageTitle });
    this.meta.updateTag({ name: 'twitter:description', content: description });
    this.updateCanonicalUrl(canonicalUrl);
  }

  private getRouteMetadata(route: ActivatedRouteSnapshot): RouteMetadata {
    let currentRoute = route;
    let metadata: RouteMetadata = {};

    while (currentRoute) {
      metadata = { ...metadata, ...currentRoute.data };
      const childRoute = currentRoute.firstChild;
      if (!childRoute) {
        break;
      }
      currentRoute = childRoute;
    }

    const routeId = currentRoute.paramMap.get('id') ?? 'Article';
    return {
      ...metadata,
      title: metadata.title?.replace('{id}', routeId),
      description: metadata.description?.replace('{id}', routeId)
    };
  }

  private getPageName(segments: string[]): string {
    const pageSegments = segments.filter(segment => segment !== 'v1');
    if (!pageSegments.length) {
      return 'Learn to Code';
    }

    return pageSegments
      .map(segment => segment.replace(/-/g, ' '))
      .map(segment => segment.replace(/\b\w/g, character => character.toUpperCase()))
      .join(' ');
  }

  private getKeywords(pageName: string): string {
    const pageKeywords = pageName.split(' ').filter(keyword => keyword.length > 2);
    return [...new Set([...pageKeywords, 'programming', 'tutorial', 'course', 'Learnbyte'])].join(', ');
  }

  private updateCanonicalUrl(url: string): void {
    let canonicalLink = this.document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = this.document.createElement('link');
      canonicalLink.rel = 'canonical';
      this.document.head.appendChild(canonicalLink);
    }
    canonicalLink.href = url;
  }
}
