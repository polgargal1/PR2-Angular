import { Component, OnInit, inject } from '@angular/core';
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
}