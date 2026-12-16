import { NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, inject } from '@angular/core';
import { I18nService } from '../../../../core/i18n/i18n.service';

@Component({
  selector: 'app-home-image-header',
  imports: [NgOptimizedImage],
  templateUrl: './image-header.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ImageHeaderComponent {
  protected readonly t = inject(I18nService).t;

  title = input<string>('');
  subtitle = input<string>('');

  scrollToCatalog(): void {
    document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

}
