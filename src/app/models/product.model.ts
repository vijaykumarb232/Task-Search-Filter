/**
 * Type-safe models for DummyJSON Product API
 * Following strict TypeScript best practices with proper interfaces and readonly constraints
 */

/**
 * Represents a single product from the API
 */
export interface Product {
  readonly id: number;
  readonly title: string;
  readonly description: string;
  readonly price: number;
  readonly discountPercentage: number;
  readonly rating: number;
  readonly stock: number;
  readonly tags: readonly string[];
  readonly brand: string;
  readonly category: string;
  readonly thumbnail: string;
  readonly images: readonly string[];
}

/**
 * Represents the paginated response from the DummyJSON API
 */
export interface PaginatedResponse<T> {
  readonly products: readonly T[];
  readonly total: number;
  readonly skip: number;
  readonly limit: number;
}

/**
 * Search and pagination parameters
 */
export interface SearchParams {
  readonly query: string;
  readonly skip: number;
  readonly limit: number;
}

/**
 * State for infinite scroll pagination
 */
export interface InfiniteScrollState {
  readonly hasMore: boolean;
  readonly isLoading: boolean;
  readonly error: string | null;
}

/**
 * UI state for inline editing
 */
export interface EditingState {
  readonly productId: number | null;
  readonly changes: Partial<Product> | null;
}
