import { ChangeDetectionStrategy, Component, OnDestroy, OnInit, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CheckoutStateService } from '../../../../services/checkout-state.service';
import { I18nService } from '../../../../core/i18n/i18n.service';

@Component({
  selector: 'app-order-success-modal',
  imports: [RouterLink],
  styles: [
    `
    @keyframes progress-bar {
      0% { width: 0%; }
      100% { width: 100%; }
    }

    .animate-progress-bar {
      animation: progress-bar 4s linear forwards;
    }

    .animate-in {
      animation: fadeInZoom 0.6s ease-out forwards;
    }

    @keyframes fadeInZoom {
      from {
        opacity: 0;
        transform: scale(0.95) translateY(10px);
      }
      to {
        opacity: 1;
        transform: scale(1) translateY(0);
      }
    }


    body.modal-open {
      overflow: hidden;
    }
    `
  ],
  templateUrl: './success-modal-order.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SuccessModalOrderComponent implements OnInit, OnDestroy {
  protected readonly t = inject(I18nService).t;

  private router = inject(Router);
  private checkoutState = inject(CheckoutStateService);
  private redirectTimer?: ReturnType<typeof setTimeout>;

  ngOnInit() {
    this.redirectTimer = setTimeout(() => {
      this.checkoutState.showSuccessModal.set(false);
      this.router.navigate(['/home/index']);
    }, 4000);
  }

  ngOnDestroy() {
    clearTimeout(this.redirectTimer);
  }

}
