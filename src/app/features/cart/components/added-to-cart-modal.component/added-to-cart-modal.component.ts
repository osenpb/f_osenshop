import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, inject } from '@angular/core';
import { ProductResponse } from '../../../product/interfaces/product-response.interface';
import { I18nService } from '../../../../core/i18n/i18n.service';

@Component({
  selector: 'app-added-to-cart-modal',
  imports: [DecimalPipe],
  templateUrl: './added-to-cart-modal.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AddedToCartModalComponent {
  protected readonly t = inject(I18nService).t;

  product = input.required<ProductResponse | null | undefined>();
  quantity = input.required<number>();

  close() {
throw new Error('Method not implemented.');
}
}
