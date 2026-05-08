import { Component, inject } from '@angular/core';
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
}