import { HttpClient } from '@angular/common/http';

import { inject, Injectable } from '@angular/core';

import { environment } from '../../environments/environment';
import { OrderResponse, OrderStatus } from '../interfaces/order/order-response.interface';
import { PageResponse } from '../features/product/interfaces/page-response.interface';
import { OrderFormRequest } from '../interfaces/order/order-form-request.interface';


/** Fechas ISO (yyyy-MM-dd), ambas inclusivas. */
export interface OrderDateFilter {
  createdFrom?: string | null;
  createdTo?: string | null;
}

@Injectable({
  providedIn: 'root'
})
export class OrderService {

  private readonly baseUrl = `${environment.apiUrl}/orders`;
  private http = inject(HttpClient);

  getOrdersPage(page: number, size: number, status: OrderStatus | null, filter: OrderDateFilter = {}) {
    const params: Record<string, string | number> = { page, size };
    if (status) params['status'] = status;
    if (filter.createdFrom) params['createdFrom'] = filter.createdFrom;
    if (filter.createdTo) params['createdTo'] = filter.createdTo;
    return this.http.get<PageResponse<OrderResponse>>(`${this.baseUrl}`, { params });
  }

  getOrder(id: number) {
    return this.http.get<OrderResponse>(`${this.baseUrl}/${id}`);
  }

  getOrderStats() {
    return this.http.get<Record<OrderStatus, number>>(`${this.baseUrl}/stats`);
  }

  getOrdersByUserId() {
    return this.http.get<OrderResponse[]>(`${this.baseUrl}/my-orders`);
  }

  createOrder(orderForm: OrderFormRequest) {
    return this.http.post<OrderResponse>(`${this.baseUrl}/checkout`, orderForm);
  }

  updateStatus(orderId: number, status: OrderStatus) {
    return this.http.patch<OrderResponse>(`${this.baseUrl}/${orderId}/status`, { status });
  }
}
