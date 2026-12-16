
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CartService } from '../../../../services/cart.service';
import { I18nService } from '../../../../core/i18n/i18n.service';


@Component({
  selector: 'app-cart-summary',
  imports: [DecimalPipe, RouterLink],
  templateUrl: './cart-summary.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CartSummaryComponent {
  protected readonly t = inject(I18nService).t;

  cartService = inject(CartService);



}
