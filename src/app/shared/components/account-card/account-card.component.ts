import { Component, Input } from '@angular/core';
import { AccountSummary } from '../.././../core/services/transaction.service';

@Component({
  selector: 'bofa-account-card',
  template: `
    <mat-card class="account-card" *ngIf="account">
      <mat-card-header>
        <mat-icon mat-card-avatar>account_balance</mat-icon>
        <mat-card-title>{{ title }}</mat-card-title>
        <mat-card-subtitle>Account ···{{ account.accountId.slice(-4) }}</mat-card-subtitle>
      </mat-card-header>
      <mat-card-content>
        <div class="balance-row">
          <span class="label">Available Balance</span>
          <span class="balance">{{ account.availableBalance | currency }}</span>
        </div>
        <div class="balance-row secondary">
          <span class="label">Total Balance</span>
          <span>{{ account.balance | currency }}</span>
        </div>
        <div class="balance-row secondary" *ngIf="account.pendingAmount > 0">
          <span class="label">Pending</span>
          <span class="pending">({{ account.pendingAmount | currency }})</span>
        </div>
      </mat-card-content>
    </mat-card>
  `,
  styles: [`
    .account-card { margin-bottom: 16px; }
    .balance-row { display: flex; justify-content: space-between; padding: 6px 0; }
    .balance { font-size: 22px; font-weight: 600; color: #1a237e; }
    .secondary { font-size: 14px; color: #666; }
    .pending { color: #e65100; }
    .label { color: #757575; }
  `]
})
export class AccountCardComponent {
  @Input() title = 'Checking Account';
  @Input() account!: AccountSummary;
}
