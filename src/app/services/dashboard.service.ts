import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { DashboardSummary, SalesPoint } from '../interfaces/dashboard/dashboard.interface';

export type DashboardLiveEvent = 'connected' | 'orders-changed' | 'disconnected';

@Injectable({
  providedIn: 'root'
})
export class DashboardService {

  private readonly baseUrl = `${environment.apiUrl}/admin/dashboard`;
  private http = inject(HttpClient);

  getSummary() {
    return this.http.get<DashboardSummary>(`${this.baseUrl}/summary`);
  }

  getSales(days: number) {
    return this.http.get<SalesPoint[]>(`${this.baseUrl}/sales`, { params: { days } });
  }

  liveEvents(): Observable<DashboardLiveEvent> {
    return new Observable<DashboardLiveEvent>(subscriber => {
      const source = new EventSource(`${this.baseUrl}/stream`, { withCredentials: true });

      source.addEventListener('connected', () => subscriber.next('connected'));
      source.addEventListener('orders-changed', () => subscriber.next('orders-changed'));
      source.onerror = () => {
        subscriber.next('disconnected');
        if (source.readyState === EventSource.CLOSED) {
          subscriber.error(new Error('Dashboard stream closed'));
        }
      };

      return () => source.close();
    });
  }
}
