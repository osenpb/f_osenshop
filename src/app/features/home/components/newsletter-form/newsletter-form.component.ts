import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { NotificationService } from '../../../../services/notification.service';

@Component({
  selector: 'app-home-newsletter-form',
  imports: [ReactiveFormsModule],
  templateUrl: './newsletter-form.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NewsletterFormComponent {

  private notifications = inject(NotificationService);

  email = new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] });

  // TODO: conectar con un endpoint de suscripción cuando exista en el backend
  subscribe() {
    if (this.email.invalid) {
      this.email.markAsTouched();
      return;
    }
    this.notifications.success('¡Gracias por suscribirte!');
    this.email.reset();
  }
}
