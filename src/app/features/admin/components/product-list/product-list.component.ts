import { rxResource } from '@angular/core/rxjs-interop';
import { ProductService } from '../../../../services/product.service';
import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';

import { DecimalPipe } from '@angular/common';
import { EditProductModalComponent } from "../edit-product-modal.component/edit-product-modal.component";

import { LoadingSpinnerComponent } from "../../../home/components/loading-spinner/loading-spinner.component";
import { ProductResponse } from '../../../product/interfaces/product-response.interface';
import { NotificationService } from '../../../../services/notification.service';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  selector: 'app-admin-product-list',
  imports: [DecimalPipe, EditProductModalComponent, LoadingSpinnerComponent],
  templateUrl: './product-list.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductListComponent {

  private productService = inject(ProductService);
  private notifications = inject(NotificationService);

  selectedProductId = signal<number | null>(null);
  modalMode = signal<'edit' | 'add'>('edit');

  productoResource = rxResource<ProductResponse[], void>({
    stream: () => this.productService.getProducts(),


  })

  products = computed(() => this.productoResource.value() ?? []);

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

  /** Producto pendiente de confirmar su eliminación. */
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
        this.notifications.success(`"${target.name}" fue desactivado`);
        this.deleteTarget.set(null);
        this.productoResource.reload();
      },
      error: (err: HttpErrorResponse) => {
        this.deleteTarget.set(null);
        this.notifications.error(err.error?.message ?? 'No se pudo eliminar el producto');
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

