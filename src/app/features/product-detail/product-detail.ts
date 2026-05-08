import { Component, OnInit, inject } from '@angular/core';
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
    this.route.paramMap.subscribe(params => {
      const slug = params.get('slug');
      if (slug) {
        this.productService.getProduct(slug).subscribe((res: any) => {
          this.product = res;
          if(this.product.sizes?.length) {
            this.selectedSize = this.product.sizes[0];
          }
        });
      }
    });
  }

  addToCart() {
    if(!this.selectedSize) return alert('Selecciona una talla');
    this.cartService.addToCart(this.product, this.quantity, this.selectedSize);
    alert('Añadido al carrito');
  }
}