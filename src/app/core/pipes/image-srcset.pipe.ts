import { Pipe, PipeTransform } from '@angular/core';

/** Anchos generados por `npm run images` para cada imagen local de producto. */
export const IMAGE_WIDTHS = [400, 800] as const;

const LOCAL_PRODUCT_IMAGE = /^(\/img\/products\/.+)\.(jpe?g|png)$/i;

/**
 * Devuelve el `srcset` WebP de una imagen local de producto (`/img/products/...`).
 * Para URLs externas o vacías devuelve `null`, y el `<img>` usa su `src` tal cual.
 */
export function imageSrcset(url: string | null | undefined): string | null {
  const match = url ? LOCAL_PRODUCT_IMAGE.exec(url) : null;
  return match ? IMAGE_WIDTHS.map(width => `${match[1]}-${width}.webp ${width}w`).join(', ') : null;
}

@Pipe({ name: 'imageSrcset' })
export class ImageSrcsetPipe implements PipeTransform {
  transform(url: string | null | undefined): string | null {
    return imageSrcset(url);
  }
}
