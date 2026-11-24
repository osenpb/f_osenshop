import { ImageSrcsetPipe, imageSrcset } from './image-srcset.pipe';

describe('imageSrcset', () => {
  it('arma el srcset WebP de una imagen local de producto', () => {
    expect(imageSrcset('/img/products/audifonos/sony-wh-1000xm5.jpg')).toBe(
      '/img/products/audifonos/sony-wh-1000xm5-400.webp 400w, /img/products/audifonos/sony-wh-1000xm5-800.webp 800w',
    );
  });

  it('acepta jpeg y png sin distinguir mayúsculas', () => {
    expect(imageSrcset('/img/products/a/b.JPEG')).toContain('/img/products/a/b-400.webp 400w');
    expect(imageSrcset('/img/products/a/b.png')).toContain('/img/products/a/b-800.webp 800w');
  });

  it('devuelve null para URLs externas, otros formatos o valores vacíos', () => {
    expect(imageSrcset('https://cdn.example.com/img/products/a.jpg')).toBeNull();
    expect(imageSrcset('/img/products/a/b.webp')).toBeNull();
    expect(imageSrcset('/img/logo_osenshop.jpg')).toBeNull();
    expect(imageSrcset('')).toBeNull();
    expect(imageSrcset(null)).toBeNull();
    expect(imageSrcset(undefined)).toBeNull();
  });

  it('el pipe delega en la función', () => {
    expect(new ImageSrcsetPipe().transform('/img/products/a/b.jpg')).toBe(imageSrcset('/img/products/a/b.jpg'));
  });
});
