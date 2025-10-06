import { Routes } from '@angular/router';

export const routes: Routes = [
    { path: '', redirectTo: 'scan', pathMatch: 'full' },
    { path: 'scan', loadComponent: () => import('./pages/scan-product/scan-product.component').then(c => c.ScanProductComponent) },
    { path: 'products', loadComponent: () => import('./pages/product-list/product-list.component').then(c => c.ProductListComponent) }
];
