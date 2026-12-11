import { DOCUMENT } from '@angular/common';
import { Inject, Injectable, OnDestroy } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { ActivatedRouteSnapshot, NavigationEnd, Router } from '@angular/router';
import { BehaviorSubject, Subscription, filter } from 'rxjs';
import {
  AngularContent, ExpressJsContent, JavaScriptContent, NestJsContent,
  NodeJsContent, SequelizeContent, TypescriptContent
} from '../const/const';
import {
  COURSE_DISPLAY_NAMES, DEFAULT_SOCIAL_IMAGE, MAX_META_DESCRIPTION, MAX_META_TITLE,
  SITE_NAME, SITE_TAGLINE, SITE_URL
} from '../const/site.const';
import { Content } from '../interfaces/interfaces';
import { PageIndexEntry } from '../interfaces/page-index.interface';
import { PageSeoOverride } from '../interfaces/page-seo.interface';
import { RouteMetadata } from '../interfaces/route-metadata.interface';

const JSON_LD_ID = 'learnbyte-json-ld';

@Injectable({ providedIn: 'root' })
export class SeoService implements OnDestroy {
  private readonly navigationSubscription: Subscription;
  private pageIndex: Map<string, PageIndexEntry> | null = null;
  private override: PageSeoOverride | null = null;
  /** Visible H1 text for the current course page (empty outside course pages). */
  readonly pageHeading$ = new BehaviorSubject<string>('');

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

  /** Lessons with hand-written SEO copy call this from ngOnInit. */
  setPageOverride(override: PageSeoOverride): void {
    this.override = override;
    this.updateMetadata();
  }

  clearPageOverride(): void {
    this.override = null;
  }

  private updateMetadata(): void {
    const path = this.currentPath();
    const segments = path.split('/').filter(Boolean);
    const routeMetadata = this.getRouteMetadata(this.router.routerState.snapshot.root);
    const entry = this.getPageIndex().get(path) ?? null;
    const override = this.override && this.override.path === path ? this.override : null;

    const pageName = this.getPageName(segments);
    const generated = this.buildGeneratedCopy(entry, segments.length === 1);
    const pageTitle = this.clamp(
      override?.title ?? routeMetadata.title ?? generated?.title ?? `${pageName} | ${SITE_NAME}`,
      MAX_META_TITLE
    );
    const description = this.clamp(
      override?.description ?? routeMetadata.description ??
        generated?.description ?? `Learn ${pageName} with practical programming tutorials and examples on ${SITE_NAME}.`,
      MAX_META_DESCRIPTION
    );
    const keywords = override?.keywords?.length
      ? [...override.keywords, 'Learnbyte'].join(', ')
      : routeMetadata.keywords ?? generated?.keywords ?? this.getKeywords(pageName);
    const canonicalUrl = SITE_URL + (path === '/' ? '/' : path);
    const pageType = routeMetadata.type ?? (segments[0] === 'posts' || (entry?.lessonTitle) ? 'article' : 'website');
    const imageUrl = SITE_URL + (entry ? `/assets/cource/${entry.course}.webp` : DEFAULT_SOCIAL_IMAGE);

    this.pageHeading$.next(entry && segments.length > 1
      ? (entry.lessonTitle ? `${entry.lessonTitle} in ${entry.courseName}` : `${entry.moduleTitle ?? entry.courseName}: ${entry.courseName} overview`)
      : '');
    this.title.setTitle(pageTitle);
    this.meta.updateTag({ name: 'description', content: description });
    this.meta.updateTag({ name: 'keywords', content: keywords });
    this.meta.updateTag({ name: 'robots', content: routeMetadata.robots ?? 'index, follow, max-image-preview:large, max-snippet:-1' });
    this.meta.updateTag({ property: 'og:site_name', content: SITE_NAME });
    this.meta.updateTag({ property: 'og:locale', content: 'en_US' });
    this.meta.updateTag({ property: 'og:title', content: pageTitle });
    this.meta.updateTag({ property: 'og:description', content: description });
    this.meta.updateTag({ property: 'og:type', content: pageType });
    this.meta.updateTag({ property: 'og:url', content: canonicalUrl });
    this.meta.updateTag({ property: 'og:image', content: imageUrl });
    this.meta.updateTag({ property: 'og:image:alt', content: `${entry?.courseName ?? SITE_NAME} course illustration` });
    this.meta.updateTag({ name: 'twitter:card', content: 'summary_large_image' });
    this.meta.updateTag({ name: 'twitter:title', content: pageTitle });
    this.meta.updateTag({ name: 'twitter:description', content: description });
    this.meta.updateTag({ name: 'twitter:image', content: imageUrl });
    this.updateCanonicalUrl(canonicalUrl);

    const noIndex = (routeMetadata.robots ?? '').includes('noindex');
    this.updateJsonLd(noIndex ? [] : this.buildJsonLd(path, segments, entry, pageTitle, description, canonicalUrl, imageUrl, override));
  }

