import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CategoryService } from '../../core/services/category';
import { ProductService } from '../../core/services/product';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './home.html',
  styleUrls: ['./home.css']
})
export class Home implements OnInit {
  categoryService = inject(CategoryService);
  productService = inject(ProductService);
  
  categories: any[] = [];
  featuredProducts: any[] = [];

  ngOnInit() {
    this.categoryService.getCategories().subscribe((res: any) => this.categories = res);
    this.productService.getProducts().subscribe((res: any) => {
      // Show only the first 3 products on the home page
      const allProducts = res.data || res;
      this.featuredProducts = allProducts.slice(0, 3);
    });
  }
}