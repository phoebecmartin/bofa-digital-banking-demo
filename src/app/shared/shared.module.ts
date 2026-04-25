import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ReactiveFormsModule } from '@angular/forms';

// Angular Material — ⚠️ Legacy modules removed in v17, migrate to MDC-based equivalents
import { MatLegacyTableModule as MatTableModule }          from '@angular/material/legacy-table';
import { MatLegacyPaginatorModule as MatPaginatorModule }  from '@angular/material/legacy-paginator';
import { MatLegacySortModule as MatSortModule }            from '@angular/material/legacy-sort';
import { MatLegacyInputModule as MatInputModule }          from '@angular/material/legacy-input';
import { MatLegacyFormFieldModule as MatFormFieldModule }  from '@angular/material/legacy-form-field';
import { MatLegacyButtonModule as MatButtonModule }        from '@angular/material/legacy-button';
import { MatLegacySelectModule as MatSelectModule }        from '@angular/material/legacy-select';
import { MatLegacyCardModule as MatCardModule }            from '@angular/material/legacy-card';
import { MatLegacyProgressSpinnerModule as MatSpinnerModule } from '@angular/material/legacy-progress-spinner';
import { MatLegacyChipsModule as MatChipsModule }          from '@angular/material/legacy-chips';
import { MatLegacyTooltipModule as MatTooltipModule }      from '@angular/material/legacy-tooltip';
import { MatLegacyBadgeModule as MatBadgeModule }          from '@angular/material/legacy-badge';
import { MatIconModule }   from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';
import { MatDatepickerModule } from '@angular/material/datepicker';

import { DataTableComponent } from './components/data-table/data-table.component';
import { NotificationBannerComponent } from './components/notification-banner/notification-banner.component';
import { AccountCardComponent } from './components/account-card/account-card.component';

const MATERIAL_MODULES = [
  MatTableModule, MatPaginatorModule, MatSortModule,
  MatInputModule, MatFormFieldModule, MatButtonModule,
  MatSelectModule, MatCardModule, MatSpinnerModule,
  MatChipsModule, MatTooltipModule, MatBadgeModule,
  MatIconModule, MatDividerModule, MatDatepickerModule,
];

@NgModule({
  declarations: [
    DataTableComponent,
    NotificationBannerComponent,
    AccountCardComponent,
  ],
  imports: [
    CommonModule,
    RouterModule,
    ReactiveFormsModule,
    ...MATERIAL_MODULES,
  ],
  exports: [
    CommonModule,
    RouterModule,
    ReactiveFormsModule,
    ...MATERIAL_MODULES,
    DataTableComponent,
    NotificationBannerComponent,
    AccountCardComponent,
  ]
})
export class SharedModule {}
