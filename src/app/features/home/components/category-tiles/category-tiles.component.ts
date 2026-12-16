import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { CategoryService } from '../../../../services/category.service';
import { ProductService } from '../../../../services/product.service';
import { CategoryResponse } from '../../../product/interfaces/category-response.interface';
import { I18nService } from '../../../../core/i18n/i18n.service';

@Component({
  selector: 'app-category-tiles',
  templateUrl: './category-tiles.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CategoryTilesComponent {
  protected readonly catalog = inject(I18nService).catalog;
  protected readonly t = inject(I18nService).t;

  private categoryService = inject(CategoryService);
  private productService = inject(ProductService);

  categoriesResource = rxResource<CategoryResponse[], void>({
    stream: () => this.categoryService.getAllCategories(),
  });

  categories = computed(() => this.categoriesResource.value() ?? []);
  selectedCategoryId = this.productService.categoryId;

  select(id: number | null) {
    this.productService.setCategory(id);
  }
}
