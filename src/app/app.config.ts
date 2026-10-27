import { ApplicationConfig, provideBrowserGlobalErrorListeners, provideZonelessChangeDetection, ErrorHandler } from '@angular/core';
import { PreloadAllModules, provideRouter, withInMemoryScrolling, withPreloading, withViewTransitions } from '@angular/router';

import { routes } from './app.routes';
import { provideHttpClient, withInterceptors } from '@angular/common/http';

import { networkErrorInterceptor } from './core/interceptors/network-error.interceptor';
import { authInterceptor } from './core/interceptors/auth.interceptor';
import { credentialsInterceptor } from './core/interceptors/credentials.interceptor';
import { GlobalErrorHandler } from './core/error-handler/global-error.handler';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZonelessChangeDetection(),
    provideRouter(
      routes,
      // Precarga los chunks lazy en segundo plano: la navegación entre secciones se siente inmediata
      withPreloading(PreloadAllModules),
      // Transición suave entre vistas y scroll arriba al cambiar de ruta
      withViewTransitions(),
      withInMemoryScrolling({ scrollPositionRestoration: 'enabled', anchorScrolling: 'enabled' }),
    ),
    provideHttpClient(
      withInterceptors([
        credentialsInterceptor,
        networkErrorInterceptor,
        authInterceptor,
      ])
    ),
    { provide: ErrorHandler, useClass: GlobalErrorHandler }],
};
