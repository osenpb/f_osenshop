import { HttpClient } from '@angular/common/http';

import { inject, Injectable } from '@angular/core';

import { environment } from '../../environments/environment';
import { OrderResponse, OrderStatus } from '../interfaces/order/order-response.interface';
import { OrderFormRequest } from '../interfaces/order/order-form-request.interface';


@Injectable({
  providedIn: 'root'
})
export class OrderService {

  private readonly baseUrl = `${environment.apiUrl}/orders`;
  private http = inject(HttpClient);

  getAllOrders() {
    return this.http.get<OrderResponse[]>(`${this.baseUrl}`);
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
