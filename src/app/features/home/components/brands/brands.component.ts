import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { I18nService } from '../../../../core/i18n/i18n.service';

@Component({
  selector: 'app-brands',
  imports: [],
  templateUrl: './brands.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BrandsComponent {
  protected readonly t = inject(I18nService).t;
  readonly brands = ['Xiaomi', 'Logitech', 'iPhone', 'JBL', 'Samsung', 'Redragon'];
}
