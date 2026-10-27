import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { ServerInfoBoxComponent } from './server-info-box.component';


@Component({
  selector: 'app-auth-layout.component',
  imports: [RouterOutlet, RouterLink, ServerInfoBoxComponent],
  templateUrl: './auth-layout.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AuthLayoutComponent {
  year = new Date().getFullYear();
}
