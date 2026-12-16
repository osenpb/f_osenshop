import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { NavBarComponent } from "../navbar/navbar.component";

import { FooterComponent } from "../footer/footer.component";
import { RouterOutlet } from '@angular/router';
import { I18nService } from '../../../../core/i18n/i18n.service';

@Component({
  selector: 'app-home-layout',
  imports: [NavBarComponent, RouterOutlet, FooterComponent, ],
  templateUrl: './home-layout.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeLayoutComponent {
  protected readonly t = inject(I18nService).t;
}
