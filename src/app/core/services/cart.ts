import { Injectable } from '@angular/core';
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
}