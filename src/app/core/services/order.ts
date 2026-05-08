import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class OrderService {
  constructor(private http: HttpClient) {}
  createOrder(data: any) { return this.http.post(`${environment.apiUrl}/orders`, data); }
  getMyOrders() { return this.http.get(`${environment.apiUrl}/orders/my-orders`); }
  getAllOrders() { return this.http.get(`${environment.apiUrl}/orders`); }
  updateOrderStatus(id: string, status: string) { return this.http.patch(`${environment.apiUrl}/orders/${id}/status`, { status }); }
}