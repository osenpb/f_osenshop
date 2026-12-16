import { ChangeDetectionStrategy, Component, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { ProductService } from '../../../../services/product.service';
import { I18nService } from '../../../../core/i18n/i18n.service';

@Component({
  selector: 'app-product-search-by-word',
  imports: [ReactiveFormsModule],
  template: `
    <form role="search" class="relative" (submit)="$event.preventDefault()">
      <label for="catalog-search" class="sr-only">{{ t().filters.searchLabel }}</label>
      <i class="pi pi-search absolute left-4 top-1/2 -translate-y-1/2 text-[var(--color-muted)]"></i>
      <input
        id="catalog-search"
        type="search"
        [formControl]="term"
        [placeholder]="t().filters.searchPlaceholder"
        class="w-full rounded-[var(--radius)] border border-[var(--color-border)] bg-white py-2.5 pl-11 pr-4 text-sm
               shadow-[var(--shadow-sm)] placeholder:text-[var(--color-muted)] focus:border-[var(--color-primary)]
               focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20 transition"
      />
    </form>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SearchByWordComponent {
  protected readonly t = inject(I18nService).t;

  private productService = inject(ProductService);

  term = new FormControl(this.productService.search() ?? '', { nonNullable: true });

  constructor() {
    this.term.valueChanges
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntilDestroyed(inject(DestroyRef)))
      .subscribe(value => this.productService.setSearch(value));
  }
}
