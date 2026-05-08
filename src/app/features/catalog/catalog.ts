import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../core/services/product';
import { CategoryService } from '../../core/services/category';

@Component({
  selector: 'app-catalog',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './catalog.html',
  styleUrls: ['./catalog.css']
})
export class Catalog implements OnInit {
  productService = inject(ProductService);
  categoryService = inject(CategoryService);
  route = inject(ActivatedRoute);

  products: any[] = [];
  categories: any[] = [];
  filteredProducts: any[] = [];
  searchTerm = '';
  selectedCategory = '';

  ngOnInit() {
    this.categoryService.getCategories().subscribe((res: any) => this.categories = res);
    
    // Al usar switchMap nos aseguramos de que si cambian los parámetros de búsqueda 
    // se vuelva a filtrar o pedir los datos correctamente sin condiciones de carrera.
    this.route.queryParams.subscribe(params => {
      this.selectedCategory = params['category'] || '';
      this.loadProducts();
    });
  }

  loadProducts() {
    this.productService.getProducts().subscribe((res: any) => {
      this.products = res.data || res;
      this.filterProducts();
    });
  }

  filterProducts() {
    this.filteredProducts = this.products.filter(p => {
      const matchSearch = p.name.toLowerCase().includes(this.searchTerm.toLowerCase());
      const matchCat = this.selectedCategory ? p.categories?.slug === this.selectedCategory : true;
      return matchSearch && matchCat;
    });
  }
}