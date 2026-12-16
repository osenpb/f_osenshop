import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18nService } from '../../../../core/i18n/i18n.service';

@Component({
  selector: 'app-about-us-text',
  imports: [RouterLink],
  templateUrl: './about-us-text.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AboutUsTextComponent {
  protected readonly t = inject(I18nService).t;
}
