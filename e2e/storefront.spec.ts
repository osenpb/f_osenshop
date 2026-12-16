import { expect, test } from '@playwright/test';
import { mockApi } from './fixtures';

test.describe('Tienda', () => {
  test('muestra el catálogo, el agotado y la invitación a iniciar sesión', async ({ page }) => {
    await mockApi(page);
    await page.goto('/home/index');

    await expect(page.getByRole('heading', { name: 'Sony WH-1000XM5' })).toBeVisible();
    await expect(page.getByText('Agotado')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Iniciar sesión' }).first()).toBeVisible();
    await expect(page.getByRole('button', { name: /Añadir .* al carrito/ })).toHaveCount(0);
  });

  test('la búsqueda se envía al backend con debounce', async ({ page }) => {
    const api = await mockApi(page);
    await page.goto('/home/index');

    await page.getByRole('searchbox', { name: 'Buscar productos' }).fill('keychron');

    await expect(page.getByRole('heading', { name: 'Keychron K6' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Sony WH-1000XM5' })).toHaveCount(0);
    expect(api.productQueries.some(q => q.get('q') === 'keychron')).toBeTruthy();
  });

  test('filtra por categoría desde el sidebar', async ({ page }) => {
    const api = await mockApi(page);
    await page.goto('/home/index');

    await page.getByRole('button', { name: 'Teclados' }).click();

    await expect(page.getByRole('heading', { name: 'Keychron K6' })).toBeVisible();
    expect(api.productQueries.some(q => q.get('categoryId') === '2')).toBeTruthy();
  });
});

test.describe('Sesión', () => {
  test('rechaza credenciales incorrectas y entra con las correctas', async ({ page }) => {
    await mockApi(page);
    await page.goto('/auth/login');

    await page.getByLabel('Correo electrónico').fill('ana@example.com');
    await page.getByLabel('Contraseña').fill('incorrecta1');
    await page.getByRole('button', { name: 'Entrar' }).click();
    await expect(page.getByRole('alert')).toContainText('Credenciales incorrectas');

    await page.getByLabel('Contraseña').fill('correcta123');
    await page.getByRole('button', { name: 'Entrar' }).click();

    await expect(page).toHaveURL(/\/home\/index/);
    await expect(page.getByRole('button', { name: /Ana/ })).toBeVisible();
  });

  test('las rutas privadas llevan al login', async ({ page }) => {
    await mockApi(page);
    await page.goto('/cart');

    await expect(page).toHaveURL(/\/auth\/login/);
  });
});

test.describe('Checkout', () => {
  test('exige una dirección de envío válida para continuar', async ({ page }) => {
    await mockApi(page, { loggedIn: true });
    await page.goto('/checkout');

    const next = page.getByRole('button', { name: 'Continuar al pago' });
    await expect(next).toBeDisabled();

    await page.getByLabel('Número de documento').fill('12345678');
    await page.getByLabel('Teléfono de contacto').fill('987654321');
    await page.getByLabel('Correo para notificaciones').fill('ana@example.com');

    await page.getByLabel('Dirección de envío').fill('Av. 1');
    await expect(next).toBeDisabled();

    await page.getByLabel('Dirección de envío').fill('Av. Siempre Viva 742, Springfield');
    await expect(next).toBeEnabled();
  });
});

test.describe('Idioma', () => {
  test('cambia a inglés y conserva la elección al recargar', async ({ page }) => {
    await mockApi(page);
    await page.goto('/home/index');

    await page.getByRole('button', { name: 'EN', exact: true }).click();

    await expect(page.getByRole('link', { name: 'Sign in' }).first()).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');

    await page.reload();
    await expect(page.getByRole('searchbox', { name: 'Search products' })).toBeVisible();

    await page.getByRole('button', { name: 'ES', exact: true }).click();
    await expect(page.getByRole('searchbox', { name: 'Buscar productos' })).toBeVisible();
  });
});
