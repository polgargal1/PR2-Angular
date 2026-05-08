const fs = require('fs');
const path = require('path');

const files = {
  // --- CATALOG ---
  'src/app/features/catalog/catalog.ts': `import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../core/services/product';
import { CategoryService } from '../../core/services/category';

@Component({
  selector: 'app-catalog',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './catalog.html',
  styleUrls: ['./catalog.css']
})
export class Catalog implements OnInit {
  productService = inject(ProductService);
  categoryService = inject(CategoryService);
  route = inject(ActivatedRoute);

  products: any[] = [];
  categories: any[] = [];
  filteredProducts: any[] = [];
  searchTerm = '';
  selectedCategory = '';

  ngOnInit() {
    this.categoryService.getCategories().subscribe((res: any) => this.categories = res);
    this.productService.getProducts().subscribe((res: any) => {
      this.products = res;
      this.route.queryParams.subscribe(params => {
        this.selectedCategory = params['category'] || '';
        this.filterProducts();
      });
    });
  }

  filterProducts() {
    this.filteredProducts = this.products.filter(p => {
      const matchSearch = p.name.toLowerCase().includes(this.searchTerm.toLowerCase());
      const matchCat = this.selectedCategory ? p.categories?.slug === this.selectedCategory : true;
      return matchSearch && matchCat;
    });
  }
}`,
  'src/app/features/catalog/catalog.html': `<div class="container">
  <div class="catalog-header">
    <h2>Catálogo de Zapatillas</h2>
    <div class="filters">
      <input type="text" placeholder="Buscar por nombre..." [(ngModel)]="searchTerm" (ngModelChange)="filterProducts()">
      <select [(ngModel)]="selectedCategory" (ngModelChange)="filterProducts()">
        <option value="">Todas las categorías</option>
        <option *ngFor="let cat of categories" [value]="cat.slug">{{cat.name}}</option>
      </select>
    </div>
  </div>

  <div class="grid grid-cols-3">
    <div *ngFor="let p of filteredProducts" class="glass-card product-card">
      <img [src]="p.image_url || 'https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&q=80&w=400'" alt="{{p.name}}" class="product-img">
      <div class="product-info">
        <h3>{{p.name}}</h3>
        <p class="brand">{{p.brand}}</p>
        <p class="price">{{p.price | currency:'EUR'}}</p>
        <a [routerLink]="['/product', p.slug]" class="btn-primary w-full">Ver Detalles</a>
      </div>
    </div>
  </div>
</div>`,
  'src/app/features/catalog/catalog.css': `.catalog-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; flex-wrap: wrap; gap: 1rem; }
.filters { display: flex; gap: 1rem; flex: 1; max-width: 600px; }
.product-card { padding: 1rem; display: flex; flex-direction: column; }
.product-img { width: 100%; height: 250px; object-fit: cover; border-radius: 8px; margin-bottom: 1rem; }
.product-info h3 { font-size: 1.2rem; margin-bottom: 0.2rem; }
.brand { color: var(--text-muted); font-size: 0.9rem; margin-bottom: 0.5rem; }
.price { font-size: 1.4rem; font-weight: bold; color: var(--accent-neon); margin-bottom: 1rem; }
.w-full { width: 100%; text-align: center; }`,

  // --- PRODUCT DETAIL ---
  'src/app/features/product-detail/product-detail.ts': `import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../core/services/product';
import { CartService } from '../../core/services/cart';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './product-detail.html',
  styleUrls: ['./product-detail.css']
})
export class ProductDetail implements OnInit {
  route = inject(ActivatedRoute);
  productService = inject(ProductService);
  cartService = inject(CartService);

  product: any = null;
  selectedSize = '';
  quantity = 1;

  ngOnInit() {
    const slug = this.route.snapshot.paramMap.get('slug');
    if (slug) {
      this.productService.getProduct(slug).subscribe((res: any) => {
        this.product = res;
        if(this.product.sizes?.length) this.selectedSize = this.product.sizes[0];
      });
    }
  }

  addToCart() {
    if(!this.selectedSize) return alert('Selecciona una talla');
    this.cartService.addToCart(this.product, this.quantity, this.selectedSize);
    alert('Añadido al carrito');
  }
}`,
  'src/app/features/product-detail/product-detail.html': `<div class="container" *ngIf="product">
  <div class="detail-grid">
    <div class="image-col">
      <img [src]="product.image_url || 'https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&q=80&w=800'" class="main-img">
    </div>
    <div class="info-col">
      <p class="brand">{{product.brand}}</p>
      <h1>{{product.name}}</h1>
      <p class="price">{{product.price | currency:'EUR'}}</p>
      <p class="desc">{{product.description}}</p>
      
      <div class="selectors">
        <div class="form-group">
          <label>Talla</label>
          <select [(ngModel)]="selectedSize">
            <option *ngFor="let size of product.sizes" [value]="size">{{size}}</option>
          </select>
        </div>
        <div class="form-group">
          <label>Cantidad</label>
          <input type="number" min="1" [(ngModel)]="quantity">
        </div>
      </div>
      
      <button class="btn-primary w-full add-btn" (click)="addToCart()" [disabled]="product.stock === 0">
        {{product.stock > 0 ? 'Añadir al Carrito' : 'Agotado'}}
      </button>
    </div>
  </div>
</div>`,
  'src/app/features/product-detail/product-detail.css': `.detail-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 4rem; align-items: start; }
@media(max-width: 768px) { .detail-grid { grid-template-columns: 1fr; } }
.main-img { width: 100%; border-radius: 16px; box-shadow: 0 10px 30px rgba(0,0,0,0.5); }
.brand { color: var(--accent-neon); font-weight: bold; text-transform: uppercase; letter-spacing: 2px; }
h1 { font-size: 3rem; margin: 0.5rem 0; line-height: 1.1; }
.price { font-size: 2rem; font-weight: bold; margin-bottom: 1.5rem; }
.desc { color: var(--text-muted); font-size: 1.1rem; line-height: 1.6; margin-bottom: 2rem; }
.selectors { display: flex; gap: 1rem; margin-bottom: 2rem; }
.form-group { flex: 1; }
.w-full { width: 100%; }
.add-btn { font-size: 1.2rem; padding: 1rem; }`,

  // --- CART & CHECKOUT ---
  'src/app/features/cart/cart.ts': `import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CartService } from '../../core/services/cart';
import { OrderService } from '../../core/services/order';
import { AuthService } from '../../core/services/auth';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './cart.html',
  styleUrls: ['./cart.css']
})
export class Cart {
  cartService = inject(CartService);
  orderService = inject(OrderService);
  authService = inject(AuthService);
  router = inject(Router);

  address = '';
  notes = '';
  step = 1;

  get total() {
    return this.cartService.items.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);
  }

  removeItem(i: number) { this.cartService.removeFromCart(i); }

  checkout() {
    if (!this.authService.token) {
      alert('Debes iniciar sesión para comprar');
      this.router.navigate(['/login']);
      return;
    }
    this.step = 2;
  }

  placeOrder() {
    if (!this.address) return alert('La dirección es obligatoria');
    const orderData = {
      items: this.cartService.items.map(i => ({
        product_id: i.product.id,
        quantity: i.quantity,
        unit_price: i.product.price,
        size: i.size
      })),
      shipping_address: this.address,
      notes: this.notes
    };

    this.orderService.createOrder(orderData).subscribe({
      next: () => {
        alert('Pedido realizado con éxito');
        this.cartService.clearCart();
        this.router.navigate(['/my-orders']);
      },
      error: (e) => alert('Error al crear el pedido: ' + e.message)
    });
  }
}`,
  'src/app/features/cart/cart.html': `<div class="container cart-container">
  <div *ngIf="cartService.cart$ | async as items">
    <div class="empty-cart" *ngIf="items.length === 0">
      <h2>Tu carrito está vacío</h2>
      <button class="btn-primary" (click)="router.navigate(['/catalog'])">Ir de compras</button>
    </div>

    <div class="cart-grid" *ngIf="items.length > 0">
      <div class="items-list">
        <h2>Carrito ({{items.length}})</h2>
        <div *ngFor="let item of items; let i = index" class="glass-card cart-item">
          <img [src]="item.product.image_url || 'https://via.placeholder.com/100'" class="item-img">
          <div class="item-details">
            <h3>{{item.product.name}}</h3>
            <p>Talla: {{item.size}} | Cantidad: {{item.quantity}}</p>
          </div>
          <div class="item-price">
            <p>{{item.product.price * item.quantity | currency:'EUR'}}</p>
            <button class="btn-danger" (click)="removeItem(i)">Eliminar</button>
          </div>
        </div>
      </div>

      <div class="checkout-box glass-card">
        <h3>Resumen</h3>
        <div class="summary-line"><span>Total</span> <strong>{{total | currency:'EUR'}}</strong></div>
        
        <div *ngIf="step === 1">
          <button class="btn-primary w-full" (click)="checkout()">Finalizar Pedido</button>
        </div>
        
        <div *ngIf="step === 2" class="checkout-form">
          <label>Dirección de Envío</label>
          <input type="text" [(ngModel)]="address" placeholder="Calle, Número, Ciudad...">
          <label>Observaciones</label>
          <textarea [(ngModel)]="notes" placeholder="Dejar en portería..."></textarea>
          <button class="btn-primary w-full" (click)="placeOrder()">Pagar Ahora</button>
        </div>
      </div>
    </div>
  </div>
</div>`,
  'src/app/features/cart/cart.css': `.cart-container { max-width: 1000px; }
.empty-cart { text-align: center; padding: 4rem; }
.cart-grid { display: grid; grid-template-columns: 2fr 1fr; gap: 2rem; }
@media(max-width: 768px) { .cart-grid { grid-template-columns: 1fr; } }
.cart-item { display: flex; gap: 1.5rem; align-items: center; margin-bottom: 1rem; padding: 1rem; }
.item-img { width: 100px; height: 100px; object-fit: cover; border-radius: 8px; }
.item-details { flex: 1; }
.item-price { text-align: right; }
.item-price p { font-size: 1.2rem; font-weight: bold; margin-bottom: 0.5rem; }
.checkout-box { position: sticky; top: 100px; }
.summary-line { display: flex; justify-content: space-between; font-size: 1.2rem; margin: 1.5rem 0; border-top: 1px solid var(--border-color); padding-top: 1rem; }
.w-full { width: 100%; }
.checkout-form { margin-top: 1.5rem; border-top: 1px solid var(--border-color); padding-top: 1rem; }`,

  // --- LOGIN ---
  'src/app/features/auth/login/login.ts': `import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrls: ['../auth.css']
})
export class Login {
  authService = inject(AuthService);
  router = inject(Router);

  email = '';
  password = '';

  onSubmit() {
    this.authService.login({ email: this.email, password: this.password }).subscribe({
      next: () => this.router.navigate(['/']),
      error: (e) => alert('Login fallido')
    });
  }
}`,
  'src/app/features/auth/login/login.html': `<div class="auth-container">
  <div class="glass-card auth-box">
    <h2>Iniciar Sesión</h2>
    <form (submit)="onSubmit()">
      <label>Email</label>
      <input type="email" [(ngModel)]="email" name="email" required>
      <label>Contraseña</label>
      <input type="password" [(ngModel)]="password" name="password" required>
      <button type="submit" class="btn-primary w-full">Entrar</button>
    </form>
    <p class="auth-links">¿No tienes cuenta? <a routerLink="/register">Regístrate</a></p>
  </div>
</div>`,

  // --- REGISTER ---
  'src/app/features/auth/register/register.ts': `import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrls: ['../auth.css']
})
export class Register {
  authService = inject(AuthService);
  router = inject(Router);

  name = '';
  email = '';
  password = '';
  confirmPassword = '';

  onSubmit() {
    if(this.password !== this.confirmPassword) return alert('Las contraseñas no coinciden');
    this.authService.register({ email: this.email, password: this.password, name: this.name }).subscribe({
      next: () => { alert('Registrado. Inicia sesión ahora.'); this.router.navigate(['/login']); },
      error: (e) => alert('Error en el registro')
    });
  }
}`,
  'src/app/features/auth/register/register.html': `<div class="auth-container">
  <div class="glass-card auth-box">
    <h2>Crear Cuenta</h2>
    <form (submit)="onSubmit()">
      <label>Nombre</label>
      <input type="text" [(ngModel)]="name" name="name" required>
      <label>Email</label>
      <input type="email" [(ngModel)]="email" name="email" required>
      <label>Contraseña</label>
      <input type="password" [(ngModel)]="password" name="password" required>
      <label>Confirmar Contraseña</label>
      <input type="password" [(ngModel)]="confirmPassword" name="confirmPassword" required>
      <button type="submit" class="btn-primary w-full">Registrarse</button>
    </form>
    <p class="auth-links">¿Ya tienes cuenta? <a routerLink="/login">Inicia Sesión</a></p>
  </div>
</div>`,

  // --- AUTH COMMON CSS ---
  'src/app/features/auth/auth.css': `.auth-container { min-height: calc(100vh - 80px); display: flex; align-items: center; justify-content: center; padding: 2rem; }
.auth-box { width: 100%; max-width: 400px; }
.auth-box h2 { text-align: center; margin-bottom: 2rem; }
.w-full { width: 100%; margin-top: 1rem; }
.auth-links { text-align: center; margin-top: 1.5rem; color: var(--text-muted); }
.auth-links a { color: var(--accent-primary); font-weight: bold; }`
};

for (const [filePath, content] of Object.entries(files)) {
  const fullPath = path.join(__dirname, filePath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, content);
}
console.log('Features scaffolding step 1 done.');
