import { computed, inject, Injectable, signal } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { rxResource } from '@angular/core/rxjs-interop';
import { Observable, finalize, tap } from 'rxjs';

import { environment } from '../../environments/environment';
import { CartResponse } from '../interfaces/cart/cart-response.interface';
import { CartItemResponse } from '../interfaces/cart/cart-item-response.interface';
import { AuthService } from './auth.service';
import { NotificationService } from './notification.service';


@Injectable({ providedIn: 'root' })
export class CartService {

  private readonly baseUrl = `${environment.apiUrl}/cart`;
  private readonly http = inject(HttpClient);
  private readonly authService = inject(AuthService);
  private readonly notifications = inject(NotificationService);

  // === RESOURCE ===
  // Solo se consulta con sesión iniciada: evita un 401 (y un intento de refresh) a los visitantes.
  cartResource = rxResource<CartResponse | undefined, boolean | undefined>({
    params: () => (this.authService.isAuthenticated() ? true : undefined),
    stream: () => this.http.get<CartResponse>(this.baseUrl),
  });

  // === RESOURCE STATE HELPERS ===
  readonly isLoading = computed(() => this.cartResource.isLoading());
  readonly error = computed(() => this.cartResource.error());
  readonly cart = computed(() => this.cartResource.value());

  /** Ids de producto con una acción en curso (para deshabilitar botones y mostrar feedback). */
  private readonly _pendingProductIds = signal<ReadonlySet<number>>(new Set());
  readonly isMutating = computed(() => this._pendingProductIds().size > 0);

  isPending(productId: number): boolean {
    return this._pendingProductIds().has(productId);
  }

  // === DERIVED STATE ===
  readonly cartItems = computed<CartItemResponse[]>(() => {
    const cart = this.cart();
    // El backend responde [] cuando el usuario aún no tiene carrito
    return Array.isArray(cart) ? [] : (cart?.cartItemsResponse ?? []);
  });

  readonly total = computed(() =>
    this.cartItems().reduce((acc, item) => acc + item.productResponse.price * item.quantity, 0)
  );

  readonly totalQuantity = computed(() =>
    this.cartItems().reduce((acc, item) => acc + item.quantity, 0)
  );

  // === ACTIONS ===
  /** Elimina un ítem del carrito por el id del ítem (CartItem), no por el del producto. */
  removeFromCart(cartItemId: number, productId: number) {
    this.run(productId, this.http.delete(`${this.baseUrl}/remove/${cartItemId}`), 'No se pudo quitar el producto del carrito');
  }

  addToCart(productId: number, quantity: number, successMessage?: string) {
    this.run(
      productId,
      this.http.post(`${this.baseUrl}/add`, { productId, quantity }),
      'No se pudo agregar el producto al carrito',
      successMessage
    );
  }

  updateQuantity(cartItemId: number, productId: number, quantity: number) {
    this.run(
      productId,
      this.http.post(`${this.baseUrl}/update`, null, { params: { itemId: cartItemId, quantity } }),
      'No se pudo actualizar la cantidad'
    );
  }

  private run(productId: number, request: Observable<unknown>, errorMessage: string, successMessage?: string) {
    this.setPending(productId, true);
    request
      .pipe(
        tap({ error: (err: HttpErrorResponse) => this.notifications.error(err.error?.message ?? errorMessage) }),
        finalize(() => this.setPending(productId, false))
      )
      .subscribe({
        next: () => {
          if (successMessage) this.notifications.success(successMessage);
          this.cartResource.reload();
        },
        error: () => this.cartResource.reload(),
      });
  }

  private setPending(productId: number, pending: boolean) {
    this._pendingProductIds.update(current => {
      const next = new Set(current);
      if (pending) next.add(productId); else next.delete(productId);
      return next;
    });
  }
}
