import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { I18nService, Language } from '../../core/i18n/i18n.service';

@Component({
  selector: 'app-language-switcher',
  template: `
    <div class="flex items-center gap-1" role="group" [attr.aria-label]="i18n.t().language.group">
      @for (option of options; track option.code) {
        <button
          type="button"
          class="cursor-pointer rounded-full border px-2 py-0.5 text-xs font-semibold"
          [class.border-current]="i18n.language() === option.code"
          [class.border-transparent]="i18n.language() !== option.code"
          [attr.aria-pressed]="i18n.language() === option.code"
          [attr.title]="option.name"
          [attr.lang]="option.code"
          (click)="i18n.use(option.code)"
        >
          {{ option.code.toUpperCase() }}
        </button>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LanguageSwitcherComponent {
  protected readonly i18n = inject(I18nService);
  protected readonly options: { code: Language; name: string }[] = [
    { code: 'es', name: 'Español' },
    { code: 'en', name: 'English' },
  ];
}
