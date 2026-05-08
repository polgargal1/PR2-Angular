import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ProductService {
  constructor(private http: HttpClient) {}

  getProducts() { return this.http.get(`${environment.apiUrl}/products`); }
  getProduct(slug: string) { return this.http.get(`${environment.apiUrl}/products/${slug}`); }
  createProduct(data: any) { return this.http.post(`${environment.apiUrl}/products`, data); }
  updateProduct(id: string, data: any) { return this.http.put(`${environment.apiUrl}/products/${id}`, data); }
  deleteProduct(id: string) { return this.http.delete(`${environment.apiUrl}/products/${id}`); }
}