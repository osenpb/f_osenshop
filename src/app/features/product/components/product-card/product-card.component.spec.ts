import { provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ProductCardComponent } from './product-card.component';
import { ProductResponse } from '../../interfaces/product-response.interface';
import { AuthService } from '../../../../services/auth.service';
import { CartService } from '../../../../services/cart.service';

describe('ProductCardComponent', () => {
  const authenticated = signal(false);
  const cartService = {
    addToCart: jasmine.createSpy('addToCart'),
    isPending: () => false,
  };

  const product: ProductResponse = {
    id: 5,
    name: 'Teclado Keychron',
    description: 'Inalámbrico',
    price: 459,
    stock: 4,
    imageUrl: 'https://example.com/k.png',
    category: { id: 1, name: 'Teclados' },
    isActive: true,
  };

  function render(overrides: Partial<ProductResponse> = {}): ComponentFixture<ProductCardComponent> {
    const fixture = TestBed.createComponent(ProductCardComponent);
    fixture.componentRef.setInput('product', { ...product, ...overrides });
    fixture.detectChanges();
    return fixture;
  }

  beforeEach(() => {
    authenticated.set(false);
    cartService.addToCart.calls.reset();
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        { provide: AuthService, useValue: { isAuthenticated: authenticated } },
        { provide: CartService, useValue: cartService },
      ],
    });
  });

  it('muestra nombre, categoría y precio formateado', () => {
    const text = (render().nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('Teclado Keychron');
    expect(text).toContain('Teclados');
    expect(text).toContain('S/ 459.00');
  });

  it('invita a iniciar sesión cuando no hay sesión', () => {
    const element = render().nativeElement as HTMLElement;
    expect(element.querySelector('button')).toBeNull();
    expect(element.querySelector('a[href="/auth/login"]')).not.toBeNull();
  });

  it('agrega una unidad al carrito con sesión iniciada', () => {
    authenticated.set(true);
    const fixture = render();
    (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>('button')!.click();
    expect(cartService.addToCart).toHaveBeenCalledWith(5, 1, 'Teclado Keychron agregado al carrito');
  });

  it('marca el producto agotado y no ofrece comprarlo', () => {
    authenticated.set(true);
    const element = render({ stock: 0 }).nativeElement as HTMLElement;
    expect(element.textContent).toContain('Agotado');
    expect(element.querySelector('button')).toBeNull();
  });
});
