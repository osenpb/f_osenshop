import { ChangeDetectionStrategy, Component, inject, model } from '@angular/core';
import { AuthService } from '../../../../../../services/auth.service';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-admin-sidebar',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './admin-sidebar.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminSidebarComponent {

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
