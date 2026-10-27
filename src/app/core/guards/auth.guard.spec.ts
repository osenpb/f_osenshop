import { provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, UrlTree } from '@angular/router';
import { authGuard } from './auth.guard';
import { AuthService } from '../../services/auth.service';

describe('authGuard', () => {
  const user = signal<{ role: string } | null>(null);
  const status = signal<'checking' | 'authenticated' | 'not-authenticated'>('not-authenticated');
  const authService = { authStatus: status, user, isAuthenticated: () => status() === 'authenticated' && !!user() };

  function run(roles: ('ROLE_USER' | 'ROLE_ADMIN')[]) {
    return TestBed.runInInjectionContext(() => authGuard(roles)()) as boolean | UrlTree;
  }

  beforeEach(() => {
    user.set(null);
    status.set('not-authenticated');
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection(), { provide: AuthService, useValue: authService }],
    });
  });

  it('manda al login a quien no tiene sesión', () => {
    const result = run(['ROLE_USER']) as UrlTree;
    expect(TestBed.inject(Router).serializeUrl(result)).toBe('/auth/login');
  });

  it('permite el acceso con el rol requerido', () => {
    status.set('authenticated');
    user.set({ role: 'ROLE_USER' });
    expect(run(['ROLE_USER'])).toBeTrue();
  });

  it('redirige al admin que entra a una ruta de usuario', () => {
    status.set('authenticated');
    user.set({ role: 'ROLE_ADMIN' });
    const result = run(['ROLE_USER']) as UrlTree;
    expect(TestBed.inject(Router).serializeUrl(result)).toBe('/admin');
  });

  it('redirige al usuario que entra al panel de administración', () => {
    status.set('authenticated');
    user.set({ role: 'ROLE_USER' });
    const result = run(['ROLE_ADMIN']) as UrlTree;
    expect(TestBed.inject(Router).serializeUrl(result)).toBe('/');
  });
});
