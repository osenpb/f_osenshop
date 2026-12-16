import { OrderService } from '../../../../services/order.service';
import { DatePipe, DecimalPipe, NgClass } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, computed, signal } from '@angular/core';
import { PageResponse } from '../../../product/interfaces/page-response.interface';
import { AdminPagerComponent } from '../admin-pager/admin-pager.component';
import { RouterLink } from '@angular/router';

import { rxResource } from '@angular/core/rxjs-interop';

import { NotificationService } from '../../../../services/notification.service';
import {
  ORDER_TRANSITIONS, OrderResponse, OrderStatus, orderStatusClass
} from '../../../../interfaces/order/order-response.interface';
import { I18nService } from '../../../../core/i18n/i18n.service';

interface OrderQuery {
  page: number;
  status: OrderStatus | null;
  from: string | null;
  to: string | null;
}

@Component({
  selector: 'app-admin-orders-list',
  imports: [DatePipe, DecimalPipe, NgClass, AdminPagerComponent, RouterLink],
  templateUrl: './orders-list.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrderListComponent {
  protected readonly t = inject(I18nService).t;
  protected readonly locale = inject(I18nService).locale;

  private orderService = inject(OrderService);
  private notificationService = inject(NotificationService);

  page = signal(0);
  statusFilter = signal<OrderStatus | null>(null);
  dateFrom = signal<string | null>(null);
  dateTo = signal<string | null>(null);

  /** El rango es inválido cuando "desde" es posterior a "hasta"; en ese caso no se consulta. */
  rangeInvalid = computed(() => {
    const from = this.dateFrom();
    const to = this.dateTo();
    return !!from && !!to && from > to;
  });

  hasFilters = computed(() => !!this.statusFilter() || !!this.dateFrom() || !!this.dateTo());

  ordersResource = rxResource<PageResponse<OrderResponse> | undefined, OrderQuery | undefined>({
    params: () => this.rangeInvalid()
      ? undefined
      : { page: this.page(), status: this.statusFilter(), from: this.dateFrom(), to: this.dateTo() },
    stream: ({ params }) => this.orderService.getOrdersPage(params!.page, 20, params!.status, {
      createdFrom: params!.from,
      createdTo: params!.to,
    }),
  });

  orders = computed(() => this.ordersResource.value()?.content ?? []);
  pageInfo = computed(() => this.ordersResource.value()?.page ?? { number: 0, size: 20, totalElements: 0, totalPages: 0 });
  readonly statuses = Object.keys(ORDER_TRANSITIONS) as OrderStatus[];

  onStatusFilter(value: string) {
    this.statusFilter.set((value || null) as OrderStatus | null);
    this.page.set(0);
  }

  onDateFrom(value: string) {
    this.dateFrom.set(value || null);
    this.page.set(0);
  }

  onDateTo(value: string) {
    this.dateTo.set(value || null);
    this.page.set(0);
  }

  clearFilters() {
    this.statusFilter.set(null);
    this.dateFrom.set(null);
    this.dateTo.set(null);
    this.page.set(0);
  }

  isLoading = this.ordersResource.isLoading;
  error = this.ordersResource.error;

  
  readonly statusClass = orderStatusClass;

  nextStatuses(order: OrderResponse): OrderStatus[] {
    return ORDER_TRANSITIONS[order.status] ?? [];
  }

  changeStatus(orderId: number, status: OrderStatus) {
    this.orderService.updateStatus(orderId, status).subscribe({
      next: () => {
        this.notificationService.success(this.t().adminOrders.updated(this.t().orderStatus[status]));
        this.ordersResource.reload();
      },
      error: () => {
        this.notificationService.error(this.t().adminOrders.updateError);
      }
    });
  }

}
