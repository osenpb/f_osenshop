import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { AuthService } from './auth.service';

describe('AuthService.checkStatus', () => {
  const user = { id: 1, firstName: 'Ana', lastName: 'Pérez', email: 'ana@example.com', role: 'ROLE_USER' };
  let controller: HttpTestingController;
  let service: AuthService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection(), provideHttpClient(), provideHttpClientTesting()],
    });
    controller = TestBed.inject(HttpTestingController);
    service = TestBed.inject(AuthService);
    // el constructor ya lanzó un checkStatus: lo resolvemos como no autenticado sin refresh posible
    controller.expectOne(r => r.url.endsWith('/auth/check-status')).flush(null, { status: 401, statusText: 'Unauthorized' });
    controller.expectOne(r => r.url.endsWith('/auth/refresh')).flush(null, { status: 401, statusText: 'Unauthorized' });
  });

  it('renueva la sesión con el refresh token cuando el access token expiró', () => {
    let result: boolean | undefined;
    service.checkStatus().subscribe(r => (result = r));

    controller.expectOne(r => r.url.endsWith('/auth/check-status')).flush(null, { status: 401, statusText: 'Unauthorized' });
    controller.expectOne(r => r.url.endsWith('/auth/refresh')).flush(user);

    expect(result).toBeTrue();
    expect(service.isAuthenticated()).toBeTrue();
  });

  it('da la sesión por perdida si el refresh también falla', () => {
    let result: boolean | undefined;
    service.checkStatus().subscribe(r => (result = r));

    controller.expectOne(r => r.url.endsWith('/auth/check-status')).flush(null, { status: 401, statusText: 'Unauthorized' });
    controller.expectOne(r => r.url.endsWith('/auth/refresh')).flush(null, { status: 401, statusText: 'Unauthorized' });

    expect(result).toBeFalse();
    expect(service.authStatus()).toBe('not-authenticated');
  });
});
