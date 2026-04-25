# BofA Digital Banking Portal — Angular 14

> **Demo repository for Cognition/Devin Angular migration pitch.**
> Simulates the Bank of America customer-facing digital banking application
> described in the Cognition sales scenario.

## Current State: Angular 14 (End-of-Life)

This application is pinned to Angular 14.3.0. Angular 14 reached end-of-life
and running it in production violates BofA's internal security policy.
**Target: Angular 18.**

## Known Issues / Migration Targets

The following deprecated patterns exist in this codebase and must be resolved
during the Angular 14 → 18 migration:

| Pattern | File(s) | Issue |
|---|---|---|
| `ngcc` postinstall script | `package.json` | Removed in Angular 16 |
| `~@angular/material/theming` import | `src/styles.scss` | `~` prefix removed in Angular 15 |
| `mat-core()`, `mat-palette()`, `mat-light-theme()` | `src/styles.scss` | Replaced by `@use '@angular/material' as mat` API |
| `ComponentFactoryResolver` | `auth.service.ts` | Removed in Angular 15 |
| `HttpClientModule` in NgModule | `app.module.ts` | Deprecated in v15, use `provideHttpClient()` |
| `relativeLinkResolution: 'legacy'` | `app-routing.module.ts` | Removed in Angular 15 |
| `MatLegacy*` Material modules | `shared.module.ts`, components | Removed in Angular Material 17 |
| `MatLegacyTableDataSource` | `data-table.component.ts` | Removed in Angular Material 17 |
| `rxjs/operators` import path | All services, interceptors | Consolidate to `rxjs` in v7.2+ |

## Architecture

```
src/app/
├── core/
│   ├── services/
│   │   ├── auth.service.ts        # SSO/MFA authentication
│   │   ├── analytics.service.ts   # Proprietary analytics SDK wrapper
│   │   └── transaction.service.ts # Transaction & account data
│   ├── interceptors/
│   │   └── auth.interceptor.ts    # Bearer token injection + refresh
│   └── guards/
│       └── auth.guard.ts
├── shared/
│   ├── shared.module.ts           # Shared component library (downstream teams depend on this)
│   └── components/
│       ├── data-table/            # Reusable MatTable wrapper
│       ├── notification-banner/   # Alert/error display
│       └── account-card/          # Account summary card
└── features/
    ├── dashboard/                 # Main dashboard view
    └── transactions/              # Transaction history with filters
```

## Downstream Consumers

The `SharedModule` (exported component library) is consumed by:
- Wealth Management Portal
- Small Business Banking Portal
- Internal Operations Dashboard

**The migration must not break `SharedModule`'s public API.**

## Setup

```bash
# Requires Node 16 or 18 (use nvm)
nvm use 18
npm install --legacy-peer-deps
ng serve
```
