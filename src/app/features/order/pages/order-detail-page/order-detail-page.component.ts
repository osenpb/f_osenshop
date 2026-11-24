import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { map } from 'rxjs';

import { OrderDetailComponent } from '../../components/order-detail/order-detail.component';

@Component({
  selector: 'app-order-detail-page',
  imports: [OrderDetailComponent],
  template: `
    @if (orderId(); as id) {
      <app-order-detail [orderId]="id" [backLink]="backLink" [backLabel]="backLabel" [showCustomer]="admin" />
    } @else {
      <p class="p-8 text-center" role="alert">Identificador de orden inválido.</p>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrderDetailPageComponent {

  private route = inject(ActivatedRoute);

  readonly admin = this.route.snapshot.data['admin'] === true;
  readonly backLink = this.admin ? '/admin/ordenes' : '/order';
  readonly backLabel = this.admin ? 'Volver a pedidos' : 'Volver a mis órdenes';

  private idParam = toSignal(this.route.paramMap.pipe(map(params => Number(params.get('id')))), { initialValue: NaN });
  orderId = computed(() => {
    const id = this.idParam();
    return Number.isInteger(id) && id > 0 ? id : null;
  });
}
