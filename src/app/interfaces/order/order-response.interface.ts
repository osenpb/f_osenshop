import { OrderItemResponse } from "./order-item-response.interface";

export type OrderStatus = 'PENDING' | 'PAID' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';

export const ORDER_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  PENDING: ['PAID', 'CANCELLED'],
  PAID: ['SHIPPED', 'CANCELLED'],
  SHIPPED: ['DELIVERED'],
  DELIVERED: [],
  CANCELLED: [],
};

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING: 'Pendiente',
  PAID: 'Pagado',
  SHIPPED: 'Enviado',
  DELIVERED: 'Entregado',
  CANCELLED: 'Cancelado',
};

export interface OrderResponse {
  id: number;
  userId: number;
  total: number;
  status: OrderStatus;
  shippingAddress: string;
  createdAt: Date;
  contactPhone: string | null;
  documentType: string | null;
  documentNumber: string | null;
  notificationEmail: string | null;
  orderItems: OrderItemResponse[];
}

export function orderStatusClass(status: OrderStatus): string {
  switch (status) {
    case 'PAID':
    case 'SHIPPED':
      return 'bg-[var(--color-primary-soft)] text-[var(--color-primary)]';
    case 'DELIVERED':
      return 'bg-green-100 text-green-800';
    case 'CANCELLED':
      return 'bg-red-100 text-red-800';
    default:
      return 'bg-yellow-100 text-yellow-800';
  }
}