  private currentPath(): string {
    const path = this.router.url.split(/[?#]/)[0].replace(/\/+$/, '');
    return path === '' ? '/' : path;
  }

  private buildGeneratedCopy(entry: PageIndexEntry | null, isCourseRoot: boolean):
    { title: string; description: string; keywords: string } | null {
    if (!entry) {
      return null;
    }
    if (isCourseRoot) {
      return {
        title: `${entry.courseName} Tutorial: Free Course | ${SITE_NAME}`,
        description: `Free ${entry.courseName} course from basics to advanced. Step-by-step lessons, runnable code examples, common mistakes and interview questions.`,
        keywords: `${entry.courseName} tutorial, learn ${entry.courseName}, ${entry.courseName} course, ${entry.courseName} for beginners`
      };
    }
    const subject = entry.lessonTitle ?? entry.moduleTitle ?? entry.courseName;
    const base = entry.lessonTitle ? `${subject} in ${entry.courseName}` : `${subject} in ${entry.courseName}: Module Overview`;
    const suffix = ` | ${SITE_NAME}`;
    const title = base.length + suffix.length <= MAX_META_TITLE ? base + suffix : `${subject}${suffix}`;
    const variants = [
      `Learn ${subject} in ${entry.courseName} with plain-language explanations, runnable examples, common mistakes and practice questions.${entry.lessonTitle && entry.moduleTitle ? ` Part of ${entry.moduleTitle}.` : ''}`,
      `Learn ${subject} in ${entry.courseName} with plain-language explanations, runnable examples, common mistakes and practice questions.`,
      `${subject} in ${entry.courseName}: clear explanations, runnable examples, common mistakes and practice questions.`
    ];
    const description = variants.find(text => text.length <= MAX_META_DESCRIPTION) ?? variants[variants.length - 1];
    return {
      title,
      description,
      keywords: [`${subject}`, `${entry.courseName} ${subject}`, `${entry.courseName} tutorial`, entry.moduleTitle ?? '', 'Learnbyte']
        .filter(Boolean).join(', ')
    };
  }

  private buildJsonLd(
    path: string, segments: string[], entry: PageIndexEntry | null, pageTitle: string, description: string,
    url: string, imageUrl: string, override: PageSeoOverride | null
  ): Record<string, unknown>[] {
    const publisher = { '@type': 'Organization', name: SITE_NAME, url: SITE_URL };
    const graph: Record<string, unknown>[] = [];

    if (path === '/') {
      graph.push({
        '@context': 'https://schema.org', '@type': 'WebSite', name: SITE_NAME, url: SITE_URL,
        description: SITE_TAGLINE, inLanguage: 'en', publisher
      });
      graph.push({
        '@context': 'https://schema.org', '@type': 'EducationalOrganization', name: SITE_NAME, url: SITE_URL,
        logo: `${SITE_URL}/favicon.ico`
      });
      return graph;
    }

    if (entry && segments.length === 1) {
      graph.push({
        '@context': 'https://schema.org', '@type': 'Course', name: `${entry.courseName} Tutorial`,
        description, url, provider: publisher, inLanguage: 'en', isAccessibleForFree: true, image: imageUrl,
        educationalLevel: 'Beginner to Advanced'
      });
    }

    if (entry?.lessonTitle) {
      graph.push({
        '@context': 'https://schema.org', '@type': 'TechArticle',
        headline: override?.headline ?? pageTitle.replace(` | ${SITE_NAME}`, ''), description, url, image: imageUrl,
        inLanguage: 'en', proficiencyLevel: override?.level ? this.capitalize(override.level) : 'Beginner',
        about: `${entry.courseName} ${entry.lessonTitle}`, isAccessibleForFree: true,
        author: publisher, publisher, mainEntityOfPage: url,
        ...(override?.readTimeMinutes ? { timeRequired: `PT${override.readTimeMinutes}M` } : {}),
        ...(override?.keywords?.length ? { keywords: override.keywords.join(', ') } : {})
      });
    }

    if (entry) {
      const crumbs: { name: string; item: string }[] = [
        { name: 'Home', item: `${SITE_URL}/` },
        { name: entry.courseName, item: `${SITE_URL}/${entry.course}` }
      ];
      if (segments.length >= 3 && entry.moduleTitle) {
        crumbs.push({ name: entry.moduleTitle, item: `${SITE_URL}/${segments.slice(0, 3).join('/')}` });
      }
      if (entry.lessonTitle) {
        crumbs.push({ name: entry.lessonTitle, item: url });
      }
      graph.push({
        '@context': 'https://schema.org', '@type': 'BreadcrumbList',
        itemListElement: crumbs.map((crumb, index) => ({
          '@type': 'ListItem', position: index + 1, name: crumb.name, item: crumb.item
        }))
      });
    }

    if (override?.faq?.length) {
      graph.push({
        '@context': 'https://schema.org', '@type': 'FAQPage',
        mainEntity: override.faq.map(item => ({
          '@type': 'Question', name: item.question,
          acceptedAnswer: { '@type': 'Answer', text: item.answer }
        }))
      });
    }
    return graph;
  }

  private updateJsonLd(items: Record<string, unknown>[]): void {
    const existing = this.document.getElementById(JSON_LD_ID);
    if (!items.length) {
      existing?.remove();
      return;
    }
    const script = existing ?? this.document.createElement('script');
    script.id = JSON_LD_ID;
    script.setAttribute('type', 'application/ld+json');
    script.textContent = JSON.stringify(items.length === 1 ? items[0] : items);
    if (!existing) {
      this.document.head.appendChild(script);
    }
  }

  private getPageIndex(): Map<string, PageIndexEntry> {
    if (this.pageIndex) {
      return this.pageIndex;
    }
    const index = new Map<string, PageIndexEntry>();
    const contents: Content[] = [
      JavaScriptContent, TypescriptContent, AngularContent, NodeJsContent,
      ExpressJsContent, SequelizeContent, NestJsContent
    ];
    for (const content of contents) {
      const course = content.route;
      const courseName = COURSE_DISPLAY_NAMES[course] ?? this.capitalize(course);
      index.set(`/${course}`, { course, courseName, moduleTitle: null, lessonTitle: null });
      for (const group of content.list) {
        const modulePath = `/${course}/v1/${group.href}`;
        index.set(modulePath, { course, courseName, moduleTitle: group.list_title, lessonTitle: null });
        for (const sub of group.sub_list) {
          index.set(`${modulePath}/${sub.href}`, {
            course, courseName, moduleTitle: group.list_title, lessonTitle: sub.sub_title.trim()
          });
        }
      }
    }
    this.pageIndex = index;
    return index;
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
    return [...new Set([...pageKeywords, 'programming', 'tutorial', 'course', SITE_NAME])].join(', ');
  }

  private clamp(value: string, max: number): string {
    if (value.length <= max) {
      return value;
    }
    const cut = value.slice(0, max - 1);
    const lastSpace = cut.lastIndexOf(' ');
    return `${cut.slice(0, lastSpace > max * 0.6 ? lastSpace : max - 1).replace(/[\s,.;:|-]+$/, '')}…`;
  }

  private capitalize(value: string): string {
    return value.charAt(0).toUpperCase() + value.slice(1);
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
