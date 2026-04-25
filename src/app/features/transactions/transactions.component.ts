import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Subject } from 'rxjs';

// ⚠️ DEPRECATED import path — rxjs/operators
import { debounceTime, distinctUntilChanged, takeUntil } from 'rxjs/operators';

import { TransactionService, Transaction, TransactionFilters } from '../../core/services/transaction.service';
import { AuthService } from '../../core/services/auth.service';
import { AnalyticsService } from '../../core/services/analytics.service';
import { TableColumn } from '../../shared/components/data-table/data-table.component';

@Component({
  selector: 'bofa-transactions',
  templateUrl: './transactions.component.html',
  styleUrls: ['./transactions.component.scss']
})
export class TransactionsComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  transactions: Transaction[] = [];
  isLoading = false;
  errorMessage = '';
  filterForm!: FormGroup;
  primaryAccountId = '';

  columns: TableColumn[] = [
    { key: 'date',         header: 'Date',        sortable: true,  format: 'date',     width: '130px' },
    { key: 'postedDate',   header: 'Posted',      sortable: true,  format: 'date',     width: '130px' },
    { key: 'merchantName', header: 'Merchant',    sortable: true,  format: 'text'                     },
    { key: 'description',  header: 'Description', sortable: false, format: 'text'                     },
    { key: 'category',    header: 'Category',    sortable: true,  format: 'text',     width: '150px' },
    { key: 'amount',      header: 'Amount',      sortable: true,  format: 'currency', width: '120px' },
    { key: 'type',        header: 'Type',        sortable: true,  format: 'badge',    width: '100px' },
    { key: 'status',      header: 'Status',      sortable: false, format: 'badge',    width: '110px' },
  ];

  categories = ['Food & Dining', 'Shopping', 'Travel', 'Utilities', 'Healthcare', 'Entertainment', 'Transfer'];
  statuses: Transaction['status'][] = ['pending', 'cleared', 'flagged', 'disputed'];

  constructor(
    private fb: FormBuilder,
    private transactionService: TransactionService,
    private authService: AuthService,
    private analyticsService: AnalyticsService
  ) {}

  ngOnInit(): void {
    this.analyticsService.trackPageView('transactions');
    this.buildForm();

    this.authService.currentUser$
      .pipe(takeUntil(this.destroy$))
      .subscribe(user => {
        if (user?.accountIds?.[0]) {
          this.primaryAccountId = user.accountIds[0];
          this.loadTransactions();
        }
      });

    // React to filter changes with debounce
    this.filterForm.valueChanges
      .pipe(
        debounceTime(400),
        distinctUntilChanged((a, b) => JSON.stringify(a) === JSON.stringify(b)),
        takeUntil(this.destroy$)
      )
      .subscribe(() => this.loadTransactions());
  }

  private buildForm(): void {
    this.filterForm = this.fb.group({
      startDate: [null],
      endDate:   [null],
      category:  [null],
      status:    [null],
      minAmount: [null],
      maxAmount: [null],
    });
  }

  loadTransactions(): void {
    if (!this.primaryAccountId) return;
    this.isLoading = true;
    this.errorMessage = '';

    const raw = this.filterForm.value;
    const filters: TransactionFilters = {
      startDate: raw.startDate ? new Date(raw.startDate).toISOString().split('T')[0] : undefined,
      endDate:   raw.endDate   ? new Date(raw.endDate).toISOString().split('T')[0]   : undefined,
      category:  raw.category  || undefined,
      status:    raw.status    || undefined,
      minAmount: raw.minAmount ? +raw.minAmount : undefined,
      maxAmount: raw.maxAmount ? +raw.maxAmount : undefined,
    };

    this.transactionService
      .getTransactions(this.primaryAccountId, filters)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: txns => { this.transactions = txns; this.isLoading = false; },
        error: err  => { this.errorMessage = err.message; this.isLoading = false; }
      });
  }

  resetFilters(): void {
    this.filterForm.reset();
    this.analyticsService.trackEvent('transactions_filter_reset', {});
  }

  exportCsv(): void {
    this.analyticsService.trackEvent('transactions_export_csv', { count: this.transactions.length });
    // Export logic would call a backend endpoint in production
    console.log('Exporting', this.transactions.length, 'transactions to CSV');
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
