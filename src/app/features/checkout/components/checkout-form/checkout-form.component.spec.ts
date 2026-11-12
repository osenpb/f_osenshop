import { provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { CheckoutComponent } from './checkout-form.component';
import { AuthService } from '../../../../services/auth.service';
import { CheckoutStateService } from '../../../../services/checkout-state.service';

describe('CheckoutComponent', () => {
  const checkoutState = {
    setCheckoutFormValid: jasmine.createSpy('setCheckoutFormValid'),
    setOrderForm: jasmine.createSpy('setOrderForm'),
    orderForm: () => null,
  };

  beforeEach(() => {
    checkoutState.setCheckoutFormValid.calls.reset();
    checkoutState.setOrderForm.calls.reset();
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        { provide: AuthService, useValue: { user: signal({ firstName: 'Ana', lastName: 'Pérez', email: 'ana@example.com' }) } },
        { provide: CheckoutStateService, useValue: checkoutState },
      ],
    });
  });

  it('empieza inválido porque la dirección es obligatoria', () => {
    TestBed.createComponent(CheckoutComponent);
    expect(checkoutState.setCheckoutFormValid).toHaveBeenCalledWith(false);
  });

  it('rechaza direcciones demasiado cortas y acepta una completa', () => {
    const component = TestBed.createComponent(CheckoutComponent).componentInstance;

    component.form.controls.shippingAddress.setValue('Av. 1');
    expect(checkoutState.setCheckoutFormValid).toHaveBeenCalledWith(false);

    component.form.patchValue({
      shippingAddress: 'Av. Siempre Viva 742, Springfield',
      contactPhone: '987654321',
      documentType: 'DNI',
      documentNumber: '12345678',
      notificationEmail: 'ana@example.com',
    });
    expect(checkoutState.setCheckoutFormValid).toHaveBeenCalledWith(true);
    expect(checkoutState.setOrderForm).toHaveBeenCalledWith(
      jasmine.objectContaining({ shippingAddress: 'Av. Siempre Viva 742, Springfield' })
    );
  });
});
