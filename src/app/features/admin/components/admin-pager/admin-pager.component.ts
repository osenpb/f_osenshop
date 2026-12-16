import { ChangeDetectionStrategy, Component, computed, input, output, inject } from '@angular/core';
import { I18nService } from '../../../../core/i18n/i18n.service';

@Component({
  selector: 'app-admin-pager',
  template: `
    @if (totalPages() > 1) {
      <nav class="mt-6 flex items-center justify-between text-xs text-[var(--color-muted)]" [attr.aria-label]="t().admin.pager.label">
        <span>{{ t().admin.pager.summary(totalElements(), page() + 1, totalPages()) }}</span>
        <div class="flex gap-2">
          <button type="button" (click)="pageChange.emit(page() - 1)" [disabled]="!hasPrevious()"
                  class="rounded-lg border border-[var(--color-border)] px-4 py-2 hover:bg-[var(--color-canvas)] disabled:cursor-not-allowed disabled:opacity-40">
            {{ t().admin.pager.previous }}

          </button>
          <button type="button" (click)="pageChange.emit(page() + 1)" [disabled]="!hasNext()"
                  class="rounded-lg border border-[var(--color-border)] px-4 py-2 hover:bg-[var(--color-canvas)] disabled:cursor-not-allowed disabled:opacity-40">
            {{ t().admin.pager.next }}

          </button>
        </div>
      </nav>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminPagerComponent {
  protected readonly t = inject(I18nService).t;
  page = input.required<number>();
  totalPages = input.required<number>();
  totalElements = input.required<number>();
  pageChange = output<number>();

  hasPrevious = computed(() => this.page() > 0);
  hasNext = computed(() => this.page() + 1 < this.totalPages());
}
