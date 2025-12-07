import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, timer } from 'rxjs';
import { debounceTime, switchMap, catchError } from 'rxjs/operators';
import { Product, PaginatedResponse, SearchParams } from '../models/product.model';

/**
 * Service for interacting with DummyJSON Product API
 * Provides type-safe methods for searching and paginating products
 */
@Injectable({
  providedIn: 'root'
})
export class ProductService {
  private readonly http = inject(HttpClient);
  private readonly API_BASE = 'https://dummyjson.com/products';
  private readonly DEFAULT_LIMIT = 20;

  /**
   * Search products with pagination support
   * @param query - Search query string
   * @param skip - Number of items to skip (for pagination)
   * @param limit - Number of items to return
   */
  searchProducts(
    query: string,
    skip: number = 0,
    limit: number = this.DEFAULT_LIMIT
  ): Observable<PaginatedResponse<Product>> {
    if (!query.trim()) {
      return this.getAllProducts(skip, limit);
    }

    let params = new HttpParams()
      .set('q', query)
      .set('skip', skip.toString())
      .set('limit', limit.toString());

    return this.http.get<PaginatedResponse<Product>>(
      `${this.API_BASE}/search`,
      { params }
    );
  }

  /**
   * Get all products with pagination
   * @param skip - Number of items to skip
   * @param limit - Number of items to return
   */
  getAllProducts(
    skip: number = 0,
    limit: number = this.DEFAULT_LIMIT
  ): Observable<PaginatedResponse<Product>> {
    let params = new HttpParams()
      .set('skip', skip.toString())
      .set('limit', limit.toString());

    return this.http.get<PaginatedResponse<Product>>(
      this.API_BASE,
      { params }
    );
  }

  /**
   * Get a single product by ID
   * @param id - Product ID
   */
  getProductById(id: number): Observable<Product> {
    return this.http.get<Product>(`${this.API_BASE}/${id}`);
  }

  /**
   * Create debounced search observable
   * Automatically handles debouncing and switching to new searches
   */
  createDebouncedSearch(
    searchTerm$: Observable<string>,
    debounceMs: number = 300
  ): Observable<PaginatedResponse<Product>> {
    return searchTerm$.pipe(
      debounceTime(debounceMs),
      switchMap(query => this.searchProducts(query, 0))
    );
  }
}
