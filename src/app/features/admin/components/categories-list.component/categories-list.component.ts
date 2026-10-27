import { ChangeDetectionStrategy, Component, inject, computed, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { rxResource } from '@angular/core/rxjs-interop';
import { CategoryService } from '../../../../services/category.service';
import { NotificationService } from '../../../../services/notification.service';
import { CategoryResponse } from '../../../product/interfaces/category-response.interface';

@Component({
  selector: 'app-admin-categories-list',
  imports: [],
  templateUrl: './categories-list.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CategoriesListComponent {

  private categoryService = inject(CategoryService);
  private notifications = inject(NotificationService);

  categoriesResource = rxResource<CategoryResponse[], void>({
    stream: () => this.categoryService.getAllCategories(),
  });

  categories = computed(() => this.categoriesResource.value() ?? []);
  isLoading = this.categoriesResource.isLoading;
  error = this.categoriesResource.error;

  /** Id de la categoría en edición, 0 para la fila de alta y null si no hay edición. */
  editingId = signal<number | null>(null);
  draftName = signal('');
  deleteTarget = signal<CategoryResponse | null>(null);
  isSaving = signal(false);

  readonly NEW = 0;

  startCreate() {
    this.draftName.set('');
    this.editingId.set(this.NEW);
  }

  onEdit(category: CategoryResponse) {
    this.draftName.set(category.name);
    this.editingId.set(category.id);
  }

  cancelEdit() {
    this.editingId.set(null);
  }

  save() {
    const name = this.draftName().trim();
    const id = this.editingId();
    if (!name || id === null || this.isSaving()) return;

    this.isSaving.set(true);
    const request$ = id === this.NEW
      ? this.categoryService.createCategory({ name })
      : this.categoryService.updateCategory(id, { name });

    request$.subscribe({
      next: () => {
        this.notifications.success(id === this.NEW ? 'Categoría creada' : 'Categoría actualizada');
        this.isSaving.set(false);
        this.editingId.set(null);
        this.categoriesResource.reload();
      },
      error: (err: HttpErrorResponse) => {
        this.isSaving.set(false);
        this.notifications.error(err.error?.message ?? 'No se pudo guardar la categoría');
      },
    });
  }

  onDelete(category: CategoryResponse) {
    this.deleteTarget.set(category);
  }

  cancelDelete() {
    this.deleteTarget.set(null);
  }

  confirmDelete() {
    const target = this.deleteTarget();
    if (!target) return;

    this.categoryService.deleteCategory(target.id).subscribe({
      next: () => {
        this.notifications.success('Categoría eliminada');
        this.deleteTarget.set(null);
        this.categoriesResource.reload();
      },
      error: (err: HttpErrorResponse) => {
        this.deleteTarget.set(null);
        this.notifications.error(err.error?.message ?? 'No se pudo eliminar la categoría');
      },
    });
  }
}
