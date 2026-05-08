import { Routes } from '@angular/router';
import { Home } from './features/home/home';
import { Catalog } from './features/catalog/catalog';
import { ProductDetail } from './features/product-detail/product-detail';
import { Cart } from './features/cart/cart';
import { Login } from './features/auth/login/login';
import { Register } from './features/auth/register/register';
import { AdminProducts } from './features/admin/admin-products/admin-products';
import { AdminOrders } from './features/admin/admin-orders/admin-orders';
import { MyOrders } from './features/user/my-orders/my-orders';
import { authGuard } from './core/guards/auth-guard';
import { adminGuard } from './core/guards/admin-guard';

export const routes: Routes = [
  { path: '', component: Home },
  { path: 'catalog', component: Catalog },
  { path: 'product/:slug', component: ProductDetail },
  { path: 'cart', component: Cart },
  { path: 'login', component: Login },
  { path: 'register', component: Register },
  { path: 'my-orders', component: MyOrders, canActivate: [authGuard] },
  { path: 'admin/products', component: AdminProducts, canActivate: [authGuard, adminGuard] },
  { path: 'admin/orders', component: AdminOrders, canActivate: [authGuard, adminGuard] },
  { path: '**', redirectTo: '' }
];
