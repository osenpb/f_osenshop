import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Subject, of, throwError } from 'rxjs';
import { authInterceptor } from './auth.interceptor';
import { AuthService } from '../../services/auth.service';

describe('authInterceptor', () => {
  let http: HttpClient;
  let controller: HttpTestingController;
  const authService = {
    refreshToken: jasmine.createSpy('refreshToken'),
    logoutLocal: jasmine.createSpy('logoutLocal'),
  };

  beforeEach(() => {
    authService.refreshToken.calls.reset();
    authService.logoutLocal.calls.reset();
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
        { provide: AuthService, useValue: authService },
      ],
    });
    http = TestBed.inject(HttpClient);
    controller = TestBed.inject(HttpTestingController);
  });

  it('renueva la sesión y reintenta la petición tras un 401', () => {
    authService.refreshToken.and.returnValue(of({ id: 1 }));
    let result: unknown;
    http.get('/api/v1/cart').subscribe(r => (result = r));

    controller.expectOne('/api/v1/cart').flush(null, { status: 401, statusText: 'Unauthorized' });
    controller.expectOne('/api/v1/cart').flush({ ok: true });

    expect(authService.refreshToken).toHaveBeenCalledTimes(1);
    expect(result).toEqual({ ok: true });
  });

  it('cierra la sesión local si el refresh falla', () => {
    authService.refreshToken.and.returnValue(throwError(() => new Error('refresh failed')));
    let failed = false;
    http.get('/api/v1/cart').subscribe({ error: () => (failed = true) });

    controller.expectOne('/api/v1/cart').flush(null, { status: 401, statusText: 'Unauthorized' });

    expect(authService.logoutLocal).toHaveBeenCalled();
    expect(failed).toBeTrue();
  });

  it('comparte una sola renovación y propaga el fallo a las peticiones en espera', () => {
    const refresh = new Subject<unknown>();
    authService.refreshToken.and.returnValue(refresh);
    let failures = 0;
    http.get('/api/v1/cart').subscribe({ error: () => failures++ });
    http.get('/api/v1/orders/my-orders').subscribe({ error: () => failures++ });

    controller.expectOne('/api/v1/cart').flush(null, { status: 401, statusText: 'Unauthorized' });
    controller.expectOne('/api/v1/orders/my-orders').flush(null, { status: 401, statusText: 'Unauthorized' });
    refresh.error(new Error('refresh failed'));

    expect(authService.refreshToken).toHaveBeenCalledTimes(1);
    expect(failures).toBe(2);
  });

  it('no intenta renovar la sesión en los endpoints de auth', () => {
    let status = 0;
    http.post('/api/v1/auth/login', {}).subscribe({ error: e => (status = e.status) });

    controller.expectOne('/api/v1/auth/login').flush(null, { status: 401, statusText: 'Unauthorized' });

    expect(authService.refreshToken).not.toHaveBeenCalled();
    expect(status).toBe(401);
  });
});
