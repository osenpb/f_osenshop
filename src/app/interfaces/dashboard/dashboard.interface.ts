export interface DashboardSummary {
  totalOrders: number;
  revenue: number;
  averageTicket: number;
  totalUsers: number;
  totalProducts: number;
}

export interface SalesPoint {
  date: string;
  revenue: number;
  orders: number;
}
