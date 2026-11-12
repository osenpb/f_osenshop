import { ChangeDetectionStrategy, Component, inject } from '@angular/core';

import { CategoryTilesComponent } from "../../components/category-tiles/category-tiles.component";
import { CategoryListComponent } from "../../components/category-list/category-list.component";
import { NewsletterFormComponent } from "../../components/newsletter-form/newsletter-form.component";
import { ImageHeaderComponent } from "../../layout/image-header/image-header.component";
import { ProductListComponent } from '../../../product/components/product-list/product-list.component';
import { SearchByWordComponent } from "../../../product/components/search-by-word/search-by-word.component";
import { ProductService, ProductSort } from '../../../../services/product.service';


@Component({
  selector: 'app-home-page',
  imports: [ProductListComponent, CategoryListComponent, CategoryTilesComponent, NewsletterFormComponent, ImageHeaderComponent, SearchByWordComponent],
  templateUrl: './home-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomePageComponent {

  private productService = inject(ProductService);

  sort = this.productService.sort;
  totalElements = () => this.productService.pageInfo().totalElements;

  readonly sortOptions: { value: ProductSort; label: string }[] = [
    { value: 'id,desc', label: 'Más recientes' },
    { value: 'price,asc', label: 'Precio: menor a mayor' },
    { value: 'price,desc', label: 'Precio: mayor a menor' },
    { value: 'name,asc', label: 'Nombre (A-Z)' },
  ];

  onSortChange(value: ProductSort) {
    this.productService.setSort(value);
  }
}
