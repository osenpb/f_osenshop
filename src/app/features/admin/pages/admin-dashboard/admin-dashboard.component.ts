import { CurrencyPipe, DatePipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, linkedSignal, signal } from '@angular/core';
import { rxResource, takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subject, debounceTime, retry } from 'rxjs';
import { RouterLink } from '@angular/router';
import { ChartConfiguration, ChartData } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';
import { DashboardService } from '../../../../services/dashboard.service';
import { OrderService } from '../../../../services/order.service';
import { DashboardSummary, SalesPoint } from '../../../../interfaces/dashboard/dashboard.interface';
import { OrderStatus } from '../../../../interfaces/order/order-response.interface';
import { I18nService } from '../../../../core/i18n/i18n.service';

const STATUS_ORDER: OrderStatus[] = ['PENDING', 'PAID', 'SHIPPED', 'DELIVERED', 'CANCELLED'];

const STATUS_COLORS: Record<OrderStatus, string> = {
  PENDING: '#FBC02D',
  PAID: '#42A5F5',
  SHIPPED: '#66BB6A',
  DELIVERED: '#2E7D32',
  CANCELLED: '#F44336',
};

const EMPTY_SUMMARY: DashboardSummary = { totalOrders: 0, revenue: 0, averageTicket: 0, totalUsers: 0, totalProducts: 0 };

@Component({
  selector: 'app-admin-dashboard',
  imports: [BaseChartDirective, CurrencyPipe, DatePipe, DecimalPipe, RouterLink],
  templateUrl: './admin-dashboard.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminDashboardComponent {
  protected readonly t = inject(I18nService).t;
  protected readonly locale = inject(I18nService).locale;

  private dashboardService = inject(DashboardService);
  private orderService = inject(OrderService);

  readonly periods = [7, 30, 90];
  
  readonly statusColors = STATUS_COLORS;
  readonly statuses = STATUS_ORDER;

  days = signal(30);

  private summaryResource = rxResource({ stream: () => this.dashboardService.getSummary() });
  private statsResource = rxResource({ stream: () => this.orderService.getOrderStats() });
  private salesResource = rxResource<SalesPoint[], number>({
    params: () => this.days(),
    stream: ({ params }) => this.dashboardService.getSales(params),
  });
  private recentResource = rxResource({ stream: () => this.orderService.getOrdersPage(0, 5, null) });

  private lastSales = linkedSignal<SalesPoint[] | undefined, SalesPoint[] | undefined>({
    source: () => this.salesResource.value(),
    computation: (value, previous) => value ?? previous?.value,
  });

  summary = computed(() => this.summaryResource.value() ?? EMPTY_SUMMARY);
  recentOrders = computed(() => this.recentResource.value()?.content ?? []);

  live = signal(false);

  private changes = new Subject<void>();
  private hasConnected = false;

  constructor() {
    this.changes
      .pipe(debounceTime(400), takeUntilDestroyed())
      .subscribe(() => this.reload());

    this.dashboardService.liveEvents()
      .pipe(retry({ delay: 10_000, resetOnSuccess: true }), takeUntilDestroyed())
      .subscribe(event => {
        if (event === 'connected') {
          this.live.set(true);
          if (this.hasConnected) this.changes.next();
          this.hasConnected = true;
        } else if (event === 'disconnected') {
          this.live.set(false);
        } else {
          this.changes.next();
        }
      });
  }

  isLoading = computed(() =>
    (this.summaryResource.isLoading() && this.summaryResource.value() === undefined)
    || (this.statsResource.isLoading() && this.statsResource.value() === undefined));
  isSalesLoading = computed(() => this.salesResource.isLoading() && this.lastSales() === undefined);
  hasError = computed(() => !!this.summaryResource.error() || !!this.statsResource.error());

  statusCounts = computed(() => STATUS_ORDER.map(status => ({
    status,
    count: this.statsResource.value()?.[status] ?? 0,
  })));

  totalStatusOrders = computed(() => this.statusCounts().reduce((sum, item) => sum + item.count, 0));
  periodRevenue = computed(() => (this.lastSales() ?? []).reduce((sum, point) => sum + point.revenue, 0));
  hasSales = computed(() => this.periodRevenue() > 0);

  salesChartData = computed<ChartData<'line'>>(() => {
    const points = this.lastSales() ?? [];
    return {
      labels: points.map(point => new Date(`${point.date}T00:00:00`).toLocaleDateString(this.locale(), { day: '2-digit', month: 'short' })),
      datasets: [{
        data: points.map(point => point.revenue),
        label: this.t().dashboard.revenue,
        borderColor: '#42A5F5',
        backgroundColor: 'rgba(66, 165, 245, 0.15)',
        fill: true,
        tension: 0.35,
        pointRadius: 0,
        pointHoverRadius: 5,
        borderWidth: 2,
      }],
    };
  });

  salesChartOptions: ChartConfiguration<'line'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#18181b',
        titleColor: '#fff',
        bodyColor: '#fff',
        callbacks: { label: context => ` S/ ${Number(context.parsed.y).toFixed(2)}` },
      },
    },
    scales: {
      x: { ticks: { color: '#646970', maxTicksLimit: 8 }, grid: { display: false } },
      y: { beginAtZero: true, ticks: { color: '#646970' }, grid: { color: '#e5e7eb' } },
    },
  };

  statusChartData = computed<ChartData<'doughnut'>>(() => ({
    labels: this.statusCounts().map(item => this.t().orderStatus[item.status]),
    datasets: [{
      data: this.statusCounts().map(item => item.count),
      backgroundColor: this.statusCounts().map(item => STATUS_COLORS[item.status]),
      borderColor: '#ffffff',
      borderWidth: 3,
    }],
  }));

  statusChartOptions: ChartConfiguration<'doughnut'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '68%',
    plugins: {
      legend: { display: false },
      tooltip: { backgroundColor: '#18181b', titleColor: '#fff', bodyColor: '#fff' },
    },
  };

  setDays(days: number) {
    this.days.set(days);
  }

  reload() {
    this.summaryResource.reload();
    this.statsResource.reload();
    this.salesResource.reload();
    this.recentResource.reload();
  }
}
