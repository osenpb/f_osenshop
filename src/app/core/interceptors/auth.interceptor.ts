import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { NotificationService } from '../../services/notification.service';
import { UserResponse } from '../../interfaces/auth/user-response.interface';
import { catchError, switchMap, throwError, BehaviorSubject, filter, take } from 'rxjs';

// Cola de peticiones que esperan a que termine un refresh en curso (persiste entre peticiones)
let isRefreshing = false;
const refreshTokenSubject = new BehaviorSubject<UserResponse | null>(null);

// Endpoints donde un 401 es una respuesta normal y no debe disparar un refresh
const AUTH_ENDPOINTS = ['/auth/login', '/auth/register', '/auth/refresh', '/auth/logout', '/auth/check-status'];

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const notifications = inject(NotificationService);
  const router = inject(Router);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status !== 401 || AUTH_ENDPOINTS.some(path => req.url.includes(path))) {
        return throwError(() => error);
      }

      // Si ya hay un refresh en marcha, esperamos su resultado y reintentamos
      if (isRefreshing) {
        return refreshTokenSubject.pipe(
          filter((user): user is UserResponse => user !== null),
          take(1),
          switchMap(() => next(req))
        );
      }

      isRefreshing = true;
      refreshTokenSubject.next(null);

      return authService.refreshToken().pipe(
        switchMap((user) => {
          isRefreshing = false;
          refreshTokenSubject.next(user);
          return next(req);
        }),
        catchError((refreshError) => {
          isRefreshing = false;
          authService.logoutLocal();
          notifications.error('Tu sesión expiró. Inicia sesión nuevamente.');
          router.navigate(['/auth/login'], { queryParams: { returnUrl: router.url } });
          return throwError(() => refreshError);
        })
      );
    })
  );
};
