import { Component, Input, Output, EventEmitter } from '@angular/core';

export type BannerType = 'info' | 'warning' | 'error' | 'success';

@Component({
  selector: 'bofa-notification-banner',
  template: `
    <div *ngIf="visible" class="banner banner-{{ type }}">
      <mat-icon class="banner-icon">{{ iconMap[type] }}</mat-icon>
      <span class="banner-message">{{ message }}</span>
      <button mat-icon-button class="dismiss-btn" (click)="dismiss()">
        <mat-icon>close</mat-icon>
      </button>
    </div>
  `,
  styles: [`
    .banner { display: flex; align-items: center; gap: 12px; padding: 12px 16px; border-radius: 4px; margin-bottom: 16px; }
    .banner-info    { background: #e3f2fd; border-left: 4px solid #1976d2; }
    .banner-warning { background: #fff8e1; border-left: 4px solid #f9a825; }
    .banner-error   { background: #ffebee; border-left: 4px solid #c62828; }
    .banner-success { background: #e8f5e9; border-left: 4px solid #2e7d32; }
    .banner-message { flex: 1; font-size: 14px; }
    .dismiss-btn { margin-left: auto; }
  `]
})
export class NotificationBannerComponent {
  @Input() type: BannerType = 'info';
  @Input() message = '';
  @Input() dismissible = true;
  @Output() dismissed = new EventEmitter<void>();

  visible = true;
  iconMap: Record<BannerType, string> = {
    info: 'info', warning: 'warning', error: 'error', success: 'check_circle'
  };

  dismiss(): void {
    this.visible = false;
    this.dismissed.emit();
  }
}
