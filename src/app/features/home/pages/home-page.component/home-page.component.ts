import { ChangeDetectionStrategy, Component, inject } from '@angular/core';

import { CategoryTilesComponent } from "../../components/category-tiles/category-tiles.component";
import { CategoryListComponent } from "../../components/category-list/category-list.component";
import { ImageHeaderComponent } from "../../layout/image-header/image-header.component";
import { ProductListComponent } from '../../../product/components/product-list/product-list.component';
import { SearchByWordComponent } from "../../../product/components/search-by-word/search-by-word.component";
import { ProductService, ProductSort } from '../../../../services/product.service';
import { I18nService } from '../../../../core/i18n/i18n.service';


@Component({
  selector: 'app-home-page',
  imports: [ProductListComponent, CategoryListComponent, CategoryTilesComponent, ImageHeaderComponent, SearchByWordComponent],
  templateUrl: './home-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomePageComponent {
  protected readonly t = inject(I18nService).t;

  private productService = inject(ProductService);

  sort = this.productService.sort;
  totalElements = () => this.productService.pageInfo().totalElements;

  readonly sortOptions: { value: ProductSort; key: 'newest' | 'priceAsc' | 'priceDesc' | 'name' }[] = [
    { value: 'id,desc', key: 'newest' },
    { value: 'price,asc', key: 'priceAsc' },
    { value: 'price,desc', key: 'priceDesc' },
    { value: 'name,asc', key: 'name' },
  ];

  onSortChange(value: ProductSort) {
    this.productService.setSort(value);
  }
}
