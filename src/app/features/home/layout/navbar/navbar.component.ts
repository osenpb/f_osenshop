import { ChangeDetectionStrategy, Component, ElementRef, HostListener, inject, signal } from '@angular/core';
import { NavigationStart, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter } from 'rxjs';
import { AuthService } from '../../../../services/auth.service';
import { CartService } from '../../../../services/cart.service';
import { I18nService } from '../../../../core/i18n/i18n.service';
import { LanguageSwitcherComponent } from '../../../../shared/language-switcher/language-switcher.component';

@Component({
  selector: 'app-home-layout-navbar',
  imports: [RouterLink, RouterLinkActive, LanguageSwitcherComponent],
  templateUrl: './navbar.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NavBarComponent {
  protected readonly t = inject(I18nService).t;

  private authService = inject(AuthService);
  private cartService = inject(CartService);
  private router = inject(Router);
  private host = inject<ElementRef<HTMLElement>>(ElementRef);

  isAuthenticated = this.authService.isAuthenticated;
  user = this.authService.user;
  cartCount = this.cartService.totalQuantity;

  isUserMenuOpen = signal(false);
  mobileMenuOpen = signal(false);

  readonly links = [
    { key: 'store', path: '/home/index' },
    { key: 'brands', path: '/home/brands' },
    { key: 'about', path: '/home/about' },
  ] as const;

  constructor() {
    this.router.events
      .pipe(filter(e => e instanceof NavigationStart), takeUntilDestroyed())
      .subscribe(() => this.closeAll());
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    if (!this.host.nativeElement.contains(event.target as Node)) {
      this.isUserMenuOpen.set(false);
    }
  }

  @HostListener('document:keydown.escape')
  closeAll() {
    this.isUserMenuOpen.set(false);
    this.mobileMenuOpen.set(false);
  }

  toggleUserMenu() {
    this.isUserMenuOpen.update(v => !v);
  }

  toggleMobileMenu() {
    this.mobileMenuOpen.update(v => !v);
  }

  logout() {
    this.authService.logout();
    this.closeAll();
    this.router.navigate(['/auth/login']);
  }
}
