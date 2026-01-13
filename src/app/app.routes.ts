import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login/login.component')
      .then(m => m.LoginComponent)
  },
  {
    path: '',
    canActivate: [authGuard],
    children: [
      {
        path: 'dashboard',
        loadComponent: () => import('./features/dashboard/dashboard.component')
          .then(m => m.DashboardComponent)
      },
      {
        path: 'shipments',
        loadComponent: () => import('./features/shipments/shipments-list/shipments-list.component')
          .then(m => m.ShipmentsListComponent)
      },
      {
        path: 'shipments/create',
        loadComponent: () => import('./features/shipments/shipment-create/shipment-create.component')
          .then(m => m.ShipmentCreateComponent)
      },
      {
        path: 'shipments/:id',
        loadComponent: () => import('./features/shipments/shipment-detail/shipment-detail.component')
          .then(m => m.ShipmentDetailComponent)
      },
      {
        path: 'tracking',
        loadComponent: () => import('./features/tracking/tracking.component')
          .then(m => m.TrackingComponent)
      },
      {
        path: 'warehouses',
        loadComponent: () => import('./features/warehouses/warehouses.component')
          .then(m => m.WarehousesComponent)
      },
      {
        path: 'billing',
        loadComponent: () => import('./features/billing/billing.component')
          .then(m => m.BillingComponent)
      },
      {
        path: 'users',
        loadComponent: () => import('./features/users/users.component')
          .then(m => m.UsersComponent)
      },
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full'
      }
    ]
  },
  {
    path: '**',
    redirectTo: 'dashboard'
  }
];