import { Component, OnInit, inject } from '@angular/core';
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
    this.productService.getProducts().subscribe((res: any) => this.products = res.data || res);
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
}