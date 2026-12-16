import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../../../services/auth.service';
import { Router, RouterLink } from '@angular/router';
import { FormUtils } from '../../../../helpers/utils';
import { NotificationService } from '../../../../services/notification.service';
import { I18nService } from '../../../../core/i18n/i18n.service';

@Component({
  selector: 'app-register-page.component',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './register-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RegisterPageComponent {
  protected readonly t = inject(I18nService).t;

  private fb = inject(FormBuilder)
  private authService = inject(AuthService);
  private router = inject(Router);
  private notifications = inject(NotificationService);

  loading = signal(false);
  errorMessage = signal('');

  formUtils = FormUtils;

  form = this.fb.nonNullable.group({
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
  });

  onSubmit() {
    if (this.form.invalid) return;

    this.loading.set(true);
    this.errorMessage.set('');

    this.authService.register(this.form.getRawValue()).subscribe({
      next: () => {
        this.loading.set(false);
        this.notifications.success(this.t().auth.created);
        this.router.navigate(['/auth/login']);
      },
      error: (err: Error) => {
        this.loading.set(false);
        this.errorMessage.set(err.message);
      }
    });
  }


}
