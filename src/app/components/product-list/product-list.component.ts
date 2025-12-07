import {
  Component,
  Input,
  Output,
  EventEmitter,
  signal,
  computed
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormGroup, FormControl } from '@angular/forms';
import { Product } from '../../models/product.model';

/**
 * Reusable product list component with inline editing support
 */
@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './product-list.component.html',
  styleUrls: ['./product-list.component.scss']
})
export class ProductListComponent {
  @Input() products: readonly Product[] = [];
  @Input() isLoading = false;
  @Input() error: string | null = null;
  @Input() editingProductId: number | null = null;
  @Input() hasMore = false;
  @Input() displayCount = 0;
  @Input() totalProducts = 0;

  @Output() loadMore = new EventEmitter<void>();
  @Output() startEdit = new EventEmitter<number>();
  @Output() cancelEdit = new EventEmitter<void>();
  @Output() updateProduct = new EventEmitter<Product>();

  private editingForms = new Map<number, FormGroup>();

  /**
   * Get or create form for product edit
   */
  getEditForm(product: Product): FormGroup {
    if (!this.editingForms.has(product.id)) {
      this.editingForms.set(product.id, new FormGroup({
        title: new FormControl(product.title, { nonNullable: true }),
        description: new FormControl(product.description, { nonNullable: true }),
        price: new FormControl(product.price, { nonNullable: true }),
        stock: new FormControl(product.stock, { nonNullable: true })
      }));
    }
    return this.editingForms.get(product.id)!;
  }



  /**
   * Save edited product
   */
  saveEdit(product: Product): void {
    const form = this.editingForms.get(product.id);
    if (form && form.valid) {
      const updatedProduct: Product = {
        ...product,
        ...form.value
      } as Product;
      this.updateProduct.emit(updatedProduct);
      this.editingForms.delete(product.id);
    }
  }

  /**
   * Start editing a product
   */
  onStartEdit(productId: number): void {
    this.startEdit.emit(productId);
  }

  /**
   * Cancel editing
   */
  onCancelEdit(): void {
    if (this.editingProductId) {
      this.editingForms.delete(this.editingProductId);
    }
    this.cancelEdit.emit();
  }

  /**
   * Trigger load more
   */
  onLoadMore(): void {
    this.loadMore.emit();
  }

  /**
   * Format currency
   */
  formatCurrency(value: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(value);
  }

  /**
   * Get discount savings
   */
  getDiscountedPrice(price: number, discount: number): number {
    return price * (1 - discount / 100);
  }

  /**
   * Track by function for ngFor optimization
   */
  trackByProductId(index: number, product: Product): number {
    return product.id;
  }
}
