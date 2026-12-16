import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CheckoutComponent } from "../../components/checkout-form/checkout-form.component";
import { CheckoutStateService } from '../../../../services/checkout-state.service';
import { I18nService } from '../../../../core/i18n/i18n.service';

@Component({
  selector: 'app-checkout-form-page.component',
  imports: [CheckoutComponent, RouterLink],
  templateUrl: './checkout-form-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CheckoutFormPageComponent {
  protected readonly t = inject(I18nService).t;

  checkoutState = inject(CheckoutStateService);
  private router = inject(Router);

  onContinueToPayment() {
    this.router.navigate(['/checkout/payment']);
  }

}
