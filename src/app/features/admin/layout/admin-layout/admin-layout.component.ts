import { ChangeDetectionStrategy, Component, signal, inject } from '@angular/core';
import { AdminSidebarComponent } from './components/admin-sidebar/admin-sidebar.component';
import { RouterOutlet } from '@angular/router';
import { I18nService } from '../../../../core/i18n/i18n.service';
import { LanguageSwitcherComponent } from '../../../../shared/language-switcher/language-switcher.component';

@Component({
  selector: 'app-layout.component',
  imports: [AdminSidebarComponent, RouterOutlet, LanguageSwitcherComponent],
  templateUrl: './admin-layout.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminLayoutComponent {
  protected readonly t = inject(I18nService).t;
  menuOpen = signal(false);
}
