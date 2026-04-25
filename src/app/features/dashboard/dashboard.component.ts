import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subject } from 'rxjs';

// ⚠️ DEPRECATED import path — rxjs/operators
import { takeUntil, finalize } from 'rxjs/operators';

import { TransactionService, AccountSummary, Transaction } from '../../core/services/transaction.service';
import { AuthService, User } from '../../core/services/auth.service';
import { AnalyticsService } from '../../core/services/analytics.service';
import { TableColumn } from '../../shared/components/data-table/data-table.component';

@Component({
  selector: 'bofa-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  currentUser: User | null = null;
  accountSummaries: AccountSummary[] = [];
  recentTransactions: Transaction[] = [];
  isLoading = true;
  errorMessage = '';

  transactionColumns: TableColumn[] = [
    { key: 'date',        header: 'Date',        sortable: true,  format: 'date',     width: '120px' },
    { key: 'merchantName',header: 'Merchant',    sortable: true,  format: 'text'                     },
    { key: 'category',   header: 'Category',    sortable: true,  format: 'text',     width: '140px' },
    { key: 'amount',     header: 'Amount',      sortable: true,  format: 'currency', width: '120px' },
    { key: 'status',     header: 'Status',      sortable: false, format: 'badge',    width: '110px' },
  ];

  constructor(
    private transactionService: TransactionService,
    private authService: AuthService,
    private analyticsService: AnalyticsService
  ) {}

  ngOnInit(): void {
    this.analyticsService.trackPageView('dashboard');
    this.authService.currentUser$
      .pipe(takeUntil(this.destroy$))
      .subscribe(user => {
        this.currentUser = user;
        if (user?.accountIds?.length) {
          this.loadAccountData(user.accountIds);
        }
      });
  }

  private loadAccountData(accountIds: string[]): void {
    this.isLoading = true;
    this.transactionService
      .getMultiAccountSummary(accountIds)
      .pipe(
        takeUntil(this.destroy$),
        finalize(() => (this.isLoading = false))
      )
      .subscribe({
        next: summaries => (this.accountSummaries = summaries),
        error: err => (this.errorMessage = err.message)
      });

    this.transactionService
      .getTransactions(accountIds[0], {
        startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        endDate:   new Date().toISOString().split('T')[0]
      })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: txns => (this.recentTransactions = txns.slice(0, 20)),
        error: err => (this.errorMessage = err.message)
      });
  }

  get totalBalance(): number {
    return this.accountSummaries.reduce((sum, a) => sum + a.balance, 0);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
