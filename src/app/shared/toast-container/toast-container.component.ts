import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { NotificationService } from '../../services/notification.service';
import { I18nService } from '../../core/i18n/i18n.service';

@Component({
  selector: 'app-toast-container',
  template: `
    <div class="fixed right-4 top-4 z-[100] flex w-[min(24rem,calc(100vw-2rem))] flex-col gap-2"
         role="region" [attr.aria-label]="t().toast.region" aria-live="polite">
      @for (toast of notifications.toasts(); track toast.id) {
        <div
          class="toast flex items-start gap-3 rounded-[var(--radius)] border bg-white px-4 py-3 shadow-[var(--shadow-md)]"
          [class.border-l-4]="true"
          [style.border-left-color]="
            toast.kind === 'success' ? 'var(--color-success)' :
            toast.kind === 'error' ? 'var(--color-danger)' : 'var(--color-primary)'"
          [attr.role]="toast.kind === 'error' ? 'alert' : 'status'"
        >
          <span class="flex-1 text-sm text-[var(--color-text)]">{{ toast.message }}</span>
          <button type="button" (click)="notifications.dismiss(toast.id)"
                  class="text-[var(--color-muted)] hover:text-[var(--color-text)] cursor-pointer"
                  [attr.aria-label]="t().toast.close">✕</button>
        </div>
      }
    </div>
  `,
  styles: `
    .toast { animation: toast-in 180ms ease-out; }
    @keyframes toast-in {
      from { opacity: 0; transform: translateY(-8px); }
      to { opacity: 1; transform: none; }
    }
    @media (prefers-reduced-motion: reduce) { .toast { animation: none; } }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ToastContainerComponent {
  protected readonly t = inject(I18nService).t;
  protected readonly notifications = inject(NotificationService);
}
