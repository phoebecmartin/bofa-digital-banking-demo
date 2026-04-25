import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ReactiveFormsModule } from '@angular/forms';

import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSortModule } from '@angular/material/sort';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule as MatSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatBadgeModule } from '@angular/material/badge';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';

import { DataTableComponent } from './components/data-table/data-table.component';
import { NotificationBannerComponent } from './components/notification-banner/notification-banner.component';
import { AccountCardComponent } from './components/account-card/account-card.component';

const MATERIAL_MODULES = [
  MatTableModule, MatPaginatorModule, MatSortModule,
  MatInputModule, MatFormFieldModule, MatButtonModule,
  MatSelectModule, MatCardModule, MatSpinnerModule,
  MatChipsModule, MatTooltipModule, MatBadgeModule,
  MatIconModule, MatDividerModule, MatDatepickerModule,
  MatNativeDateModule,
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
