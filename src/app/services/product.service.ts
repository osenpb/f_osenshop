import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, linkedSignal, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { catchError, of } from 'rxjs';
import { environment } from '../../environments/environment';
import { ProductResponse } from '../features/product/interfaces/product-response.interface';
import { CreateProductRequest } from '../features/product/interfaces/product-request.interface';
import { UpdateProductRequest } from '../features/product/interfaces/update-product-request';
import { PageInfo, PageResponse } from '../features/product/interfaces/page-response.interface';
import { I18nService } from '../core/i18n/i18n.service';

export type ProductSort = 'id,desc' | 'price,asc' | 'price,desc' | 'name,asc';

interface CatalogParams {
  page: number;
  size: number;
  q: string | null;
  categoryId: number | null;
  minPrice: number | null;
  maxPrice: number | null;
  sort: ProductSort;
}

const EMPTY_PAGE: PageInfo = { number: 0, size: 0, totalElements: 0, totalPages: 0 };

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  private readonly i18n = inject(I18nService);

  private readonly baseUrl = `${environment.apiUrl}/products`;
  private http = inject(HttpClient);

  // === FILTROS DEL CATALOGO ===
  readonly page = signal(0);
  readonly size = signal(9);
  readonly search = signal<string | null>(null);
  readonly categoryId = signal<number | null>(null);
  readonly minPrice = signal<number | null>(null);
  readonly maxPrice = signal<number | null>(null);
  readonly sort = signal<ProductSort>('id,desc');

  readonly hasActiveFilters = computed(() =>
    !!this.search() || this.categoryId() !== null || this.minPrice() !== null || this.maxPrice() !== null
  );

  // === RESOURCE ===
  readonly productResource = rxResource<PageResponse<ProductResponse>, CatalogParams>({
    params: () => ({
      page: this.page(),
      size: this.size(),
      q: this.search(),
      categoryId: this.categoryId(),
      minPrice: this.minPrice(),
      maxPrice: this.maxPrice(),
      sort: this.sort(),
    }),
    stream: ({ params }) =>
      this.getProductsPageable(params).pipe(
        catchError(() => of({ content: [], page: { ...EMPTY_PAGE, size: params.size } }))
      ),
  });

  // === ESTADO DERIVADO ===
  private readonly lastPage = linkedSignal<PageResponse<ProductResponse> | undefined, PageResponse<ProductResponse> | undefined>({
    source: () => this.productResource.value(),
    computation: (value, previous) => value ?? previous?.value,
  });

  readonly products = computed<ProductResponse[]>(() => this.lastPage()?.content ?? []);
  readonly pageInfo = computed<PageInfo>(() => this.lastPage()?.page ?? EMPTY_PAGE);
  readonly isLoading = this.productResource.isLoading;
  readonly error = this.productResource.error;

  readonly emptySearchMessage = computed<string | null>(() => {
    const data = this.productResource.value();
    if (!data || data.content.length > 0 || !this.hasActiveFilters()) return null;
    return this.i18n.t().product.noMatches;
  });

  // === ACCIONES SOBRE FILTROS (siempre vuelven a la primera pagina) ===
  setSearch(term: string | null) {
    const value = term?.trim() || null;
    if (value === this.search()) return;
    this.search.set(value);
    this.page.set(0);
  }

  setCategory(id: number | null) {
    this.categoryId.set(id);
    this.page.set(0);
  }

  setPriceRange(min: number | null, max: number | null) {
    this.minPrice.set(min);
    this.maxPrice.set(max);
    this.page.set(0);
  }

  setSort(sort: ProductSort) {
    this.sort.set(sort);
    this.page.set(0);
  }

  clearFilters() {
    this.search.set(null);
    this.categoryId.set(null);
    this.minPrice.set(null);
    this.maxPrice.set(null);
    this.page.set(0);
  }

  // === HTTP ===
  getAdminProducts(page: number, size: number, q: string | null) {
    const params: Record<string, string | number> = { page, size };
    if (q) params['q'] = q;
    return this.http.get<PageResponse<ProductResponse>>(`${this.baseUrl}`, { params });
  }

  getProductsPageable(params: CatalogParams) {
    const query: Record<string, string | number> = {
      page: params.page,
      size: params.size,
      sort: params.sort,
    };
    if (params.q) query['q'] = params.q;
    if (params.categoryId !== null) query['categoryId'] = params.categoryId;
    if (params.minPrice !== null) query['minPrice'] = params.minPrice;
    if (params.maxPrice !== null) query['maxPrice'] = params.maxPrice;
    return this.http.get<PageResponse<ProductResponse>>(`${this.baseUrl}/pageable`, { params: query });
  }

  getProductById(id: number) {
    return this.http.get<ProductResponse>(`${this.baseUrl}/${id}`);
  }

  createProduct(product: CreateProductRequest) {
    return this.http.post<ProductResponse>(`${this.baseUrl}`, product);
  }

  updateProduct(id: number, product: UpdateProductRequest) {
    return this.http.put<ProductResponse>(`${this.baseUrl}/${id}`, product);
  }

  deleteProduct(id: number) {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
