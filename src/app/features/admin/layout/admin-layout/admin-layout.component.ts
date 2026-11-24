import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { AdminSidebarComponent } from './components/admin-sidebar/admin-sidebar.component';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-layout.component',
  imports: [AdminSidebarComponent, RouterOutlet],
  templateUrl: './admin-layout.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminLayoutComponent {
  menuOpen = signal(false);
}
