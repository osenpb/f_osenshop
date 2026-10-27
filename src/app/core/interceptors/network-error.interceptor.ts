import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { NotificationService } from '../../services/notification.service';

const THROTTLE_MS = 5000;
let lastNotification = 0;

const MESSAGES: Record<number, string> = {
  0: 'No hay conexión con el servidor. Revisa tu internet e inténtalo de nuevo.',
  429: 'Demasiados intentos. Espera unos segundos antes de reintentar.',
  502: 'El servicio no está disponible por el momento.',
  503: 'El servicio no está disponible por el momento.',
  504: 'El servidor tardó demasiado en responder.',
};

export const networkErrorInterceptor: HttpInterceptorFn = (req, next) => {
  const notifications = inject(NotificationService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      const message = MESSAGES[error.status];
      const now = Date.now();
      if (message && now - lastNotification > THROTTLE_MS) {
        lastNotification = now;
        notifications.error(message);
      }
      return throwError(() => error);
    })
  );
};
