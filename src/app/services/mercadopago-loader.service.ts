import { Injectable } from '@angular/core';

const SDK_URL = 'https://sdk.mercadopago.com/js/v2';

/** Carga el SDK de Mercado Pago solo cuando se necesita (checkout), en lugar de bloquear todas las paginas. */
@Injectable({ providedIn: 'root' })
export class MercadoPagoLoaderService {

  private loading?: Promise<void>;

  load(): Promise<void> {
    if (typeof (window as unknown as { MercadoPago?: unknown }).MercadoPago !== 'undefined') {
      return Promise.resolve();
    }
    this.loading ??= new Promise<void>((resolve, reject) => {
      const script = document.createElement('script');
      script.src = SDK_URL;
      script.async = true;
      script.onload = () => resolve();
      script.onerror = () => {
        this.loading = undefined; // permite reintentar
        script.remove();
        reject(new Error('No se pudo cargar el SDK de Mercado Pago'));
      };
      document.head.appendChild(script);
    });
    return this.loading;
  }
}
