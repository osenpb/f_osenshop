import { provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { CartItemListComponent } from './cart-item-list.component';
import { CartService } from '../../../../services/cart.service';
import { CartItemResponse } from '../../../../interfaces/cart/cart-item-response.interface';

describe('CartItemListComponent', () => {
  const item = {
    id: 10,
    cartId: 1,
    quantity: 2,
    subtotal: 20,
    productResponse: { id: 3, name: 'JBL', price: 10, stock: 3, imageUrl: '', category: { id: 1, name: 'Audio' } },
  } as unknown as CartItemResponse;

  const cartService = {
    cartItems: signal([item]),
    isPending: () => false,
    updateQuantity: jasmine.createSpy('updateQuantity'),
    removeFromCart: jasmine.createSpy('removeFromCart'),
  };

  beforeEach(() => {
    cartService.updateQuantity.calls.reset();
    cartService.removeFromCart.calls.reset();
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection(), provideRouter([]), { provide: CartService, useValue: cartService }],
    });
  });

  it('sube y baja la cantidad dentro del stock', () => {
    const component = TestBed.createComponent(CartItemListComponent).componentInstance;

    component.changeQuantity(item, 1);
    component.changeQuantity(item, -1);

    expect(cartService.updateQuantity).toHaveBeenCalledWith(10, 3, 3);
    expect(cartService.updateQuantity).toHaveBeenCalledWith(10, 3, 1);
  });

  it('no permite superar el stock ni bajar de uno', () => {
    const component = TestBed.createComponent(CartItemListComponent).componentInstance;

    component.changeQuantity({ ...item, quantity: 3 }, 1);
    component.changeQuantity({ ...item, quantity: 1 }, -1);

    expect(cartService.updateQuantity).not.toHaveBeenCalled();
  });

  it('quita el ítem usando el id del ítem y el del producto', () => {
    const fixture = TestBed.createComponent(CartItemListComponent);
    fixture.detectChanges();

    (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>('button[aria-label^="Quitar"]')!.click();

    expect(cartService.removeFromCart).toHaveBeenCalledWith(10, 3);
  });
});
