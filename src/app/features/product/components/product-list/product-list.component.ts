import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';

import { ProductCardComponent } from '../product-card/product-card.component';
import { ProductService } from '../../../../services/product.service';
import { smoothScrollToElement } from '../../../../shared/utils/smooth-scroll';
import { I18nService } from '../../../../core/i18n/i18n.service';

@Component({
  selector: 'app-home-product-list',
  imports: [ProductCardComponent],
  templateUrl: './product-list.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductListComponent {
  protected readonly t = inject(I18nService).t;

  private productService = inject(ProductService);

  readonly skeletons = Array.from({ length: 6 }, (_, i) => i);

  page = this.productService.page;
  products = this.productService.products;
  isLoading = this.productService.isLoading;
  error = this.productService.error;
  pageInfo = this.productService.pageInfo;
  emptySearchMessage = this.productService.emptySearchMessage;

  pageItems = computed<(number | null)[]>(() => {
    const total = this.pageInfo().totalPages;
    const current = this.page();
    const pages = new Set<number>([0, total - 1, current - 1, current, current + 1]);
    const sorted = [...pages].filter(p => p >= 0 && p < total).sort((a, b) => a - b);

    const items: (number | null)[] = [];
    sorted.forEach((p, i) => {
      if (i > 0 && p - sorted[i - 1] > 1) items.push(null);
      items.push(p);
    });
    return items;
  });

  prevPage() {
    if (this.page() > 0) this.goTo(this.page() - 1);
  }

  nextPage() {
    if (this.page() + 1 < this.pageInfo().totalPages) this.goTo(this.page() + 1);
  }

  goTo(page: number) {
    this.page.set(page);
  }

  scrollToCatalogStart() {
    const catalog = document.getElementById('catalogo');
    if (catalog) smoothScrollToElement(catalog);
  }

  clearFilters() {
    this.productService.clearFilters();
  }
}
