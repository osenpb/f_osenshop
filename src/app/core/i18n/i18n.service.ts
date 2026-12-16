import { registerLocaleData } from '@angular/common';
import localeEsPe from '@angular/common/locales/es-PE';
import { computed, inject, Injectable, signal } from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { CATALOG_EN } from './catalog-en';
import { en } from './en';
import { Dictionary, es } from './es';

// en-US viene incluido en Angular; es-PE hay que registrarlo para el pipe `date`.
registerLocaleData(localeEsPe);

export type Language = 'es' | 'en';

export const STORAGE_KEY = 'osenshop.lang';

const DICTIONARIES: Record<Language, Dictionary> = { es, en };
const LOCALES: Record<Language, string> = { es: 'es-PE', en: 'en-US' };

/** Idioma de la interfaz. Cambia sin recargar: las plantillas leen `t()`, que es un signal. */
@Injectable({ providedIn: 'root' })
export class I18nService {
  private readonly meta = inject(Meta);
  private readonly _language = signal<Language>(readStoredLanguage());

  readonly language = this._language.asReadonly();
  readonly t = computed(() => DICTIONARIES[this._language()]);
  readonly locale = computed(() => LOCALES[this._language()]);

  /** Traduce un texto del catálogo de demo; si no está en el diccionario, lo devuelve tal cual. */
  readonly catalog = (text: string): string =>
    this._language() === 'en' ? (CATALOG_EN[text] ?? text) : text;

  constructor() {
    this.applyToDocument();
  }

  use(language: Language): void {
    this._language.set(language);
    try {
      localStorage.setItem(STORAGE_KEY, language);
    } catch {
      // Sin almacenamiento (modo privado, bloqueado) la elección dura lo que dure la pestaña.
    }
    this.applyToDocument();
  }

  /**
   * Los mensajes que envía el backend están en español, así que solo se muestran en ese idioma;
   * en los demás se usa el texto propio.
   */
  serverMessage(message: string | null | undefined, fallback: string): string {
    return this._language() === 'es' ? (message ?? fallback) : fallback;
  }

  private applyToDocument(): void {
    document.documentElement.lang = this._language();
    this.meta.updateTag({ name: 'description', content: this.t().meta.description });
  }
}

function readStoredLanguage(): Language {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'en' ? 'en' : 'es';
  } catch {
    return 'es';
  }
}
