import { ChangeDetectionStrategy, Component, computed, effect, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { CategoryService } from '../../../../services/category.service';
import { ProductService } from '../../../../services/product.service';
import { CategoryResponse } from '../../../product/interfaces/category-response.interface';

/** Sidebar de filtros del catálogo (estilo "widgets" de WordPress): categorías y rango de precio. */
@Component({
  selector: 'app-category-list',
  imports: [],
  templateUrl: './category-list.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CategoryListComponent {

  private categoryService = inject(CategoryService);
  private productService = inject(ProductService);

  categoriesResource = rxResource<CategoryResponse[], void>({
    stream: () => this.categoryService.getAllCategories(),
  });

  categories = computed(() => this.categoriesResource.value() ?? []);
  selectedCategoryId = this.productService.categoryId;
  hasActiveFilters = this.productService.hasActiveFilters;

  minPrice = signal<string>('');
  maxPrice = signal<string>('');

  constructor() {
    // Mantiene los inputs sincronizados cuando los filtros se limpian desde otro lugar
    effect(() => {
      const min = this.productService.minPrice();
      const max = this.productService.maxPrice();
      this.minPrice.set(min === null ? '' : String(min));
      this.maxPrice.set(max === null ? '' : String(max));
    });
  }

  selectCategory(id: number | null) {
    this.productService.setCategory(id);
  }

  applyPrice() {
    const min = this.toNumber(this.minPrice());
    const max = this.toNumber(this.maxPrice());
    // Si el rango viene invertido lo corregimos en lugar de devolver una lista vacía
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
