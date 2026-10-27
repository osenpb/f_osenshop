import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { Injector, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { NotificationService } from '../../services/notification.service';
import { UserResponse } from '../../interfaces/auth/user-response.interface';
import { catchError, switchMap, throwError, BehaviorSubject, filter, take } from 'rxjs';

let isRefreshing = false;
const refreshTokenSubject = new BehaviorSubject<UserResponse | null>(null);

const AUTH_ENDPOINTS = ['/auth/login', '/auth/register', '/auth/refresh', '/auth/logout', '/auth/check-status'];

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const injector = inject(Injector);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status !== 401 || AUTH_ENDPOINTS.some(path => req.url.includes(path))) {
        return throwError(() => error);
      }

      if (isRefreshing) {
        return refreshTokenSubject.pipe(
          filter((user): user is UserResponse => user !== null),
          take(1),
          switchMap(() => next(req))
        );
      }

      isRefreshing = true;
      refreshTokenSubject.next(null);
      const authService = injector.get(AuthService);

      return authService.refreshToken().pipe(
        switchMap((user) => {
          isRefreshing = false;
          refreshTokenSubject.next(user);
          return next(req);
        }),
        catchError((refreshError) => {
          isRefreshing = false;
          authService.logoutLocal();
          const router = injector.get(Router);
          injector.get(NotificationService).error('Tu sesión expiró. Inicia sesión nuevamente.');
          router.navigate(['/auth/login'], { queryParams: { returnUrl: router.url } });
          return throwError(() => refreshError);
        })
      );
    })
  );
};
