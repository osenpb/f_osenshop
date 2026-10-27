import { provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { CartService } from './cart.service';
import { AuthService } from './auth.service';
import { CartResponse } from '../interfaces/cart/cart-response.interface';

describe('CartService', () => {
  const isAuthenticated = signal(false);
  let service: CartService;
  let http: HttpTestingController;

  const cart = {
    id: 1,
    userId: 1,
    total: 70,
    cartItemsResponse: [
      { id: 10, cartId: 1, quantity: 2, subtotal: 20, productResponse: { id: 1, price: 10, stock: 5, name: 'A' } },
      { id: 11, cartId: 1, quantity: 1, subtotal: 50, productResponse: { id: 2, price: 50, stock: 5, name: 'B' } },
    ],
  } as unknown as CartResponse;

  beforeEach(() => {
    isAuthenticated.set(false);
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: AuthService, useValue: { isAuthenticated } },
      ],
    });
    service = TestBed.inject(CartService);
    http = TestBed.inject(HttpTestingController);
  });

  it('no consulta el carrito si no hay sesión', async () => {
    TestBed.tick();
    http.expectNone(r => r.url.endsWith('/cart'));
    expect(service.cartItems()).toEqual([]);
    expect(service.totalQuantity()).toBe(0);
  });

  it('calcula el total y la cantidad desde los ítems', async () => {
    isAuthenticated.set(true);
    TestBed.tick();
    http.expectOne(r => r.url.endsWith('/cart')).flush(cart);
    await Promise.resolve();
    TestBed.tick();

    expect(service.totalQuantity()).toBe(3);
    expect(service.total()).toBe(70);
  });

  it('marca el producto como pendiente mientras dura la acción', () => {
    service.addToCart(1, 1);
    expect(service.isPending(1)).toBeTrue();

    http.expectOne(r => r.url.endsWith('/cart/add')).flush(null);
    expect(service.isPending(1)).toBeFalse();
  });
});
