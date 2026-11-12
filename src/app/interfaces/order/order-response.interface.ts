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
