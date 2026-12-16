import { ChangeDetectionStrategy, Component, effect, inject, signal } from '@angular/core';
import { ProductService } from '../../../../services/product.service';
import { I18nService } from '../../../../core/i18n/i18n.service';

@Component({
  selector: 'app-category-list',
  imports: [],
  templateUrl: './category-list.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CategoryListComponent {
  protected readonly t = inject(I18nService).t;

  private productService = inject(ProductService);

  hasActiveFilters = this.productService.hasActiveFilters;

  minPrice = signal<string>('');
  maxPrice = signal<string>('');

  constructor() {
    effect(() => {
      const min = this.productService.minPrice();
      const max = this.productService.maxPrice();
      this.minPrice.set(min === null ? '' : String(min));
      this.maxPrice.set(max === null ? '' : String(max));
    });
  }

  applyPrice() {
    const min = this.toNumber(this.minPrice());
    const max = this.toNumber(this.maxPrice());
    const [from, to] = min !== null && max !== null && min > max ? [max, min] : [min, max];
    this.productService.setPriceRange(from, to);
  }

  clearAll() {
    this.productService.clearFilters();
  }

  private toNumber(value: string): number | null {
    const parsed = value.trim() === '' ? NaN : Number(value);
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
  }
}
