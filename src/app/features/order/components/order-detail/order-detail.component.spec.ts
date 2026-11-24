import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';

import { OrderDetailComponent } from './order-detail.component';
import { OrderResponse } from '../../../../interfaces/order/order-response.interface';

const order: OrderResponse = {
  id: 11,
  userId: 7,
  total: 1917,
  status: 'PAID',
  shippingAddress: 'Av. Siempre Viva 123',
  createdAt: new Date('2026-11-20T10:30:00'),
  contactPhone: '987654321',
  documentType: 'DNI',
  documentNumber: '12345678',
  notificationEmail: 'ana@example.com',
  orderItems: [{
    id: 1,
    price: 459,
    quantity: 2,
    orderId: 11,
    productResponse: { id: 2, name: 'Keychron K6', imageUrl: '' } as OrderResponse['orderItems'][0]['productResponse'],
  }],
};

describe('OrderDetailComponent', () => {
  let fixture: ComponentFixture<OrderDetailComponent>;
  let http: HttpTestingController;

  /** Crea el componente y responde a la petición de la orden (whenStable no resuelve con HTTP pendiente). */
  const render = async (response: () => { body: object; status?: number }, showCustomer = false) => {
    fixture = TestBed.createComponent(OrderDetailComponent);
    fixture.componentRef.setInput('orderId', 11);
    fixture.componentRef.setInput('showCustomer', showCustomer);
    TestBed.tick();
    const { body, status } = response();
    const req = http.expectOne(r => r.url.endsWith('/orders/11'));
    if (status) {
      req.flush(body, { status, statusText: 'error' });
    } else {
      req.flush(body);
    }
    await fixture.whenStable();
  };

  const text = () => (fixture.nativeElement as HTMLElement).textContent ?? '';

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection(), provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('muestra los productos, el total y los datos de envío', async () => {
    await render(() => ({ body: order }));

    expect(text()).toContain('Orden #11');
    expect(text()).toContain('Keychron K6');
    expect(text()).toContain('Av. Siempre Viva 123');
    expect(text()).toContain('DNI 12345678');
    expect(text()).toContain('Pagado');
    expect(text()).not.toContain('UID 7');
  });

  it('muestra el cliente solo en la vista de admin', async () => {
    await render(() => ({ body: order }), true);

    expect(text()).toContain('UID 7');
  });

  it('calcula el subtotal con el precio al momento de la compra', async () => {
    await render(() => ({ body: order }));

    expect(fixture.componentInstance.subtotal(order)).toBe(918);
  });

  it('avisa que la orden no existe cuando el backend responde 404', async () => {
    await render(() => ({ body: { message: 'no' }, status: 404 }));

    expect(text()).toContain('Orden no encontrada');
  });

  it('muestra un error genérico ante otros fallos', async () => {
    await render(() => ({ body: { message: 'boom' }, status: 500 }));

    expect(text()).toContain('No pudimos cargar la orden');
    expect(text()).not.toContain('Orden no encontrada');
  });
});
