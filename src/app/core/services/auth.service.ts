import {
  ComponentFactoryResolver,  // ⚠️ DEPRECATED: removed in Angular v15+
  Injectable,
  ViewContainerRef
} from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { BehaviorSubject, Observable, of, throwError } from 'rxjs';

// ⚠️ DEPRECATED import path: rxjs/operators — consolidate to single 'rxjs' import in v7.2+
import { catchError, map, switchMap, tap } from 'rxjs/operators';

import { environment } from '../../../environments/environment';

export interface User {
  id: string;
  name: string;
  email: string;
  roles: ('retail' | 'premium' | 'admin')[];
  accountIds: string[];
  sessionToken: string;
  lastLogin: string;
}

export interface SsoTokenResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  user: User;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  private readonly TOKEN_KEY = 'bofa_access_token';
  private readonly REFRESH_KEY = 'bofa_refresh_token';

  constructor(
    private http: HttpClient,
    // ⚠️ DEPRECATED: ComponentFactoryResolver removed in v15+
    // Replace with: container.createComponent(ComponentClass) directly
    private componentFactoryResolver: ComponentFactoryResolver
  ) {
    this.restoreSession();
  }

  /**
   * SSO login — posts credentials to internal LDAP-backed auth endpoint.
   */
  login(username: string, password: string): Observable<User> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this.http
      .post<SsoTokenResponse>(
        `${environment.ssoEndpoint}/token`,
        { username, password, grantType: 'password' },
        { headers }
      )
      .pipe(
        tap(resp => {
          localStorage.setItem(this.TOKEN_KEY, resp.accessToken);
          localStorage.setItem(this.REFRESH_KEY, resp.refreshToken);
          this.currentUserSubject.next(resp.user);
        }),
        map(resp => resp.user),
        catchError(err =>
          throwError(() => new Error(`SSO login failed: ${err.message}`))
        )
      );
  }

  /**
   * Refresh session token using stored refresh token.
   */
  refreshSession(): Observable<string> {
    const refreshToken = localStorage.getItem(this.REFRESH_KEY);
    if (!refreshToken) return throwError(() => new Error('No refresh token'));

    return this.http
      .post<{ accessToken: string }>(`${environment.ssoEndpoint}/refresh`, { refreshToken })
      .pipe(
        tap(resp => localStorage.setItem(this.TOKEN_KEY, resp.accessToken)),
        map(resp => resp.accessToken),
        catchError(() => {
          this.logout();
          return throwError(() => new Error('Session expired. Please log in again.'));
        })
      );
  }

  /**
   * Dynamically loads the MFA dialog component into a host container.
   * ⚠️ DEPRECATED PATTERN: Uses ComponentFactoryResolver which is removed in v15+.
   * Migrate to: container.createComponent(MfaDialogComponent)
   */
  showMfaChallenge(container: ViewContainerRef, onSuccess: () => void): void {
    // ⚠️ This pattern is removed in Angular 15+
    // The factory resolver approach requires the component to be listed in
    // entryComponents (also removed in v13+) or use Ivy's createComponent API
    const factory = this.componentFactoryResolver.resolveComponentFactory(
      // MfaDialogComponent — imported separately to avoid circular deps
      {} as any
    );
    const ref = container.createComponent(factory);
    (ref.instance as any).onVerified = onSuccess;
  }

  logout(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.REFRESH_KEY);
    this.currentUserSubject.next(null);
  }

  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  isAuthenticated(): boolean {
    return !!this.currentUserSubject.value && !!this.getToken();
  }

  private restoreSession(): void {
    const token = localStorage.getItem(this.TOKEN_KEY);
    if (!token) return;

    this.http
      .get<User>(`${environment.apiBaseUrl}/auth/session`, {
        headers: new HttpHeaders({ Authorization: `Bearer ${token}` })
      })
      .pipe(
        catchError(() => {
          this.logout();
          return of(null);
        })
      )
      .subscribe(user => {
        if (user) this.currentUserSubject.next(user);
      });
  }
}
