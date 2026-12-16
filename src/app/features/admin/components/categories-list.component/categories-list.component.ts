import { ChangeDetectionStrategy, Component, inject, computed, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { rxResource } from '@angular/core/rxjs-interop';
import { CategoryService } from '../../../../services/category.service';
import { NotificationService } from '../../../../services/notification.service';
import { CategoryResponse } from '../../../product/interfaces/category-response.interface';
import { I18nService } from '../../../../core/i18n/i18n.service';

@Component({
  selector: 'app-admin-categories-list',
  imports: [],
  templateUrl: './categories-list.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CategoriesListComponent {
  private readonly i18n = inject(I18nService);
  protected readonly t = this.i18n.t;

  private categoryService = inject(CategoryService);
  private notifications = inject(NotificationService);

  categoriesResource = rxResource<CategoryResponse[], void>({
    stream: () => this.categoryService.getAllCategories(),
  });

  categories = computed(() => this.categoriesResource.value() ?? []);
  isLoading = this.categoriesResource.isLoading;
  error = this.categoriesResource.error;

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
        this.notifications.success(id === this.NEW ? this.t().adminCategories.created : this.t().adminCategories.updated);
        this.isSaving.set(false);
        this.editingId.set(null);
        this.categoriesResource.reload();
      },
      error: (err: HttpErrorResponse) => {
        this.isSaving.set(false);
        this.notifications.error(this.i18n.serverMessage(err.error?.message, this.t().adminCategories.saveError));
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
        this.notifications.success(this.t().adminCategories.deleted);
        this.deleteTarget.set(null);
        this.categoriesResource.reload();
      },
      error: (err: HttpErrorResponse) => {
        this.deleteTarget.set(null);
        this.notifications.error(this.i18n.serverMessage(err.error?.message, this.t().adminCategories.deleteError));
      },
    });
  }
}
