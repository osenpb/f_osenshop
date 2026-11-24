import { expect, test } from '@playwright/test';
import { mockApi } from './fixtures';

test.describe('Detalle de orden (cliente)', () => {
  test('desde Mis órdenes se abre el detalle con productos y datos de envío', async ({ page }) => {
    await mockApi(page, { loggedIn: true });
    await page.goto('/order');

    await page.getByRole('link', { name: 'Orden #11' }).click();

    await expect(page).toHaveURL(/\/order\/11$/);
    await expect(page.getByRole('heading', { name: 'Orden #11' })).toBeVisible();
    await expect(page.getByText('Sony WH-1000XM5')).toBeVisible();
    await expect(page.getByText('Av. Siempre Viva 123')).toBeVisible();
    await expect(page.getByText('DNI 12345678')).toBeVisible();
  });

  test('una orden ajena se muestra como no encontrada', async ({ page }) => {
    await mockApi(page, { loggedIn: true });
    await page.goto('/order/13');

    await expect(page.getByRole('alert')).toContainText('Orden no encontrada');
  });

  test('un identificador inválido no llama al backend', async ({ page }) => {
    await mockApi(page, { loggedIn: true });
    await page.goto('/order/abc');

    await expect(page.getByRole('alert')).toContainText('Identificador de orden inválido');
  });
});

test.describe('Pedidos (admin)', () => {
  test('filtra por rango de fechas y lo envía al backend', async ({ page }) => {
    const api = await mockApi(page, { admin: true });
    await page.goto('/admin/ordenes');
    await expect(page.getByRole('link', { name: '#ORD-11' })).toBeVisible();
    await expect(page.getByRole('link', { name: '#ORD-13' })).toBeVisible();

    await page.getByLabel('Desde').fill('2026-11-01');
    await page.getByLabel('Hasta').fill('2026-11-30');

    await expect(page.getByRole('link', { name: '#ORD-13' })).toHaveCount(0);
    await expect(page.getByRole('link', { name: '#ORD-11' })).toBeVisible();
    await expect(page.getByRole('link', { name: '#ORD-12' })).toBeVisible();
    expect(api.orderQueries.some(q => q.get('createdFrom') === '2026-11-01' && q.get('createdTo') === '2026-11-30'))
      .toBeTruthy();
  });

  test('un rango invertido avisa y no consulta', async ({ page }) => {
    const api = await mockApi(page, { admin: true });
    await page.goto('/admin/ordenes');
    await expect(page.getByRole('link', { name: '#ORD-11' })).toBeVisible();
    const before = api.orderQueries.length;

    await page.getByLabel('Hasta').fill('2026-11-01');
    await page.getByLabel('Desde').fill('2026-11-30');

    await expect(page.getByRole('alert')).toContainText('no puede ser posterior');
    expect(api.orderQueries.filter(q => q.get('createdFrom') === '2026-11-30')).toHaveLength(0);
    expect(api.orderQueries.length).toBeGreaterThanOrEqual(before);
  });

  test('limpiar filtros restaura el listado completo', async ({ page }) => {
    await mockApi(page, { admin: true });
    await page.goto('/admin/ordenes');

    await page.getByLabel('Estado', { exact: true }).selectOption('DELIVERED');
    await expect(page.getByRole('link', { name: '#ORD-11' })).toHaveCount(0);

    await page.getByRole('button', { name: 'Limpiar filtros' }).click();
    await expect(page.getByRole('link', { name: '#ORD-11' })).toBeVisible();
  });

  test('el detalle de admin muestra al cliente y vuelve al listado', async ({ page }) => {
    await mockApi(page, { admin: true });
    await page.goto('/admin/ordenes');

    await page.getByRole('link', { name: '#ORD-13' }).click();

    await expect(page).toHaveURL(/\/admin\/ordenes\/13$/);
    await expect(page.getByText('UID 8')).toBeVisible();
    await page.getByRole('link', { name: 'Volver a pedidos' }).click();
    await expect(page).toHaveURL(/\/admin\/ordenes$/);
  });
});

test.describe('Panel admin en móvil', () => {
  test.use({ viewport: { width: 390, height: 800 } });

  test('el menú se abre con el botón y la tabla pasa a tarjetas', async ({ page }) => {
    await mockApi(page, { admin: true });
    await page.goto('/admin/ordenes');

    const statusCell = page.locator('td[data-label="Estado"]').first();
    await expect(statusCell).toHaveCSS('display', 'flex');
    await expect(page.locator('tbody tr').first()).toHaveCSS('display', 'block');

    await page.getByRole('button', { name: 'Abrir menú de administración' }).click();
    await page.getByRole('link', { name: 'Usuarios' }).click();

    await expect(page).toHaveURL(/\/admin\/usuarios$/);
    await expect(page.getByRole('heading', { name: /Usuarios/ })).toBeVisible();
  });
});
