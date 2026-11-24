import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { OrderService } from './order.service';

describe('OrderService', () => {
  let service: OrderService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection(), provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(OrderService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('envía solo los filtros definidos al listado de admin', () => {
    service.getOrdersPage(0, 20, null).subscribe();

    const req = http.expectOne(r => r.url.endsWith('/orders'));
    expect(req.request.params.keys().sort()).toEqual(['page', 'size']);
    req.flush({ content: [], page: { number: 0, size: 20, totalElements: 0, totalPages: 0 } });
  });

  it('incluye estado y rango de fechas cuando se piden', () => {
    service.getOrdersPage(2, 20, 'PAID', { createdFrom: '2026-11-01', createdTo: '2026-11-30' }).subscribe();

    const req = http.expectOne(r => r.url.endsWith('/orders'));
    expect(req.request.params.get('status')).toBe('PAID');
    expect(req.request.params.get('createdFrom')).toBe('2026-11-01');
    expect(req.request.params.get('createdTo')).toBe('2026-11-30');
    expect(req.request.params.get('page')).toBe('2');
    req.flush({ content: [], page: { number: 2, size: 20, totalElements: 0, totalPages: 0 } });
  });

  it('ignora fechas vacías o nulas', () => {
    service.getOrdersPage(0, 20, null, { createdFrom: '', createdTo: null }).subscribe();

    const req = http.expectOne(r => r.url.endsWith('/orders'));
    expect(req.request.params.has('createdFrom')).toBeFalse();
    expect(req.request.params.has('createdTo')).toBeFalse();
    req.flush({ content: [], page: { number: 0, size: 20, totalElements: 0, totalPages: 0 } });
  });

  it('consulta el detalle de una orden por id', () => {
    service.getOrder(42).subscribe();

    const req = http.expectOne(r => r.url.endsWith('/orders/42'));
    expect(req.request.method).toBe('GET');
    req.flush({});
  });
});
