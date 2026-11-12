import { NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-home-image-header',
  imports: [NgOptimizedImage],
  templateUrl: './image-header.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ImageHeaderComponent {

  title = input<string>('Tienda');
  subtitle = input<string>('');

  scrollToCatalog(): void {
    document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

}
