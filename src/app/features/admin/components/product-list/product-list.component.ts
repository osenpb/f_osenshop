import { rxResource, takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { PageResponse } from '../../../product/interfaces/page-response.interface';
import { AdminPagerComponent } from '../admin-pager/admin-pager.component';
import { ProductService } from '../../../../services/product.service';
import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';

import { DecimalPipe } from '@angular/common';
import { EditProductModalComponent } from "../edit-product-modal.component/edit-product-modal.component";

import { LoadingSpinnerComponent } from "../../../home/components/loading-spinner/loading-spinner.component";
import { ProductResponse } from '../../../product/interfaces/product-response.interface';
import { NotificationService } from '../../../../services/notification.service';
import { HttpErrorResponse } from '@angular/common/http';
import { I18nService } from '../../../../core/i18n/i18n.service';

@Component({
  selector: 'app-admin-product-list',
  imports: [DecimalPipe, EditProductModalComponent, LoadingSpinnerComponent, ReactiveFormsModule, AdminPagerComponent],
  templateUrl: './product-list.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductListComponent {
  protected readonly catalog = inject(I18nService).catalog;
  private readonly i18n = inject(I18nService);
  protected readonly t = this.i18n.t;

  private productService = inject(ProductService);
  private notifications = inject(NotificationService);

  selectedProductId = signal<number | null>(null);
  modalMode = signal<'edit' | 'add'>('edit');

  page = signal(0);
  search = signal<string | null>(null);
  searchControl = new FormControl('', { nonNullable: true });

  productoResource = rxResource<PageResponse<ProductResponse>, { page: number; q: string | null }>({
    params: () => ({ page: this.page(), q: this.search() }),
    stream: ({ params }) => this.productService.getAdminProducts(params.page, 20, params.q),
  });

  products = computed(() => this.productoResource.value()?.content ?? []);
  pageInfo = computed(() => this.productoResource.value()?.page ?? { number: 0, size: 20, totalElements: 0, totalPages: 0 });

  constructor() {
    this.searchControl.valueChanges
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntilDestroyed())
      .subscribe(value => {
        this.search.set(value.trim() || null);
        this.page.set(0);
      });
  }

  isLoading = this.productoResource.isLoading;
  error = this.productoResource.error;

  onEdit(id: number) {
    this.modalMode.set('edit');
    this.isEditModalOpen.set(true);
    this.selectedProductId.set(id);
  }

  onAdd() {


    this.modalMode.set('add');
    this.isEditModalOpen.set(true);
    this.selectedProductId.set(null);
  }

  deleteTarget = signal<ProductResponse | null>(null);

  onDelete(product: ProductResponse) {
    this.deleteTarget.set(product);
  }

  cancelDelete() {
    this.deleteTarget.set(null);
  }

  confirmDelete() {
    const target = this.deleteTarget();
    if (!target) return;

    this.productService.deleteProduct(target.id).subscribe({
      next: () => {
        this.notifications.success(this.t().adminProducts.deactivated(target.name));
        this.deleteTarget.set(null);
        this.productoResource.reload();
      },
      error: (err: HttpErrorResponse) => {
        this.deleteTarget.set(null);
        this.notifications.error(this.i18n.serverMessage(err.error?.message, this.t().adminProducts.deleteError));
      },
    });
  }


  // Modal

  isEditModalOpen = signal(false);


  closeModal() {
    this.isEditModalOpen.set(false);
  }

  onProductUpdated() {
    this.productoResource.reload();
    this.closeModal();
  }

}

