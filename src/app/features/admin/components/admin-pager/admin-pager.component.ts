import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';

@Component({
  selector: 'app-admin-pager',
  template: `
    @if (totalPages() > 1) {
      <nav class="mt-6 flex items-center justify-between text-xs text-zinc-400" aria-label="Paginación">
        <span>{{ totalElements() }} registros · página {{ page() + 1 }} de {{ totalPages() }}</span>
        <div class="flex gap-2">
          <button type="button" (click)="pageChange.emit(page() - 1)" [disabled]="!hasPrevious()"
                  class="rounded-lg border border-zinc-700 px-4 py-2 hover:bg-zinc-900 disabled:cursor-not-allowed disabled:opacity-40">
            Anterior
          </button>
          <button type="button" (click)="pageChange.emit(page() + 1)" [disabled]="!hasNext()"
                  class="rounded-lg border border-zinc-700 px-4 py-2 hover:bg-zinc-900 disabled:cursor-not-allowed disabled:opacity-40">
            Siguiente
          </button>
        </div>
      </nav>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminPagerComponent {
  page = input.required<number>();
  totalPages = input.required<number>();
  totalElements = input.required<number>();
  pageChange = output<number>();

  hasPrevious = computed(() => this.page() > 0);
  hasNext = computed(() => this.page() + 1 < this.totalPages());
}
