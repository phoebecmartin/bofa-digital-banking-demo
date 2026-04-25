import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from './core/services/auth.service';
import { AnalyticsService } from './core/services/analytics.service';

@Component({
  selector: 'bofa-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit {
  title = 'Bank of America Digital Banking';
  isAuthenticated = false;
  userName = '';

  navLinks = [
    { path: '/dashboard', label: 'Dashboard', icon: 'dashboard' },
    { path: '/transactions', label: 'Transactions', icon: 'receipt_long' },
    { path: '/accounts', label: 'Accounts', icon: 'account_balance' },
    { path: '/transfers', label: 'Transfers', icon: 'swap_horiz' },
  ];

  constructor(
    private authService: AuthService,
    private analyticsService: AnalyticsService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.authService.currentUser$.subscribe(user => {
      this.isAuthenticated = !!user;
      this.userName = user?.name ?? '';
    });
    this.analyticsService.trackPageView('app-root');
  }

  logout(): void {
    this.analyticsService.trackEvent('user_logout', { timestamp: new Date().toISOString() });
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
