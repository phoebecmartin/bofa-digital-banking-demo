import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { combineLatest, Observable, Subject, throwError } from 'rxjs';

// ⚠️ DEPRECATED: All of these should be imported from 'rxjs' directly in v7.2+
import { catchError, map, retry, shareReplay, switchMap, takeUntil } from 'rxjs/operators';

import { environment } from '../../../environments/environment';

export type TransactionStatus = 'pending' | 'cleared' | 'flagged' | 'disputed';
export type TransactionType  = 'credit' | 'debit' | 'transfer';

export interface Transaction {
  id: string;
  date: string;
  postedDate: string;
  description: string;
  merchantName: string;
  amount: number;
  type: TransactionType;
  category: string;
  accountId: string;
  status: TransactionStatus;
  referenceNumber: string;
}

export interface TransactionFilters {
  startDate?: string;
  endDate?: string;
  category?: string;
  status?: TransactionStatus;
  minAmount?: number;
  maxAmount?: number;
}

export interface AccountSummary {
  accountId: string;
  balance: number;
  availableBalance: number;
  pendingAmount: number;
  transactionCount: number;
}

@Injectable({ providedIn: 'root' })
export class TransactionService {
  private destroy$ = new Subject<void>();

  constructor(private http: HttpClient) {}

  getTransactions(accountId: string, filters: TransactionFilters = {}): Observable<Transaction[]> {
    let params = new HttpParams().set('accountId', accountId);
    if (filters.startDate)  params = params.set('startDate', filters.startDate);
    if (filters.endDate)    params = params.set('endDate', filters.endDate);
    if (filters.category)   params = params.set('category', filters.category);
    if (filters.status)     params = params.set('status', filters.status);
    if (filters.minAmount != null) params = params.set('minAmount', filters.minAmount.toString());
    if (filters.maxAmount != null) params = params.set('maxAmount', filters.maxAmount.toString());

    return this.http
      .get<Transaction[]>(`${environment.apiBaseUrl}/transactions`, { params })
      .pipe(
        retry(1),
        map(txns => txns.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())),
        catchError(err => throwError(() => new Error(`Failed to fetch transactions: ${err.message}`)))
      );
  }

  getAccountSummary(accountId: string): Observable<AccountSummary> {
    return this.http
      .get<AccountSummary>(`${environment.apiBaseUrl}/accounts/${accountId}/summary`)
      .pipe(
        shareReplay(1),
        catchError(err => throwError(() => new Error(`Failed to fetch account summary: ${err.message}`)))
      );
  }

  /**
   * Aggregates transactions across multiple accounts.
   * ⚠️ Uses combineLatest with old rxjs/operators import pattern.
   */
  getMultiAccountSummary(accountIds: string[]): Observable<AccountSummary[]> {
    const summaryRequests = accountIds.map(id => this.getAccountSummary(id));
    return combineLatest(summaryRequests).pipe(
      map(summaries => summaries.filter(s => s.balance > 0)),
      takeUntil(this.destroy$),
      catchError(err => throwError(() => new Error(`Multi-account fetch failed: ${err.message}`)))
    );
  }

  flagTransaction(transactionId: string, reason: string): Observable<void> {
    return this.http
      .post<void>(`${environment.apiBaseUrl}/transactions/${transactionId}/flag`, { reason })
      .pipe(
        catchError(err => throwError(() => new Error(`Failed to flag transaction: ${err.message}`)))
      );
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
