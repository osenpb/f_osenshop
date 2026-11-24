import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-server-info-box',
  standalone: true,
  template: `
    <div class="flex items-start gap-2 rounded-[var(--radius)] border border-[var(--color-border)] bg-white p-3 text-xs text-[var(--color-muted)]">
      <i class="pi pi-info-circle mt-0.5 text-[var(--color-primary)]"></i>
      <p class="leading-relaxed">
        Si el servidor no está disponible, puedes ver una vista previa en el
        <a href="https://github.com/osenpb/f_osenshop" target="_blank" rel="noopener noreferrer" class="underline">repositorio</a>.
      </p>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ServerInfoBoxComponent {}
