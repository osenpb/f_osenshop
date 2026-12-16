import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { NotificationService } from '../../services/notification.service';
import { Dictionary } from '../i18n/es';
import { I18nService } from '../i18n/i18n.service';

const THROTTLE_MS = 5000;
let lastNotification = 0;

const MESSAGES: Record<number, keyof Dictionary['network']> = {
  0: 'offline',
  429: 'tooManyRequests',
  502: 'unavailable',
  503: 'unavailable',
  504: 'timeout',
};

export const networkErrorInterceptor: HttpInterceptorFn = (req, next) => {
  const notifications = inject(NotificationService);
  const i18n = inject(I18nService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      const key = MESSAGES[error.status];
      const now = Date.now();
      if (key && now - lastNotification > THROTTLE_MS) {
        lastNotification = now;
        notifications.error(i18n.t().network[key]);
      }
      return throwError(() => error);
    })
  );
};
