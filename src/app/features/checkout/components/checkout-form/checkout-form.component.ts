import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../../../services/auth.service';
import { CheckoutStateService } from '../../../../services/checkout-state.service';


@Component({
  selector: 'app-checkout-form',
  imports: [ReactiveFormsModule],
  templateUrl: './checkout-form.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CheckoutComponent {

  private authService = inject(AuthService);
  private fb = inject(FormBuilder);
  readonly user = this.authService.user;
  private checkoutState = inject(CheckoutStateService);

  readonly form = this.fb.nonNullable.group({
    shippingAddress: ['', [Validators.required, Validators.minLength(10)]]
  });

  constructor() {

    this.checkoutState.setCheckoutFormValid(this.form.valid);

    this.form.statusChanges
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.checkoutState.setCheckoutFormValid(this.form.valid));

    this.form.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe(value => {
        if (value.shippingAddress) {
          this.checkoutState.setShippingAddress(value.shippingAddress);
        }
      });
  }
}
