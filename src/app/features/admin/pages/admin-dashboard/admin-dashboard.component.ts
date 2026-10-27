import { OrderService } from '../../../../services/order.service';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, inject, AfterViewInit, OnInit, computed } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { ChartConfiguration, ChartData, ChartType, Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';
import { OrderStatus } from '../../../../interfaces/order/order-response.interface';


@Component({
  selector: 'app-admin-dashboard',
  imports: [BaseChartDirective],
  templateUrl: './admin-dashboard.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminDashboardComponent implements OnInit, AfterViewInit {

  private cd = inject(ChangeDetectorRef);

  private OrderService = inject(OrderService);

  private statsResource = rxResource<Record<OrderStatus, number>, void>({
    stream: () => this.OrderService.getOrderStats(),
  });

  stats = computed(() => this.statsResource.value());
  isLoading = this.statsResource.isLoading;
  error = this.statsResource.error;

  pendingOrders = computed(() => this.stats()?.PENDING ?? 0);
  paidOrders = computed(() => this.stats()?.PAID ?? 0);
  shippedOrders = computed(() => this.stats()?.SHIPPED ?? 0);
  deliveredOrders = computed(() => this.stats()?.DELIVERED ?? 0);
  cancelledOrders = computed(() => this.stats()?.CANCELLED ?? 0);

  ngOnInit() {
    // Register Chart.js components
    ChartJS.register(ArcElement, Tooltip, Legend);
  }

  ngAfterViewInit() {
    this.cd.detectChanges(); // Forzar a Angular a pintar el canvas una vez inicializado
  }


public pieChartType: ChartType = 'pie';
public pieChartData = computed<ChartData<'pie'>>(() => {
  return {
    labels: ['PENDIENTES', 'PAGADAS', 'ENVIADAS', 'ENTREGADAS', 'CANCELADAS'],
    datasets: [
      {
        data: [this.pendingOrders(), this.paidOrders(), this.shippedOrders(), this.deliveredOrders(), this.cancelledOrders()],
        backgroundColor: ['#FBC02D', '#42A5F5', '#66BB6A', '#4CAF50', '#F44336'],
      },
    ],
  };
});
  public pieChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    plugins: {
      legend: {
        display: true,
        position: 'bottom',
        labels: {
          color: '#FFFFFF',
          font: {
            size: 12
          }
        }
      },
      tooltip: {
        backgroundColor: '#1F2937',
        titleColor: '#FFFFFF',
        bodyColor: '#FFFFFF'
      }
    }
  };
}
