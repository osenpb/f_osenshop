import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CheckoutComponent } from "../../components/checkout-form/checkout-form.component";
import { CheckoutStateService } from '../../../../services/checkout-state.service';

@Component({
  selector: 'app-checkout-form-page.component',
  imports: [CheckoutComponent, RouterLink],
  templateUrl: './checkout-form-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CheckoutFormPageComponent {

  checkoutState = inject(CheckoutStateService);
  private router = inject(Router);

  onContinueToPayment() {
    this.router.navigate(['/checkout/payment']);
  }

}
