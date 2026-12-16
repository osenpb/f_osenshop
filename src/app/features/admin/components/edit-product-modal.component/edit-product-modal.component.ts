import { ProductService } from '../../../../services/product.service';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CategoryService } from '../../../../services/category.service';
import { NotificationService } from '../../../../services/notification.service';
import { ChangeDetectionStrategy, Component, inject, input, output, computed, signal, effect } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { rxResource } from '@angular/core/rxjs-interop';
import { ProductResponse } from '../../../product/interfaces/product-response.interface';
import { CategoryResponse } from '../../../product/interfaces/category-response.interface';
import { CreateProductRequest } from '../../../product/interfaces/product-request.interface';
import { UpdateProductRequest } from '../../../product/interfaces/update-product-request';
import { I18nService } from '../../../../core/i18n/i18n.service';


@Component({
  selector: 'app-admin-edit-product-modal',
  imports: [ReactiveFormsModule],
  templateUrl: './edit-product-modal.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EditProductModalComponent {
  private readonly i18n = inject(I18nService);
  protected readonly t = this.i18n.t;

  private categoryService = inject(CategoryService);
  private fb = inject(FormBuilder);
  private productService = inject(ProductService);
  private notificationService = inject(NotificationService);

  open = input<boolean>(false);
  close = output<void>();
  productId = input<number>(0);
  mode = input<'edit' | 'add'>('edit');
  saved = output<void>();

  submitted = signal(false);
  isSaving = signal(false);


  editForm = this.fb.nonNullable.group({
    name: ['', Validators.required],
    imageUrl: ['', Validators.required],
    categoryId: [0, Validators.required],
    price: [0, [Validators.required, Validators.min(0.01)]],
    stock: [0, [Validators.required, Validators.min(0)]],
    description: ['', Validators.required],
    isActive: [true, Validators.required],
  });


  productResource = rxResource<ProductResponse | null, number>({
    params: () => this.productId(),
    stream: ({ params }) => this.productService.getProductById(params),
    defaultValue: null,
  });

  // Cargar los datos del producto en el formulario (solo en modo edit)
  constructor() {
    effect(() => {
      if (this.mode() === 'add') {
        // Reset form for adding new product
        this.editForm.reset({
          name: '',
          imageUrl: '',
          categoryId: 0,
          price: 0,
          stock: 0,
          description: '',
          isActive: true,
        });

        // Set default category to first available category if loaded
        const cats = this.categories();
        if (cats && cats.length > 0) {
          this.editForm.patchValue({ categoryId: +cats[0].id });
        }
        return;
      }

      const product = this.product();
      if (!product) return;

      this.editForm.patchValue({
        name: product.name,
        description: product.description,
        price: product.price,
        stock: product.stock,
        isActive: product.isActive,
        imageUrl: product.imageUrl,
        categoryId: +product.category.id,
      });
    });
  }


  categoryResource = rxResource<CategoryResponse[], void>({
    stream: () => this.categoryService.getAllCategories(),
  }
  );
  categories = computed(() => {
    return this.categoryResource.value();
  })

  isLoading = this.categoryResource.isLoading;
  error = this.categoryResource.error;

  product = computed(() => {
    return this.productResource.value();
  });

  onSave() {
    this.submitted.set(true);
    if (this.editForm.invalid) {
      this.editForm.markAllAsTouched();
      return;
    }
    this.isSaving.set(true);
    const editFormControls = this.editForm.controls;

    if (this.mode() === 'add') {
      const payload: CreateProductRequest = {
        name: editFormControls.name.value,
        imageUrl: editFormControls.imageUrl.value,
        categoryId: Number(editFormControls.categoryId.value),
        price: Number(editFormControls.price.value),
        stock: Number(editFormControls.stock.value),
        description: editFormControls.description.value,
        isActive: editFormControls.isActive.value,
      };

      this.productService
        .createProduct(payload)
        .subscribe({
          next: () => {
            this.isSaving.set(false);
            this.closeModal();
            this.saved.emit();
          },
          error: (err: HttpErrorResponse) => {
            this.isSaving.set(false);
            this.notificationService.error(this.errorMessage(err, this.t().productForm.createError));
          },
        });
    } else {
      const payload: UpdateProductRequest = {
        id: this.productId(),
        name: editFormControls.name.value,
        imageUrl: editFormControls.imageUrl.value,
        categoryId: editFormControls.categoryId.value,
        price: editFormControls.price.value,
        stock: editFormControls.stock.value,
        description: editFormControls.description.value,
        isActive: editFormControls.isActive.value,
      };

      this.productService
        .updateProduct(this.productId(), payload)
        .subscribe({
          next: () => {
            this.isSaving.set(false);
            this.closeModal();
            this.saved.emit();
          },
          error: (err: HttpErrorResponse) => {
            this.isSaving.set(false);
            const conflict = err.status === 409
              ? this.t().productForm.conflict
              : null;
            this.notificationService.error(conflict ?? this.errorMessage(err, this.t().productForm.updateError));
          },
        });
    }
  }

  private errorMessage(err: HttpErrorResponse, fallback: string): string {
    const detail = (err.error as { detail?: string; message?: string } | null)?.detail
      ?? (err.error as { message?: string } | null)?.message;
    return this.i18n.serverMessage(typeof detail === 'string' && detail.length > 0 ? detail : null, fallback);
  }

  closeModal() {
    this.submitted.set(false);
    this.close.emit();
  }
}
