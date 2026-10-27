import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ProductService } from './product.service';

describe('ProductService', () => {
  let service: ProductService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection(), provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ProductService);
    http = TestBed.inject(HttpTestingController);
  });

  it('vuelve a la primera página cuando cambia un filtro', () => {
    service.page.set(3);
    service.setSearch('  sony ');
    expect(service.search()).toBe('sony');
    expect(service.page()).toBe(0);

    service.page.set(2);
    service.setCategory(5);
    expect(service.page()).toBe(0);

    service.page.set(2);
    service.setPriceRange(10, 50);
    expect(service.page()).toBe(0);
  });

  it('ignora una búsqueda que no cambió', () => {
    service.setSearch('jbl');
    service.page.set(2);
    service.setSearch('jbl');
    expect(service.page()).toBe(2);
  });

  it('hasActiveFilters refleja los filtros y clearFilters los limpia', () => {
    expect(service.hasActiveFilters()).toBeFalse();
    service.setCategory(2);
    expect(service.hasActiveFilters()).toBeTrue();
    service.clearFilters();
    expect(service.hasActiveFilters()).toBeFalse();
  });

  it('envía solo los filtros definidos al backend', () => {
    service.getProductsPageable({
      page: 1, size: 9, q: 'audio', categoryId: null, minPrice: 10, maxPrice: null, sort: 'price,asc',
    }).subscribe();

    const req = http.expectOne(r => r.url.endsWith('/products/pageable'));
    expect(req.request.params.get('q')).toBe('audio');
    expect(req.request.params.get('minPrice')).toBe('10');
    expect(req.request.params.get('sort')).toBe('price,asc');
    expect(req.request.params.has('categoryId')).toBeFalse();
    expect(req.request.params.has('maxPrice')).toBeFalse();
    req.flush({ content: [], page: { number: 1, size: 9, totalElements: 0, totalPages: 0 } });
  });
});
