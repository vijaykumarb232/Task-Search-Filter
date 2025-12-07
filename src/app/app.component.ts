import {
  Component,
  OnInit,
  OnDestroy,
  signal,
  computed,
  inject,
  effect
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { 
  FormControl, 
  FormGroup, 
  ReactiveFormsModule, 
  Validators 
} from '@angular/forms';
import { Subject } from 'rxjs';
import { takeUntil, tap, finalize } from 'rxjs/operators';

import { Product, PaginatedResponse } from './models/product.model';
import { ProductService } from './services/product.service';
import { InfiniteScrollDirective } from './directives/infinite-scroll.directive';
import { ProductListComponent } from './components/product-list/product-list.component';

/**
 * Main app component with reactive forms, signals, and infinite scroll
 */
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    HttpClientModule,
    ReactiveFormsModule,
    InfiniteScrollDirective,
    ProductListComponent
  ],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit, OnDestroy {
  private readonly productService = inject(ProductService);
  private readonly destroy$ = new Subject<void>();

  // Signals for state management
  readonly products = signal<readonly Product[]>([]);
  readonly isLoading = signal(false);
  readonly error = signal<string | null>(null);
  readonly totalProducts = signal(0);
  readonly skip = signal(0);
  readonly pageSize = signal(20);
  readonly currentQuery = signal('');
  readonly editingProductId = signal<number | null>(null);

  // Computed signals for derived state
  readonly hasMore = computed(() => {
    return (this.skip() + this.pageSize()) < this.totalProducts();
  });

  readonly displayCount = computed(() => {
    return Math.min(this.skip() + this.pageSize(), this.totalProducts());
  });

  readonly searchForm = new FormGroup({
    searchTerm: new FormControl('', {
      validators: Validators.maxLength(100),
      nonNullable: true
    })
  });

  readonly searchTerm$ = this.searchForm.get('searchTerm')!.valueChanges;

  constructor() {
    // Effect to handle search term changes
    effect(() => {
      const query = this.currentQuery();
      if (query !== this.searchForm.get('searchTerm')?.value) {
        this.resetPagination();
        this.loadProducts(query);
      }
    });
  }

  ngOnInit(): void {
    // Initial load - get all products
    this.setupSearchDebounce();
  }

  /**
   * Setup debounced search with reactive forms
   */
  private setupSearchDebounce(): void {
    this.productService
      .createDebouncedSearch(this.searchTerm$, 300)
      .pipe(
        tap(response => {
          this.handleSearchResponse(response);
        }),
        takeUntil(this.destroy$)
      )
      .subscribe();

    // Load initial products
    this.loadProducts('');
  }

  /**
   * Load products from API
   */
  private loadProducts(query: string): void {
    this.isLoading.set(true);
    this.error.set(null);

    this.productService
      .searchProducts(query, this.skip(), this.pageSize())
      .pipe(
        tap(response => this.handleSearchResponse(response)),
        finalize(() => this.isLoading.set(false)),
        takeUntil(this.destroy$)
      )
      .subscribe({
        error: (err) => {
          console.error('Error loading products:', err);
          this.error.set('Failed to load products. Please try again.');
        }
      });
  }

  /**
   * Handle API response
   */
  private handleSearchResponse(response: PaginatedResponse<Product>): void {
    this.totalProducts.set(response.total);

    // For initial search, replace products. For infinite scroll, append.
    if (this.skip() === 0) {
      this.products.set(response.products);
    } else {
      this.products.update(existing => [
        ...existing,
        ...response.products
      ]);
    }
  }

  /**
   * Reset pagination for new search
   */
  private resetPagination(): void {
    this.skip.set(0);
  }

  /**
   * Load more products (infinite scroll)
   */
  onLoadMore(): void {
    if (this.isLoading() || !this.hasMore()) {
      return;
    }

    this.skip.update(current => current + this.pageSize());
    const query = this.searchForm.get('searchTerm')?.value || '';
    
    this.isLoading.set(true);
    this.error.set(null);

    this.productService
      .searchProducts(query, this.skip(), this.pageSize())
      .pipe(
        tap(response => this.handleSearchResponse(response)),
        finalize(() => this.isLoading.set(false)),
        takeUntil(this.destroy$)
      )
      .subscribe({
        error: (err) => {
          console.error('Error loading more products:', err);
          this.error.set('Failed to load more products.');
        }
      });
  }

  /**
   * Handle search term change from form
   */
  onSearchChange(query: string): void {
    this.currentQuery.set(query);
  }

  /**
   * Start editing a product
   */
  startEdit(productId: number): void {
    this.editingProductId.set(productId);
  }

  /**
   * Cancel editing
   */
  cancelEdit(): void {
    this.editingProductId.set(null);
  }

  /**
   * Update product after inline edit
   */
  updateProduct(product: Product): void {
    this.products.update(items =>
      items.map(p => p.id === product.id ? product : p)
    );
    this.editingProductId.set(null);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
