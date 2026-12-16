import { ChangeDetectionStrategy, Component, inject, OnInit, OnDestroy, DestroyRef, signal, Output, EventEmitter } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MercadoPagoInstance, CardFormInstance, CardFormData } from '../../../interfaces/payment/mercadopago.interfaces';
import { MercadoPagoPaymentRequest } from '../../../interfaces/payment/payment-request.interface';
import { PaymentService } from '../../../services/payment.service';
import { CheckoutStateService } from '../../../services/checkout-state.service';
import { CartService } from '../../../services/cart.service';
import { LoggingService } from '../../../services/logging.service';
import { environment } from '../../../../environments/environment';
import { MercadoPagoLoaderService } from '../../../services/mercadopago-loader.service';
import { I18nService } from '../../../core/i18n/i18n.service';


declare const MercadoPago: { new(publicKey: string, options: { locale: string }): MercadoPagoInstance; };

@Component({
  selector: 'app-payment',
  standalone: true,
  imports: [],
  templateUrl: './payment.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PaymentComponent implements OnInit, OnDestroy {
  private readonly i18n = inject(I18nService);
  protected readonly t = this.i18n.t;
  @Output() ready = new EventEmitter<void>();

  private mp!: MercadoPagoInstance;
  private cardForm!: CardFormInstance;
  private paymentService = inject(PaymentService);
  private destroyRef = inject(DestroyRef);
  private checkoutState = inject(CheckoutStateService);
  private cartService = inject(CartService);
  private loggingService = inject(LoggingService);
  private mpLoader = inject(MercadoPagoLoaderService);

  isFormReady = signal<boolean>(false);
  isSubmitting = signal<boolean>(false);
  showSuccessModal = () => this.checkoutState.showSuccessModal();

  submitPayment() {
    const form = document.getElementById('form-checkout') as HTMLFormElement;
    if (form) {
      this.cardForm.submit();
    }
  }

  async ngOnInit(): Promise<void> {
    try {
      await this.mpLoader.load();
    } catch (error) {
      this.loggingService.error('No se pudo cargar Mercado Pago', error, 'PaymentComponent');
      return;
    }

    this.mp = new MercadoPago(environment.mercadoPagoPublicKey, { locale: this.i18n.locale() });

    this.cardForm = this.mp.cardForm({
      amount: this.cartService.total().toFixed(2),
      iframe: true,
      form: {
        id: "form-checkout",
        cardNumber: { id: "form-checkout__cardNumber", placeholder: this.t().payment.cardNumber },
        expirationDate: { id: "form-checkout__expirationDate", placeholder: "MM/YY" },
        securityCode: { id: "form-checkout__securityCode", placeholder: "CVV" },
        cardholderName: { id: "form-checkout__cardholderName", placeholder: this.t().payment.nameOnCard },
        issuer: { id: "form-checkout__issuer" },
        installments: { id: "form-checkout__installments" },
        identificationType: { id: "form-checkout__identificationType" },
        identificationNumber: { id: "form-checkout__identificationNumber", placeholder: "DNI" },
        cardholderEmail: { id: "form-checkout__cardholderEmail", placeholder: "Email" },
      },
      callbacks: {
        onFormMounted: (error: Error | null) => {
          if (error) this.loggingService.error("Form mount error", error, 'PaymentComponent');
          else {
            this.loggingService.info("Form mounted correctly", 'PaymentComponent');
            this.isFormReady.set(true);
            this.checkoutState.setPaymentFormValid(true);
            this.ready.emit();
          }
        },
        onSubmit: async (event: Event) => {
          event.preventDefault();
          this.isSubmitting.set(true);

          try {
            const data = this.cardForm.getCardFormData();

            if (!data.token) {
              throw new Error("Token no generado");
            }

            this.checkoutState.createOrderAndPay({
              token: data.token,
              payment_method_id: data.paymentMethodId,
              issuer_id: data.issuerId,
              transaction_amount: this.cartService.total(),
              installments: Number(data.installments ?? 1),
              description: this.t().payment.purchaseDescription,
              payer: { email: data.cardholderEmail }
            }, () => this.isSubmitting.set(false));

          } catch (error) {
            this.loggingService.error("Payment error", error, 'PaymentComponent');
            this.isSubmitting.set(false);
          }
        },
        onFetching: (resource: string) => this.loggingService.debug(`Fetching: ${resource}`, 'PaymentComponent')
      }
    });
  }

  ngOnDestroy(): void {
    if (this.cardForm) {
      this.cardForm.unmount();
    }
  }
}
