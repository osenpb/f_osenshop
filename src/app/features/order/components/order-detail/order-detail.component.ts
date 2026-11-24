import { DatePipe, DecimalPipe, NgClass } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';

import { OrderService } from '../../../../services/order.service';
import { ImageSrcsetPipe } from '../../../../core/pipes/image-srcset.pipe';
import {

  ORDER_STATUS_LABELS, OrderResponse, orderStatusClass
} from '../../../../interfaces/order/order-response.interface';

@Component({
  selector: 'app-order-detail',
  imports: [ImageSrcsetPipe, DatePipe, DecimalPipe, NgClass, RouterLink],
  templateUrl: './order-detail.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrderDetailComponent {

  private orderService = inject(OrderService);

  orderId = input.required<number>();
  backLink = input<string>('/order');
  backLabel = input<string>('Volver a mis órdenes');
  showCustomer = input<boolean>(false);

  orderResource = rxResource<OrderResponse, number>({
    params: () => this.orderId(),
    stream: ({ params }) => this.orderService.getOrder(params),
  });

  order = computed(() => this.orderResource.value());
  isLoading = this.orderResource.isLoading;
  error = this.orderResource.error;
  notFound = computed(() => (this.error() as { status?: number } | undefined)?.status === 404);

  readonly statusLabels = ORDER_STATUS_LABELS;
  readonly statusClass = orderStatusClass;

  subtotal(order: OrderResponse): number {
    return order.orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  }
}
