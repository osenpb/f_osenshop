import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ProductResponse } from '../../interfaces/product-response.interface';
import { AuthService } from '../../../../services/auth.service';
import { CartService } from '../../../../services/cart.service';
import { ImageSrcsetPipe } from '../../../../core/pipes/image-srcset.pipe';
import { I18nService } from '../../../../core/i18n/i18n.service';


@Component({
  selector: 'app-product-card',
  imports: [ImageSrcsetPipe, DecimalPipe, RouterLink],
  templateUrl: './product-card.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductCardComponent {
  protected readonly catalog = inject(I18nService).catalog;
  protected readonly t = inject(I18nService).t;

  private authService = inject(AuthService);
  private cartService = inject(CartService);

  product = input.required<ProductResponse>();

  isAuthenticated = this.authService.isAuthenticated;
  outOfStock = computed(() => this.product().stock <= 0);
  isAdding = computed(() => this.cartService.isPending(this.product().id));

  addToCart() {
    this.cartService.addToCart(this.product().id, 1, this.t().product.added(this.catalog(this.product().name)));
  }
}
