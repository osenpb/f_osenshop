import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-brands',
  imports: [],
  templateUrl: './brands.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BrandsComponent {
  readonly brands = ['Xiaomi', 'Logitech', 'iPhone', 'JBL', 'Samsung', 'Redragon'];
}
