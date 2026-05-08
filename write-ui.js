const fs = require('fs');
const path = require('path');

const files = {
  'src/app/shared/components/navbar/navbar.ts': `import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth';
import { CartService } from '../../../core/services/cart';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, CommonModule],
  templateUrl: './navbar.html',
  styleUrls: ['./navbar.css']
})
export class Navbar {
  auth = inject(AuthService);
  cart = inject(CartService);
  
  logout() {
    this.auth.logout();
  }
}`,

  'src/app/shared/components/navbar/navbar.html': `<nav class="navbar">
  <div class="container nav-container">
    <a routerLink="/" class="logo">KICK<span>store</span></a>
    
    <div class="nav-links">
      <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{exact: true}">Inicio</a>
      <a routerLink="/catalog" routerLinkActive="active">Catálogo</a>
      
      <ng-container *ngIf="auth.user$ | async as user; else guest">
        
        <ng-container *ngIf="user.role === 'admin'; else regularUser">
          <a routerLink="/admin/products" routerLinkActive="active">Admin Productos</a>
          <a routerLink="/admin/orders" routerLinkActive="active">Admin Pedidos</a>
        </ng-container>

        <ng-template #regularUser>
          <a routerLink="/my-orders" routerLinkActive="active">Mis Pedidos</a>
          <a routerLink="/cart" class="cart-link" routerLinkActive="active">
            <span class="cart-icon">🛒</span>
            <span class="cart-count" *ngIf="(cart.cart$ | async)?.length as count">{{count}}</span>
          </a>
        </ng-template>

        <div class="user-menu">
          <span>Hola, {{user.full_name || 'Usuario'}}</span>
          <button class="btn-danger btn-sm" (click)="logout()">Salir</button>
        </div>
      </ng-container>

      <ng-template #guest>
        <a routerLink="/login" class="btn-primary">Iniciar Sesión</a>
      </ng-template>
    </div>
  </div>
</nav>`,

  'src/app/shared/components/navbar/navbar.css': `.navbar {
  background: var(--bg-card);
  border-bottom: 1px solid var(--border-color);
  position: sticky;
  top: 0;
  z-index: 100;
}
.nav-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 1.5rem;
}
.logo {
  font-size: 1.5rem;
  font-weight: 800;
  color: var(--text-main);
}
.logo span { color: var(--accent-neon); }
.nav-links {
  display: flex;
  align-items: center;
  gap: 1.5rem;
}
.nav-links a:not(.btn-primary) {
  color: var(--text-muted);
  font-weight: 600;
  transition: color 0.3s;
}
.nav-links a:not(.btn-primary):hover, .nav-links a.active {
  color: var(--accent-neon);
}
.cart-link { position: relative; font-size: 1.2rem; }
.cart-count {
  position: absolute;
  top: -8px; right: -12px;
  background: var(--danger);
  color: white;
  font-size: 0.7rem;
  padding: 2px 6px;
  border-radius: 10px;
  font-weight: bold;
}
.user-menu {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-left: 1rem;
  padding-left: 1rem;
  border-left: 1px solid var(--border-color);
}
.btn-sm { padding: 0.4rem 0.8rem; font-size: 0.85rem; }`,

  'src/app/features/home/home.ts': `import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './home.html',
  styleUrls: ['./home.css']
})
export class Home {}`,

  'src/app/features/home/home.html': `<div class="hero">
  <div class="container hero-content">
    <h1>Elige tu camino.<br><span>Pisa fuerte.</span></h1>
    <p>Descubre las últimas tendencias en zapatillas de running, baloncesto y lifestyle. Ediciones limitadas y modelos exclusivos.</p>
    <a routerLink="/catalog" class="btn-primary btn-large">Ver Catálogo completo</a>
  </div>
</div>
<div class="container categories-section">
  <h2>Explora por categorías</h2>
  <div class="grid grid-cols-4">
    <a routerLink="/catalog" [queryParams]="{category: 'running'}" class="category-card"><h3>Running</h3></a>
    <a routerLink="/catalog" [queryParams]="{category: 'basketball'}" class="category-card"><h3>Basketball</h3></a>
    <a routerLink="/catalog" [queryParams]="{category: 'lifestyle'}" class="category-card"><h3>Lifestyle</h3></a>
    <a routerLink="/catalog" [queryParams]="{category: 'training'}" class="category-card"><h3>Training</h3></a>
  </div>
</div>`,

  'src/app/features/home/home.css': `.hero {
  background: linear-gradient(135deg, rgba(15,23,42,1) 0%, rgba(30,41,59,0.9) 100%), url('https://images.unsplash.com/photo-1556906781-9a412961c28c?auto=format&fit=crop&q=80');
  background-size: cover;
  background-position: center;
  padding: 6rem 0;
  text-align: center;
}
.hero h1 {
  font-size: 4rem;
  margin-bottom: 1rem;
  line-height: 1.1;
}
.hero h1 span { color: var(--accent-neon); }
.hero p {
  font-size: 1.2rem;
  color: var(--text-muted);
  max-width: 600px;
  margin: 0 auto 2rem;
}
.btn-large { padding: 1rem 2rem; font-size: 1.1rem; }
.categories-section { padding-top: 4rem; }
.categories-section h2 { margin-bottom: 2rem; text-align: center; font-size: 2rem; }
.category-card {
  background: var(--glass-bg);
  border: 1px solid var(--border-color);
  border-radius: 12px;
  padding: 3rem 1rem;
  text-align: center;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}
.category-card::before {
  content: '';
  position: absolute;
  top: 0; left: 0; right: 0; bottom: 0;
  background: linear-gradient(45deg, transparent, rgba(16,185,129,0.1));
  opacity: 0;
  transition: opacity 0.3s;
}
.category-card:hover {
  transform: translateY(-5px);
  border-color: var(--accent-neon);
}
.category-card:hover::before { opacity: 1; }
.category-card h3 { font-size: 1.5rem; position: relative; z-index: 1; }`
};

for (const [filePath, content] of Object.entries(files)) {
  const fullPath = path.join(__dirname, filePath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, content);
}
console.log('UI files generated successfully.');
