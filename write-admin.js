const fs = require('fs');
const path = require('path');

const files = {
  // --- ADMIN PRODUCTS ---
  'src/app/features/admin/admin-products/admin-products.ts': `import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../../core/services/product';
import { CategoryService } from '../../../core/services/category';

@Component({
  selector: 'app-admin-products',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-products.html',
  styleUrls: ['./admin-products.css']
})
export class AdminProducts implements OnInit {
  productService = inject(ProductService);
  categoryService = inject(CategoryService);

  products: any[] = [];
  categories: any[] = [];
  showModal = false;
  isEditing = false;
  
  formData: any = {
    name: '', description: '', price: 0, stock: 0, brand: '', category_id: '', sizes: '', image_url: ''
  };

  ngOnInit() {
    this.loadData();
  }

  loadData() {
    this.productService.getProducts().subscribe((res: any) => this.products = res);
    this.categoryService.getCategories().subscribe((res: any) => this.categories = res);
  }

  openModal(product?: any) {
    if (product) {
      this.isEditing = true;
      this.formData = { ...product, sizes: product.sizes?.join(',') || '' };
    } else {
      this.isEditing = false;
      this.formData = { name: '', description: '', price: 0, stock: 0, brand: '', category_id: '', sizes: '', image_url: '' };
    }
    this.showModal = true;
  }

  closeModal() { this.showModal = false; }

  saveProduct() {
    const payload = { ...this.formData, sizes: this.formData.sizes.split(',').map((s: string) => s.trim()) };
    
    if (this.isEditing) {
      this.productService.updateProduct(this.formData.id, payload).subscribe(() => {
        this.loadData();
        this.closeModal();
      });
    } else {
      this.productService.createProduct(payload).subscribe(() => {
        this.loadData();
        this.closeModal();
      });
    }
  }

  deleteProduct(id: string) {
    if(confirm('¿Seguro que deseas eliminar este producto (lógicamente)?')) {
      this.productService.deleteProduct(id).subscribe(() => this.loadData());
    }
  }
}`,
  'src/app/features/admin/admin-products/admin-products.html': `<div class="container">
  <div class="header-action">
    <h2>Gestión de Productos</h2>
    <button class="btn-primary" (click)="openModal()">+ Nuevo Producto</button>
  </div>

  <table class="admin-table glass-card">
    <thead>
      <tr>
        <th>Imagen</th>
        <th>Nombre</th>
        <th>Precio</th>
        <th>Stock</th>
        <th>Activo</th>
        <th>Acciones</th>
      </tr>
    </thead>
    <tbody>
      <tr *ngFor="let p of products">
        <td><img [src]="p.image_url || 'https://via.placeholder.com/50'" width="50" height="50"></td>
        <td>{{p.name}}</td>
        <td>{{p.price | currency:'EUR'}}</td>
        <td>{{p.stock}}</td>
        <td>{{p.is_active ? 'Sí' : 'No'}}</td>
        <td>
          <button class="btn-primary btn-sm" (click)="openModal(p)">Editar</button>
          <button class="btn-danger btn-sm" (click)="deleteProduct(p.id)" style="margin-left: 10px;">Eliminar</button>
        </td>
      </tr>
    </tbody>
  </table>
</div>

<!-- Modal -->
<div class="modal-overlay" *ngIf="showModal">
  <div class="modal-content glass-card">
    <h3>{{isEditing ? 'Editar Producto' : 'Añadir Producto'}}</h3>
    <form (submit)="saveProduct()">
      <div class="grid grid-cols-2">
        <div><label>Nombre</label><input type="text" [(ngModel)]="formData.name" name="name" required></div>
        <div><label>Marca</label><input type="text" [(ngModel)]="formData.brand" name="brand"></div>
        <div><label>Precio</label><input type="number" [(ngModel)]="formData.price" name="price" required></div>
        <div><label>Stock</label><input type="number" [(ngModel)]="formData.stock" name="stock" required></div>
        <div><label>Tallas (separadas por coma)</label><input type="text" [(ngModel)]="formData.sizes" name="sizes"></div>
        <div>
          <label>Categoría</label>
          <select [(ngModel)]="formData.category_id" name="category_id" required>
            <option *ngFor="let c of categories" [value]="c.id">{{c.name}}</option>
          </select>
        </div>
      </div>
      <label>URL Imagen</label>
      <input type="text" [(ngModel)]="formData.image_url" name="image_url">
      <label>Descripción</label>
      <textarea [(ngModel)]="formData.description" name="description" rows="3"></textarea>
      
      <div class="modal-actions">
        <button type="button" class="btn-danger" (click)="closeModal()">Cancelar</button>
        <button type="submit" class="btn-primary">Guardar</button>
      </div>
    </form>
  </div>
</div>`,
  'src/app/features/admin/admin-products/admin-products.css': `.header-action { display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; }
.admin-table { width: 100%; border-collapse: collapse; text-align: left; }
.admin-table th, .admin-table td { padding: 1rem; border-bottom: 1px solid var(--border-color); }
.admin-table img { border-radius: 4px; object-fit: cover; }
.modal-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.8); display: flex; justify-content: center; align-items: center; z-index: 1000; padding: 1rem; }
.modal-content { width: 100%; max-width: 800px; max-height: 90vh; overflow-y: auto; }
.modal-actions { display: flex; justify-content: flex-end; gap: 1rem; margin-top: 2rem; }`,

  // --- ADMIN ORDERS ---
  'src/app/features/admin/admin-orders/admin-orders.ts': `import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OrderService } from '../../../core/services/order';

@Component({
  selector: 'app-admin-orders',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin-orders.html',
  styleUrls: ['../admin-products/admin-products.css']
})
export class AdminOrders implements OnInit {
  orderService = inject(OrderService);
  orders: any[] = [];

  ngOnInit() {
    this.loadData();
  }

  loadData() {
    this.orderService.getAllOrders().subscribe((res: any) => this.orders = res);
  }

  updateStatus(id: string, status: string) {
    this.orderService.updateOrderStatus(id, status).subscribe(() => this.loadData());
  }
}`,
  'src/app/features/admin/admin-orders/admin-orders.html': `<div class="container">
  <h2>Gestión de Pedidos</h2>

  <table class="admin-table glass-card" style="margin-top: 2rem;">
    <thead>
      <tr>
        <th>ID</th>
        <th>Fecha</th>
        <th>Total</th>
        <th>Estado</th>
        <th>Acciones Estado</th>
      </tr>
    </thead>
    <tbody>
      <tr *ngFor="let o of orders">
        <td style="font-size: 0.8rem; color: var(--text-muted)">{{o.id}}</td>
        <td>{{o.created_at | date}}</td>
        <td>{{o.total_amount | currency:'EUR'}}</td>
        <td>
          <span class="status-badge" [class]="o.status">{{o.status}}</span>
        </td>
        <td>
          <select (change)="updateStatus(o.id, $any($event.target).value)" [value]="o.status" style="width: auto; margin-bottom: 0;">
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </td>
      </tr>
    </tbody>
  </table>
</div>`,

  // --- MY ORDERS ---
  'src/app/features/user/my-orders/my-orders.ts': `import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OrderService } from '../../../core/services/order';

@Component({
  selector: 'app-my-orders',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './my-orders.html',
  styleUrls: ['./my-orders.css']
})
export class MyOrders implements OnInit {
  orderService = inject(OrderService);
  orders: any[] = [];

  ngOnInit() {
    this.orderService.getMyOrders().subscribe((res: any) => this.orders = res);
  }
}`,
  'src/app/features/user/my-orders/my-orders.html': `<div class="container">
  <h2>Mis Pedidos</h2>
  
  <div *ngIf="orders.length === 0" class="empty-state glass-card">
    <h3>Aún no has realizado ningún pedido.</h3>
    <p>¡Explora el catálogo y encuentra tus zapatillas favoritas!</p>
  </div>

  <div class="grid" *ngIf="orders.length > 0">
    <div *ngFor="let o of orders" class="glass-card order-card">
      <div class="order-header">
        <div>
          <p class="order-date">Pedido el {{o.created_at | date}}</p>
          <p class="order-id">ID: {{o.id}}</p>
        </div>
        <div class="order-status {{o.status}}">{{o.status}}</div>
      </div>
      <div class="order-body">
        <p><strong>Total:</strong> {{o.total_amount | currency:'EUR'}}</p>
        <p><strong>Dirección:</strong> {{o.shipping_address}}</p>
      </div>
    </div>
  </div>
</div>`,
  'src/app/features/user/my-orders/my-orders.css': `.empty-state { text-align: center; padding: 4rem 2rem; margin-top: 2rem; }
.order-card { margin-bottom: 1rem; }
.order-header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 1px solid var(--border-color); padding-bottom: 1rem; margin-bottom: 1rem; }
.order-date { font-weight: bold; font-size: 1.1rem; }
.order-id { font-size: 0.8rem; color: var(--text-muted); }
.order-status { padding: 0.4rem 1rem; border-radius: 20px; font-weight: bold; font-size: 0.9rem; text-transform: uppercase; }
.order-status.pending { background: rgba(234, 179, 8, 0.2); color: #facc15; }
.order-status.confirmed { background: rgba(59, 130, 246, 0.2); color: #60a5fa; }
.order-status.shipped { background: rgba(16, 185, 129, 0.2); color: #34d399; }
.order-status.delivered { background: rgba(16, 185, 129, 0.5); color: #10b981; }
.order-status.cancelled { background: rgba(239, 68, 68, 0.2); color: #f87171; }`
};

for (const [filePath, content] of Object.entries(files)) {
  const fullPath = path.join(__dirname, filePath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, content);
}
console.log('Features scaffolding step 2 done.');
