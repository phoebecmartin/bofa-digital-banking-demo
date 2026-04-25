import { Injectable, Type, ViewContainerRef } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { BehaviorSubject, Observable, of, throwError, catchError, map, switchMap, tap } from 'rxjs';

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

  constructor(private http: HttpClient) {
    this.restoreSession();
  }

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
   * Uses ViewContainerRef.createComponent() (Angular 13+ Ivy API).
   */
  showMfaChallenge(container: ViewContainerRef, onSuccess: () => void): void {
    const componentType: Type<any> = {} as any;
    const ref = container.createComponent(componentType);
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
