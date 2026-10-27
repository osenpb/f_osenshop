import { Injectable, signal, computed, inject } from '@angular/core';
import { CartService } from './cart.service';
import { PaymentService } from './payment.service';
import { MercadoPagoPaymentRequest } from '../interfaces/payment/payment-request.interface';
import { CheckoutRequest } from '../interfaces/checkout/checkout-request.interface';
import { OrderFormRequest } from '../interfaces/order/order-form-request.interface';
import { LoggingService } from './logging.service';
import { NotificationService } from './notification.service';

@Injectable({ providedIn: 'root' })
export class CheckoutStateService {

  private cartService = inject(CartService);
  private paymentService = inject(PaymentService);
  private loggingService = inject(LoggingService);
  private notifications = inject(NotificationService);

  shippingAddress = signal<string>('');
  showSuccessModal = signal<boolean>(false);
  isSubmitting = signal<boolean>(false);

  checkoutFormValid = signal<boolean>(false);
  paymentFormValid = signal<boolean>(false);

  isFormValid = computed(() => this.checkoutFormValid() && this.paymentFormValid());

  setShippingAddress(address: string) {
    this.shippingAddress.set(address);
  }

  setCheckoutFormValid(isValid: boolean) {
    this.checkoutFormValid.set(isValid);
  }

  setPaymentFormValid(isValid: boolean) {
    this.paymentFormValid.set(isValid);
  }

  onPaymentSuccess() {
    this.showSuccessModal.set(true);
    this.isSubmitting.set(false);
  }

  createOrderAndPay(paymentRequest: MercadoPagoPaymentRequest, onComplete?: () => void) {
    const orderRequest: OrderFormRequest = {
      shippingAddress: this.shippingAddress()
    };

    const checkoutRequest: CheckoutRequest = {
      payment: paymentRequest,
      order: orderRequest
    };

    this.paymentService.processPayment(checkoutRequest)
      .subscribe({
        next: (res) => {
          this.loggingService.info('Pago confirmado', 'CheckoutStateService');
          this.cartService.cartResource.reload();
          this.onPaymentSuccess();
          if (onComplete) onComplete();
        },
        error: (err) => {
          this.loggingService.error('Payment error', err, 'CheckoutStateService');
          this.cartService.cartResource.reload();
          this.notifications.error(err?.error?.message ?? 'No se pudo procesar el pago. Inténtalo nuevamente.');
          if (onComplete) onComplete();
        }
      });
  }
}
