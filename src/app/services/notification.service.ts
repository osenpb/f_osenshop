import { Injectable, signal } from '@angular/core';

export type ToastKind = 'success' | 'error' | 'info';

export interface Toast {
  id: number;
  kind: ToastKind;
  message: string;
}

/** Notificaciones tipo toast: el estado vive aqui y lo pinta <app-toast-container />. */
@Injectable({
  providedIn: 'root'
})
export class NotificationService {

  private nextId = 1;
  private readonly _toasts = signal<Toast[]>([]);
  readonly toasts = this._toasts.asReadonly();

  success(message: string) {
    this.push('success', message, 3000);
  }

  error(message: string) {
    this.push('error', message, 5000);
  }

  info(message: string) {
    this.push('info', message, 3500);
  }

  dismiss(id: number) {
    this._toasts.update(list => list.filter(t => t.id !== id));
  }

  private push(kind: ToastKind, message: string, durationMs: number) {
    const id = this.nextId++;
    // Maximo 4 visibles: descartamos la mas antigua
    this._toasts.update(list => [...list.slice(-3), { id, kind, message }]);
    setTimeout(() => this.dismiss(id), durationMs);
  }
}
