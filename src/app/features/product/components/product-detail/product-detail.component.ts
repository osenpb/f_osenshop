import { ActivatedRoute, RouterLink } from '@angular/router';
import { ChangeDetectionStrategy, Component, inject, signal, computed } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { rxResource } from '@angular/core/rxjs-interop';
import { EMPTY } from 'rxjs';
import { ProductResponse } from '../../interfaces/product-response.interface';
import { ProductService } from '../../../../services/product.service';
import { AuthService } from '../../../../services/auth.service';
import { CartService } from '../../../../services/cart.service';
import { ImageSrcsetPipe } from '../../../../core/pipes/image-srcset.pipe';
import { I18nService } from '../../../../core/i18n/i18n.service';


@Component({
  selector: 'app-home-product-detail',
  imports: [ImageSrcsetPipe, DecimalPipe, RouterLink],
  templateUrl: './product-detail.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductDetailComponent {
  protected readonly catalog = inject(I18nService).catalog;
  protected readonly t = inject(I18nService).t;

  private productService = inject(ProductService);
  private authService = inject(AuthService);
  private route = inject(ActivatedRoute);
  private cartService = inject(CartService);

  quantity = signal(1);

  productId = computed(() => Number(this.route.snapshot.paramMap.get('id')));

  productResource = rxResource<ProductResponse, void>({
    stream: () => {
      const id = this.productId();
      // Si el ID es inválido, no hacer la petición
      if (!id || id <= 0 || isNaN(id)) {
        return EMPTY;
      }
      return this.productService.getProductById(id);
    }
  });

  product = computed(() => this.productResource.value());
  error = computed(() => this.productResource.error());
  isLoading = computed(() => this.productResource.isLoading());
  isAuthenticated = this.authService.isAuthenticated;

  productQuantityInCart = computed(() => {
    const product = this.product();
    if (!product) return 0;
    return this.cartService.cartItems().find(i => i.productResponse.id === product.id)?.quantity ?? 0;
  });

  remainingStock = computed(() => {
    const product = this.product();
    return product ? Math.max(0, product.stock - this.productQuantityInCart()) : 0;
  });

  canAddSelectedQuantity = computed(() => this.remainingStock() >= this.quantity() && this.quantity() >= 1);

  isAddingToCart = computed(() => {
    const product = this.product();
    return !!product && this.cartService.isPending(product.id);
  });

  addToCart() {
    const product = this.product();
    if (!product || this.isAddingToCart() || !this.canAddSelectedQuantity()) return;

    this.cartService.addToCart(product.id, this.quantity(), this.t().product.added(this.catalog(product.name)));
    this.quantity.set(1);
  }

  increase() {
    this.quantity.set(this.clampQuantity(this.quantity() + 1));
  }

  decrease() {
    this.quantity.set(this.clampQuantity(this.quantity() - 1));
  }

  setQuantity(value: number) {
    this.quantity.set(this.clampQuantity(Number.isFinite(value) ? value : 1));
  }

  private clampQuantity(value: number) {
    return Math.min(Math.max(1, value), Math.max(1, this.remainingStock()));
  }
}
