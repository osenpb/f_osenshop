import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';

import { OrderListComponent } from './orders-list.component';

const emptyPage = { content: [], page: { number: 0, size: 20, totalElements: 0, totalPages: 0 } };

describe('Admin OrderListComponent', () => {
  let fixture: ComponentFixture<OrderListComponent>;
  let component: OrderListComponent;
  let http: HttpTestingController;

  /** Con HttpClient pendiente whenStable no resuelve: primero se ejecutan los efectos y luego se responde. */
  const openRequests = () => {
    TestBed.tick();
    return http.match(r => r.url.endsWith('/orders')).filter(req => !req.cancelled);
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection(), provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(OrderListComponent);
    component = fixture.componentInstance;
    openRequests().forEach(req => req.flush(emptyPage));
  });

  afterEach(() => http.verify());

  it('envía el rango de fechas al backend y vuelve a la primera página', () => {
    component.page.set(3);
    component.onDateFrom('2026-11-01');
    component.onDateTo('2026-11-30');

    const requests = openRequests();
    const last = requests[requests.length - 1];
    expect(last.request.params.get('createdFrom')).toBe('2026-11-01');
    expect(last.request.params.get('createdTo')).toBe('2026-11-30');
    expect(last.request.params.get('page')).toBe('0');
    requests.forEach(req => req.flush(emptyPage));
  });

  it('un rango invertido es inválido y no consulta al backend', () => {
    component.onDateFrom('2026-11-30');
    component.onDateTo('2026-11-01');
    expect(component.rangeInvalid()).toBeTrue();

    const requests = openRequests();
    expect(requests.some(req => req.request.params.get('createdFrom') === '2026-11-30'
      && req.request.params.get('createdTo') === '2026-11-01')).toBeFalse();
    requests.forEach(req => req.flush(emptyPage));
  });

  it('clearFilters restablece estado, fechas y página', () => {
    component.onStatusFilter('PAID');
    component.onDateFrom('2026-11-01');
    component.page.set(2);
    expect(component.hasFilters()).toBeTrue();

    component.clearFilters();

    expect(component.hasFilters()).toBeFalse();
    expect(component.page()).toBe(0);
    expect(component.statusFilter()).toBeNull();
  });

  it('las fechas vacías se tratan como sin filtro', () => {
    component.onDateFrom('2026-11-01');
    component.onDateFrom('');
    expect(component.dateFrom()).toBeNull();
    expect(component.hasFilters()).toBeFalse();
  });
});
