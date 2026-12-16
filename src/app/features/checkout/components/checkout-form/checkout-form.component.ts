import { ChangeDetectionStrategy, Component, effect, inject, untracked } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { AuthService } from '../../../../services/auth.service';
import { CheckoutStateService } from '../../../../services/checkout-state.service';
import { DOCUMENT_TYPES, DocumentType, OrderFormRequest } from '../../../../interfaces/order/order-form-request.interface';
import { I18nService } from '../../../../core/i18n/i18n.service';

function documentNumberValidator(control: AbstractControl): ValidationErrors | null {
  const type = control.parent?.get('documentType')?.value as DocumentType | undefined;
  const value = String(control.value ?? '').trim();
  if (!value) return null;
  if (type === 'DNI') return /^[0-9]{8}$/.test(value) ? null : { dni: true };
  return /^[A-Za-z0-9]{6,12}$/.test(value) ? null : { document: true };
}

@Component({
  selector: 'app-checkout-form',
  imports: [ReactiveFormsModule],
  templateUrl: './checkout-form.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CheckoutComponent {
  protected readonly t = inject(I18nService).t;

  private authService = inject(AuthService);
  private fb = inject(FormBuilder);
  readonly user = this.authService.user;
  private checkoutState = inject(CheckoutStateService);

  readonly documentTypes = DOCUMENT_TYPES;
  

  private saved = this.checkoutState.orderForm();

  readonly form = this.fb.nonNullable.group({
    contactPhone: [this.saved?.contactPhone ?? '', [Validators.required, Validators.pattern(/^\+?[0-9 ]{7,15}$/)]],
    documentType: [this.saved?.documentType ?? ('DNI' as DocumentType), [Validators.required]],
    documentNumber: [this.saved?.documentNumber ?? '', [Validators.required, documentNumberValidator]],
    notificationEmail: [this.saved?.notificationEmail ?? '', [Validators.required, Validators.email, Validators.maxLength(120)]],
    shippingAddress: [this.saved?.shippingAddress ?? '', [Validators.required, Validators.minLength(10), Validators.maxLength(300)]],
  });

  constructor() {
    effect(() => {
      const email = this.user()?.email;
      if (!email) return;
      untracked(() => {
        const control = this.form.controls.notificationEmail;
        if (!control.value) control.setValue(email);
      });
    });

    this.form.controls.documentType.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.form.controls.documentNumber.updateValueAndValidity());

    this.sync();

    this.form.statusChanges
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.sync());

    this.form.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.sync());
  }

  showError(name: keyof typeof this.form.controls) {
    const control = this.form.controls[name];
    return control.touched && control.invalid;
  }

  private sync() {
    this.checkoutState.setCheckoutFormValid(this.form.valid);
    this.checkoutState.setOrderForm(this.form.getRawValue() as OrderFormRequest);
  }
}
