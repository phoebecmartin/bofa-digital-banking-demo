import { Injectable } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { Subject, filter, takeUntil } from 'rxjs';

import { environment } from '../../../environments/environment';

declare const BofAAnalyticsSDK: {
  init(key: string, options: object): void;
  track(event: string, properties: object): void;
  page(name: string, properties?: object): void;
  identify(userId: string, traits: object): void;
};

@Injectable({ providedIn: 'root' })
export class AnalyticsService {
  private destroy$ = new Subject<void>();
  private initialized = false;

  constructor(private router: Router) {
    this.init();
    this.trackRouteChanges();
  }

  private init(): void {
    if (typeof BofAAnalyticsSDK !== 'undefined') {
      BofAAnalyticsSDK.init(environment.analyticsKey, {
        cookieDomain: '.bankofamerica.com',
        secureCookies: true,
        respectDNT: true,
      });
      this.initialized = true;
    }
  }

  private trackRouteChanges(): void {
    this.router.events
      .pipe(
        filter(event => event instanceof NavigationEnd),
        takeUntil(this.destroy$)
      )
      .subscribe((event: any) => {
        this.trackPageView(event.urlAfterRedirects);
      });
  }

  trackPageView(pageName: string, properties?: Record<string, unknown>): void {
    if (!this.initialized) return;
    BofAAnalyticsSDK.page(pageName, { ...properties, env: environment.production ? 'prod' : 'dev' });
  }

  trackEvent(eventName: string, properties: Record<string, unknown> = {}): void {
    if (!this.initialized) return;
    BofAAnalyticsSDK.track(eventName, {
      ...properties,
      timestamp: new Date().toISOString(),
    });
  }

  identifyUser(userId: string, traits: Record<string, unknown>): void {
    if (!this.initialized) return;
    BofAAnalyticsSDK.identify(userId, traits);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
