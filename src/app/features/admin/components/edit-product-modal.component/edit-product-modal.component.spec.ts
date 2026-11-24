import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { CategoryService } from '../../../../services/category.service';
import { NotificationService } from '../../../../services/notification.service';
import { ProductService } from '../../../../services/product.service';
import { ProductResponse } from '../../../product/interfaces/product-response.interface';
import { EditProductModalComponent } from './edit-product-modal.component';

const categories = [
  { id: 3, name: 'Audífonos' },
  { id: 5, name: 'Celulares' },
];

const product: ProductResponse = {
  id: 9,
  name: 'Sony WH-1000XM5',
  description: 'Cancelación de ruido',
  price: 1299.9,
  stock: 12,
  imageUrl: '/img/products/audifonos/sony.jpg',
  category: categories[0],
  isActive: true,
};

describe('EditProductModalComponent', () => {
  let fixture: ComponentFixture<EditProductModalComponent>;
  let component: EditProductModalComponent;
  let productService: jasmine.SpyObj<ProductService>;
  let notifications: jasmine.SpyObj<NotificationService>;

  async function setup(mode: 'edit' | 'add') {
    fixture.componentRef.setInput('open', true);
    fixture.componentRef.setInput('mode', mode);
    fixture.componentRef.setInput('productId', mode === 'edit' ? product.id : 0);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  function fillValid() {
    component.editForm.patchValue({
      name: 'Nuevo',
      imageUrl: '/img/products/a/b.jpg',
      categoryId: 5,
      price: 10,
      stock: 2,
      description: 'Descripción',
    });
  }

  beforeEach(() => {
    productService = jasmine.createSpyObj<ProductService>('ProductService', [
      'getProductById',
      'createProduct',
      'updateProduct',
    ]);
    productService.getProductById.and.returnValue(of(product));
    notifications = jasmine.createSpyObj<NotificationService>('NotificationService', ['error', 'success']);

    TestBed.configureTestingModule({
      imports: [EditProductModalComponent],
      providers: [
        { provide: ProductService, useValue: productService },
        { provide: CategoryService, useValue: { getAllCategories: () => of(categories) } },
        { provide: NotificationService, useValue: notifications },
      ],
    });
    fixture = TestBed.createComponent(EditProductModalComponent);
    component = fixture.componentInstance;
  });

  it('en modo edición carga el producto en el formulario', async () => {
    await setup('edit');

    expect(component.editForm.getRawValue()).toEqual({
      name: product.name,
      imageUrl: product.imageUrl,
      categoryId: 3,
      price: product.price,
      stock: product.stock,
      description: product.description,
      isActive: true,
    });
    expect(fixture.nativeElement.querySelector('[role="dialog"]')).not.toBeNull();
  });

  it('en modo alta parte vacío y elige la primera categoría', async () => {
    await setup('add');

    expect(component.editForm.controls.name.value).toBe('');
    expect(component.editForm.controls.categoryId.value).toBe(3);
  });

  it('no renderiza nada si está cerrado', () => {
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="dialog"]')).toBeNull();
  });

  it('rechaza precio 0 y stock negativo, y muestra el aviso sin llamar al backend', async () => {
    await setup('edit');
    component.editForm.patchValue({ price: 0, stock: -1 });

    component.onSave();
    fixture.detectChanges();

    expect(component.editForm.controls.price.errors?.['min']).toBeTruthy();
    expect(component.editForm.controls.stock.errors?.['min']).toBeTruthy();
    expect(productService.updateProduct).not.toHaveBeenCalled();
    expect(fixture.nativeElement.querySelector('[role="alert"]')?.textContent).toContain('Completa todos los campos');
  });

  it('en edición envía el payload y emite saved y close', async () => {
    productService.updateProduct.and.returnValue(of(product));
    await setup('edit');
    const saved = jasmine.createSpy('saved');
    const closed = jasmine.createSpy('closed');
    component.saved.subscribe(saved);
    component.close.subscribe(closed);

    component.onSave();

    expect(productService.updateProduct).toHaveBeenCalledWith(
      product.id,
      jasmine.objectContaining({ id: product.id, name: product.name, price: product.price, categoryId: 3 }),
    );
    expect(saved).toHaveBeenCalled();
    expect(closed).toHaveBeenCalled();
    expect(component.isSaving()).toBeFalse();
  });

  it('en alta convierte a número y crea el producto', async () => {
    productService.createProduct.and.returnValue(of(product));
    await setup('add');
    fillValid();

    component.onSave();

    expect(productService.createProduct).toHaveBeenCalledWith({
      name: 'Nuevo',
      imageUrl: '/img/products/a/b.jpg',
      categoryId: 5,
      price: 10,
      stock: 2,
      description: 'Descripción',
      isActive: true,
    });
  });

  it('ante un 409 de edición avisa de la modificación concurrente', async () => {
    productService.updateProduct.and.returnValue(
      throwError(() => new HttpErrorResponse({ status: 409, error: { detail: 'ignorado' } })),
    );
    await setup('edit');

    component.onSave();

    expect(notifications.error).toHaveBeenCalledWith(jasmine.stringContaining('modificado por otra persona'));
    expect(component.isSaving()).toBeFalse();
  });

  it('muestra el detalle que devuelve el backend y, si no hay, un mensaje genérico', async () => {
    productService.createProduct.and.returnValues(
      throwError(() => new HttpErrorResponse({ status: 400, error: { detail: 'Nombre duplicado' } })),
      throwError(() => new HttpErrorResponse({ status: 500, error: null })),
    );
    await setup('add');
    fillValid();

    component.onSave();
    expect(notifications.error).toHaveBeenCalledWith('Nombre duplicado');

    component.onSave();
    expect(notifications.error).toHaveBeenCalledWith(jasmine.stringContaining('Error al crear el producto'));
  });

  it('Escape y el botón Cerrar emiten close', async () => {
    await setup('edit');
    const closed = jasmine.createSpy('closed');
    component.close.subscribe(closed);

    fixture.nativeElement
      .querySelector('[role="dialog"]')
      .parentElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    fixture.nativeElement.querySelector('button[aria-label="Cerrar"]').click();

    expect(closed).toHaveBeenCalledTimes(2);
  });
});
