import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { LanguageSwitcherComponent } from '../../../../shared/language-switcher/language-switcher.component';


@Component({
  selector: 'app-auth-layout.component',
  imports: [RouterOutlet, RouterLink, LanguageSwitcherComponent],
  templateUrl: './auth-layout.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AuthLayoutComponent {
  year = new Date().getFullYear();
}
