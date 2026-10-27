import { OrderService } from '../../../../services/order.service';
import { DatePipe, DecimalPipe, NgClass } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, computed, signal } from '@angular/core';
import { PageResponse } from '../../../product/interfaces/page-response.interface';
import { AdminPagerComponent } from '../admin-pager/admin-pager.component';

import { rxResource } from '@angular/core/rxjs-interop';

import { NotificationService } from '../../../../services/notification.service';
import {
  ORDER_STATUS_LABELS, ORDER_TRANSITIONS, OrderResponse, OrderStatus
} from '../../../../interfaces/order/order-response.interface';

@Component({
  selector: 'app-admin-orders-list',
  imports: [DatePipe, DecimalPipe, NgClass, AdminPagerComponent],
  templateUrl: './orders-list.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrderListComponent {

  private orderService = inject(OrderService);
  private notificationService = inject(NotificationService);

  page = signal(0);
  statusFilter = signal<OrderStatus | null>(null);

  ordersResource = rxResource<PageResponse<OrderResponse>, { page: number; status: OrderStatus | null }>({
    params: () => ({ page: this.page(), status: this.statusFilter() }),
    stream: ({ params }) => this.orderService.getOrdersPage(params.page, 20, params.status),
  });

  orders = computed(() => this.ordersResource.value()?.content ?? []);
  pageInfo = computed(() => this.ordersResource.value()?.page ?? { number: 0, size: 20, totalElements: 0, totalPages: 0 });
  readonly statuses = Object.keys(ORDER_STATUS_LABELS) as OrderStatus[];

  onStatusFilter(value: string) {
    this.statusFilter.set((value || null) as OrderStatus | null);
    this.page.set(0);
  }

  isLoading = this.ordersResource.isLoading;
  error = this.ordersResource.error;

  readonly statusLabels = ORDER_STATUS_LABELS;

  nextStatuses(order: OrderResponse): OrderStatus[] {
    return ORDER_TRANSITIONS[order.status] ?? [];
  }

  changeStatus(orderId: number, status: OrderStatus) {
    this.orderService.updateStatus(orderId, status).subscribe({
      next: () => {
        this.notificationService.success(`Pedido actualizado a ${ORDER_STATUS_LABELS[status]}`);
        this.ordersResource.reload();
      },
      error: () => {
        this.notificationService.error('Error al actualizar el estado del pedido. Por favor, inténtalo de nuevo.');
      }
    });
  }

}
