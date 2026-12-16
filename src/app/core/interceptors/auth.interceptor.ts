import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { Injector, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { NotificationService } from '../../services/notification.service';
import { UserResponse } from '../../interfaces/auth/user-response.interface';
import { Observable, catchError, finalize, shareReplay, switchMap, throwError } from 'rxjs';
import { I18nService } from '../i18n/i18n.service';

// Renovación en curso, compartida por todas las peticiones que reciban un 401 mientras tanto.
// Si falla, el error llega a todas (antes las que esperaban se quedaban colgadas).
let refresh$: Observable<UserResponse> | null = null;

const AUTH_ENDPOINTS = ['/auth/login', '/auth/register', '/auth/refresh', '/auth/logout', '/auth/check-status'];

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const injector = inject(Injector);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status !== 401 || AUTH_ENDPOINTS.some(path => req.url.includes(path))) {
        return throwError(() => error);
      }

      if (!refresh$) {
        const authService = injector.get(AuthService);
        refresh$ = authService.refreshToken().pipe(
          catchError((refreshError) => {
            authService.logoutLocal();
            const router = injector.get(Router);
            injector.get(NotificationService).error(injector.get(I18nService).t().auth.sessionExpired);
            router.navigate(['/auth/login'], { queryParams: { returnUrl: router.url } });
            return throwError(() => refreshError);
          }),
          finalize(() => (refresh$ = null)),
          shareReplay({ bufferSize: 1, refCount: false })
        );
      }

      return refresh$.pipe(switchMap(() => next(req)));
    })
  );
};
