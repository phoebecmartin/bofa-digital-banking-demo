import {
  Component, Input, OnChanges, OnInit, SimpleChanges,
  ViewChild, AfterViewInit
} from '@angular/core';

// ⚠️ DEPRECATED: MatLegacyTableDataSource removed in v17
import { MatLegacyTableDataSource as MatTableDataSource } from '@angular/material/legacy-table';
import { MatLegacyPaginator as MatPaginator }             from '@angular/material/legacy-paginator';
import { MatLegacySort as MatSort }                       from '@angular/material/legacy-sort';

export interface TableColumn {
  key: string;
  header: string;
  sortable?: boolean;
  format?: 'currency' | 'date' | 'badge' | 'text';
  width?: string;
}

@Component({
  selector: 'bofa-data-table',
  templateUrl: './data-table.component.html',
  styleUrls: ['./data-table.component.scss']
})
export class DataTableComponent<T extends Record<string, unknown>> implements OnInit, OnChanges, AfterViewInit {
  @Input() columns: TableColumn[] = [];
  @Input() data: T[] = [];
  @Input() isLoading = false;
  @Input() emptyMessage = 'No data available.';
  @Input() pageSize = 25;

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  dataSource = new MatTableDataSource<T>([]);
  displayedColumns: string[] = [];

  ngOnInit(): void {
    this.displayedColumns = this.columns.map(c => c.key);
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['data']) {
      this.dataSource.data = this.data;
    }
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  applyFilter(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.dataSource.filter = value.trim().toLowerCase();
  }

  formatValue(value: unknown, format?: string): string {
    if (value == null) return '—';
    switch (format) {
      case 'currency': return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(value));
      case 'date':     return new Date(String(value)).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
      default:         return String(value);
    }
  }
}
