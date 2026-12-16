import { ChangeDetectionStrategy, Component, inject, model } from '@angular/core';
import { AuthService } from '../../../../../../services/auth.service';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { I18nService } from '../../../../../../core/i18n/i18n.service';
import { LanguageSwitcherComponent } from '../../../../../../shared/language-switcher/language-switcher.component';

@Component({
  selector: 'app-admin-sidebar',
  imports: [RouterLink, RouterLinkActive, LanguageSwitcherComponent],
  templateUrl: './admin-sidebar.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminSidebarComponent {
  protected readonly t = inject(I18nService).t;

  private authService = inject(AuthService);

  logout() {
    this.authService.logout();
  }

  // Visible en pantallas estrechas; lo abre la barra superior del layout
  readonly sidebarOpen = model(false);

  toggleSidebar() {
    this.sidebarOpen.update(v => !v);
  }

  closeSidebar() {
    this.sidebarOpen.set(false);
  }
}
