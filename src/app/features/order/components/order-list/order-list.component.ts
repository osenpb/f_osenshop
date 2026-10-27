import { DatePipe, DecimalPipe, NgClass } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, computed } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';

import { OrderService } from '../../../../services/order.service';
import { ORDER_STATUS_LABELS, OrderResponse, OrderStatus } from '../../../../interfaces/order/order-response.interface';

@Component({
  selector: 'app-order-list',
  imports: [DatePipe, DecimalPipe, NgClass, RouterLink],
  templateUrl: './order-list.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrderListComponent {

  private orderService = inject(OrderService);

  orderResource = rxResource<OrderResponse[], void>({
    stream: () => this.orderService.getOrdersByUserId(),
  });

  isLoading = computed(() => this.orderResource.isLoading());
  orders = computed(() => this.orderResource.value() ?? []);
  error = computed(() => this.orderResource.error());

  readonly statusLabels = ORDER_STATUS_LABELS;

  statusClass(status: OrderStatus): string {
    switch (status) {
      case 'PAID':
      case 'SHIPPED':
        return 'bg-[var(--color-primary-soft)] text-[var(--color-primary)]';
      case 'DELIVERED':
        return 'bg-green-100 text-[var(--color-success)]';
      case 'CANCELLED':
        return 'bg-red-100 text-[var(--color-danger)]';
      default:
        return 'bg-yellow-100 text-yellow-800';
    }
  }
}
