import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CartService } from '../../../../services/cart.service';
import { CartItemResponse } from '../../../../interfaces/cart/cart-item-response.interface';
import { ImageSrcsetPipe } from '../../../../core/pipes/image-srcset.pipe';
import { I18nService } from '../../../../core/i18n/i18n.service';


@Component({
  selector: 'app-cart-item-list',
  imports: [ImageSrcsetPipe, DecimalPipe, RouterLink],
  templateUrl: './cart-item-list.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CartItemListComponent {
  protected readonly catalog = inject(I18nService).catalog;
  protected readonly t = inject(I18nService).t;

  cartService = inject(CartService);

  cartItems = this.cartService.cartItems;

  removeFromCart(item: CartItemResponse) {
    this.cartService.removeFromCart(item.id, item.productResponse.id);
  }

  changeQuantity(item: CartItemResponse, delta: number) {
    const quantity = item.quantity + delta;
    if (quantity < 1 || quantity > item.productResponse.stock) return;
    this.cartService.updateQuantity(item.id, item.productResponse.id, quantity);
  }
}
