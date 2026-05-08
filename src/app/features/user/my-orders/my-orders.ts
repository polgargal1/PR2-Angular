import { Component, OnInit, inject } from '@angular/core';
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
  orders: any[] | null = null;
  error: string | null = null;

  ngOnInit() {
    this.orderService.getMyOrders().subscribe({
      next: (res: any) => {
        console.log('Pedidos recibidos:', res);
        this.orders = Array.isArray(res) ? res : (res.data || []);
      },
      error: (err) => {
        console.error('Error cargando pedidos:', err);
        this.error = 'No se pudieron cargar tus pedidos. Por favor, intenta de nuevo.';
      }
    });
  }
}