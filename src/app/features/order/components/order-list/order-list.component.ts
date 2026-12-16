import { DatePipe, DecimalPipe, NgClass } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, computed } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';

import { OrderService } from '../../../../services/order.service';
import { OrderResponse, orderStatusClass } from '../../../../interfaces/order/order-response.interface';
import { ImageSrcsetPipe } from '../../../../core/pipes/image-srcset.pipe';
import { I18nService } from '../../../../core/i18n/i18n.service';


@Component({
  selector: 'app-order-list',
  imports: [ImageSrcsetPipe, DatePipe, DecimalPipe, NgClass, RouterLink],
  templateUrl: './order-list.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrderListComponent {
  protected readonly catalog = inject(I18nService).catalog;
  protected readonly t = inject(I18nService).t;
  protected readonly locale = inject(I18nService).locale;

  private orderService = inject(OrderService);

  orderResource = rxResource<OrderResponse[], void>({
    stream: () => this.orderService.getOrdersByUserId(),
  });

  isLoading = computed(() => this.orderResource.isLoading());
  orders = computed(() => this.orderResource.value() ?? []);
  error = computed(() => this.orderResource.error());

  

  readonly statusClass = orderStatusClass;
}
