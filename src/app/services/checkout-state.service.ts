import { Injectable, signal, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { CartService } from './cart.service';
import { PaymentService } from './payment.service';
import { MercadoPagoPaymentRequest } from '../interfaces/payment/payment-request.interface';
import { CheckoutRequest } from '../interfaces/checkout/checkout-request.interface';
import { OrderFormRequest } from '../interfaces/order/order-form-request.interface';
import { LoggingService } from './logging.service';
import { NotificationService } from './notification.service';
import { I18nService } from '../core/i18n/i18n.service';

@Injectable({ providedIn: 'root' })
export class CheckoutStateService {
  private readonly i18n = inject(I18nService);

  private cartService = inject(CartService);
  private paymentService = inject(PaymentService);
  private loggingService = inject(LoggingService);
  private notifications = inject(NotificationService);
  private router = inject(Router);

  orderForm = signal<OrderFormRequest | null>(null);
  showSuccessModal = signal<boolean>(false);
  isSubmitting = signal<boolean>(false);

  checkoutFormValid = signal<boolean>(false);
  paymentFormValid = signal<boolean>(false);

  isFormValid = computed(() => this.checkoutFormValid() && this.paymentFormValid());

  setOrderForm(form: OrderFormRequest) {
    this.orderForm.set(form);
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
    const orderRequest = this.orderForm();
    if (!orderRequest) {
      this.router.navigate(['/checkout']);
      if (onComplete) onComplete();
      return;
    }

    const checkoutRequest: CheckoutRequest = {
      payment: paymentRequest,
      order: orderRequest
    };

    this.paymentService.processPayment(checkoutRequest)
      .subscribe({
        next: (order) => {
          this.cartService.cartResource.reload();
          if (order.status === 'PAID') {
            this.loggingService.info('Pago confirmado', 'CheckoutStateService');
            this.onPaymentSuccess();
          } else {
            this.notifications.info(this.i18n.t().checkout.underReview);
            this.router.navigate(['/order']);
          }
          if (onComplete) onComplete();
        },
        error: (err) => {
          this.loggingService.error('Payment error', err, 'CheckoutStateService');
          this.cartService.cartResource.reload();
          this.notifications.error(this.i18n.serverMessage(err?.error?.message, this.i18n.t().checkout.paymentError));
          if (onComplete) onComplete();
        }
      });
  }
}
