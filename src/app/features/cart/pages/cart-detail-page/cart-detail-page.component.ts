
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';

import { ActivatedRoute, Router, RouterLink } from "@angular/router";
import { CartItemListComponent } from "../../components/cart-item-list/cart-item-list.component";
import { CartSummaryComponent } from "../../components/cart-summary/cart-summary.component";
import { CartService } from '../../../../services/cart.service';
import { I18nService } from '../../../../core/i18n/i18n.service';

@Component({
  selector: 'app-cart-detail-page',
  imports: [CartItemListComponent, CartSummaryComponent, RouterLink],
  templateUrl: './cart-detail-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CartDetailPageComponent {
  protected readonly t = inject(I18nService).t;

  cartService = inject(CartService);
  router = inject(Router);
  route = inject(ActivatedRoute);

  readonly cartItems = this.cartService.cartItems;
  readonly error = this.cartService.error;
  readonly isLoading = this.cartService.isLoading;



}
