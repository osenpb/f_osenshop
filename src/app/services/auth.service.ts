import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { catchError, map, Observable, of, tap, throwError } from 'rxjs';
import { environment } from '../../environments/environment';
import { UserResponse } from '../interfaces/auth/user-response.interface';
import { RegisterRequest } from '../interfaces/auth/register-request.interface';
import { LoginRequest } from '../interfaces/auth/login-request.interface';
import { TokenResponse } from '../interfaces/auth/token-response.interface';
import { LoggingService } from './logging.service';
import { I18nService } from '../core/i18n/i18n.service';

export type AuthStatus = 'checking' | 'authenticated' | 'not-authenticated';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly i18n = inject(I18nService);
  private readonly baseUrl = `${environment.apiUrl}/auth`;
  private http = inject(HttpClient);
  private loggingService = inject(LoggingService);

  // === ESTADO PRIVADO (Signals) ===

  private _user = signal<UserResponse | null>(null);
  private _authStatus = signal<AuthStatus>('checking');

  // === ESTADO PÚBLICO (Read-only) ===
  public user = computed(() => this._user());
  public authStatus = computed(() => this._authStatus());

  public isAuthenticated = computed(() =>
    this._authStatus() === 'authenticated' && !!this._user()
  );

  constructor() {
    // Esto se ejecuta una vez al iniciar la App
    this.checkStatus().subscribe();
  }

  // === ACTION METHODS ===

  login(loginRequest: LoginRequest): Observable<UserResponse> {
    return this.http.post<UserResponse>(`${this.baseUrl}/login`, loginRequest)
      .pipe(
        tap(user => this.setAuthentication(user)),
        catchError((error: HttpErrorResponse) => {
          const message = error.status === 401 || error.status === 403
            ? this.i18n.t().auth.wrongCredentials
            : error.status === 429
              ? this.i18n.t().auth.tooManyAttempts
              : this.i18n.t().auth.connectionError;
          return throwError(() => new Error(message));
        })
      );
  }

  register(registerRequest: RegisterRequest): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/register`, registerRequest)
      .pipe(
        catchError((error: HttpErrorResponse) => {
          const message = error.status === 429
            ? this.i18n.t().auth.tooManyAttempts
            : this.i18n.serverMessage(error.error?.message, this.i18n.t().auth.registerError);
          return throwError(() => new Error(message));
        })
      );
  }

  /**
   *  Pregunta al servidor quién es el dueño de la cookie.
   */
  checkStatus(): Observable<boolean> {
    this._authStatus.set('checking');
    return this.http.get<{ user: UserResponse, tokens: TokenResponse }>(`${this.baseUrl}/check-status`)
      .pipe(
        map(response => response.user),
        tap(user => this.setAuthentication(user)),
        map(() => true),
        // El access token (30 min) puede haber expirado aunque el refresh token siga vigente:
        // se intenta renovar antes de dar la sesión por perdida.
        catchError(() =>
          this.refreshToken().pipe(
            map(() => true),
            catchError(() => {
              this.logoutLocal();
              return of(false);
            })
          )
        )
      );
  }

  logout(): void {
    this.http.post(`${this.baseUrl}/logout`, {}).subscribe({
      next: () => this.logoutLocal(),
      error: () => this.logoutLocal() // Limpiamos local igual aunque falle el red
    });
  }


  refreshToken(): Observable<UserResponse> {
    return this.http.post<UserResponse>(`${this.baseUrl}/refresh`, {})
    .pipe(
      tap(user => this.setAuthentication(user)),
      catchError(error => {
        this.loggingService.error('Error en la rotación de tokens', error, 'AuthService');
        return throwError(() => error);
      })
    );
}

  // === AYUDANTES PRIVADOS ===

  private setAuthentication(user: UserResponse): void {
    this._user.set(user);
    this._authStatus.set('authenticated');
  }

  public logoutLocal(): void {
    this._user.set(null);
    this._authStatus.set('not-authenticated');
  }
}
