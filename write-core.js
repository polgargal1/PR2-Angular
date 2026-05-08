const fs = require('fs');
const path = require('path');

const files = {
  'src/app/app.config.ts': `import { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { authInterceptor } from './core/interceptors/auth-interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideHttpClient(withInterceptors([authInterceptor]))
  ]
};`,

  'src/app/app.component.ts': `import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Navbar } from './shared/components/navbar/navbar';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, Navbar],
  template: \`<app-navbar></app-navbar><main><router-outlet></router-outlet></main>\`
})
export class AppComponent {
  title = 'kickstore-frontend';
}`,

  'src/app/core/services/auth.ts': `import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, tap, Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private userSubject = new BehaviorSubject<any>(null);
  public user$ = this.userSubject.asObservable();

  constructor(private http: HttpClient) {
    this.checkToken();
  }

  get token() { return localStorage.getItem('token'); }

  get currentUser() { return this.userSubject.value; }

  checkToken() {
    if (this.token) {
      this.http.get(\`\${environment.apiUrl}/auth/profile\`).subscribe({
        next: (user) => this.userSubject.next(user),
        error: () => this.logout()
      });
    }
  }

  login(credentials: any): Observable<any> {
    return this.http.post(\`\${environment.apiUrl}/auth/login\`, credentials).pipe(
      tap((res: any) => {
        localStorage.setItem('token', res.token);
        this.userSubject.next(res.user);
      })
    );
  }

  register(data: any): Observable<any> {
    return this.http.post(\`\${environment.apiUrl}/auth/register\`, data);
  }

  logout() {
    localStorage.removeItem('token');
    this.userSubject.next(null);
  }
}`,

  'src/app/core/interceptors/auth-interceptor.ts': `import { HttpInterceptorFn } from '@angular/common/http';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = localStorage.getItem('token');
  if (token) {
    req = req.clone({
      setHeaders: { Authorization: \`Bearer \${token}\` }
    });
  }
  return next(req);
};`,

  'src/app/core/guards/auth-guard.ts': `import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth';

export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  
  if (auth.token) {
    return true;
  }
  router.navigate(['/login']);
  return false;
};`,

  'src/app/core/guards/admin-guard.ts': `import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth';

export const adminGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const user = auth.currentUser;
  
  if (user && user.role === 'admin') {
    return true;
  }
  router.navigate(['/']);
  return false;
};`,

  'src/app/core/services/product.ts': `import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ProductService {
  constructor(private http: HttpClient) {}

  getProducts() { return this.http.get(\`\${environment.apiUrl}/products\`); }
  getProduct(slug: string) { return this.http.get(\`\${environment.apiUrl}/products/\${slug}\`); }
  createProduct(data: any) { return this.http.post(\`\${environment.apiUrl}/products\`, data); }
  updateProduct(id: string, data: any) { return this.http.put(\`\${environment.apiUrl}/products/\${id}\`, data); }
  deleteProduct(id: string) { return this.http.delete(\`\${environment.apiUrl}/products/\${id}\`); }
}`,

  'src/app/core/services/category.ts': `import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class CategoryService {
  constructor(private http: HttpClient) {}
  getCategories() { return this.http.get(\`\${environment.apiUrl}/categories\`); }
}`,

  'src/app/core/services/order.ts': `import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class OrderService {
  constructor(private http: HttpClient) {}
  createOrder(data: any) { return this.http.post(\`\${environment.apiUrl}/orders\`, data); }
  getMyOrders() { return this.http.get(\`\${environment.apiUrl}/orders/my-orders\`); }
  getAllOrders() { return this.http.get(\`\${environment.apiUrl}/orders\`); }
  updateOrderStatus(id: string, status: string) { return this.http.patch(\`\${environment.apiUrl}/orders/\${id}/status\`, { status }); }
}`,

  'src/app/core/services/cart.ts': `import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface CartItem {
  product: any;
  quantity: number;
  size: string;
}

@Injectable({ providedIn: 'root' })
export class CartService {
  private cartItems = new BehaviorSubject<CartItem[]>(this.loadCart());
  public cart$ = this.cartItems.asObservable();

  private loadCart(): CartItem[] {
    const saved = localStorage.getItem('cart');
    return saved ? JSON.parse(saved) : [];
  }

  private saveCart(items: CartItem[]) {
    localStorage.setItem('cart', JSON.stringify(items));
    this.cartItems.next(items);
  }

  get items() { return this.cartItems.value; }

  addToCart(product: any, quantity: number, size: string) {
    const items = [...this.items];
    const existing = items.find(i => i.product.id === product.id && i.size === size);
    if (existing) {
      existing.quantity += quantity;
    } else {
      items.push({ product, quantity, size });
    }
    this.saveCart(items);
  }

  removeFromCart(index: number) {
    const items = [...this.items];
    items.splice(index, 1);
    this.saveCart(items);
  }

  clearCart() {
    this.saveCart([]);
  }
}`
};

for (const [filePath, content] of Object.entries(files)) {
  const fullPath = path.join(__dirname, filePath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, content);
}
console.log('Core files generated successfully.');
