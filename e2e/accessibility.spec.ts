import AxeBuilder from '@axe-core/playwright';
import { expect, test, Page } from '@playwright/test';
import { mockApi } from './fixtures';

/** Falla ante cualquier violación seria o crítica de WCAG 2.1 A/AA. */
async function expectNoSeriousViolations(page: Page) {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  const serious = results.violations.filter(v => v.impact === 'serious' || v.impact === 'critical');
  const summary = serious.map(v => `${v.id} (${v.impact}): ${v.nodes.map(n => `${n.target.join(' ')} <${n.html.slice(0, 110)}>`).join('\n    ')}`);
  expect(summary, summary.join('\n')).toEqual([]);
}

test.describe('Accesibilidad (axe)', () => {
  test('catálogo', async ({ page }) => {
    await mockApi(page);
    await page.goto('/home/index');
    await expect(page.getByRole('heading', { name: 'Sony WH-1000XM5' })).toBeVisible();
    await expectNoSeriousViolations(page);
  });

  test('login', async ({ page }) => {
    await mockApi(page);
    await page.goto('/auth/login');
    await expect(page.getByRole('button', { name: 'Entrar' })).toBeVisible();
    await expectNoSeriousViolations(page);
  });

  test('mis órdenes y detalle de orden', async ({ page }) => {
    await mockApi(page, { loggedIn: true });
    await page.goto('/order');
    await expect(page.getByRole('link', { name: 'Orden #11' })).toBeVisible();
    await expectNoSeriousViolations(page);

    await page.goto('/order/11');
    await expect(page.getByRole('heading', { name: 'Orden #11' })).toBeVisible();
    await expectNoSeriousViolations(page);
  });

  test('admin: pedidos', async ({ page }) => {
    await mockApi(page, { admin: true });
    await page.goto('/admin/ordenes');
    await expect(page.getByRole('link', { name: '#ORD-11' })).toBeVisible();
    await expectNoSeriousViolations(page);
  });

  test('admin: productos y modal de edición', async ({ page }) => {
    await mockApi(page, { admin: true });
    await page.goto('/admin/productos');
    await expect(page.getByText('Sony WH-1000XM5')).toBeVisible();
    await expectNoSeriousViolations(page);

    await page.getByRole('button', { name: 'Editar' }).first().click();
    const dialog = page.getByRole('dialog', { name: /Editar/ });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByLabel('Nombre del producto')).toHaveValue('Sony WH-1000XM5');
    await expectNoSeriousViolations(page);
  });

  test('admin: usuarios', async ({ page }) => {
    await mockApi(page, { admin: true });
    await page.goto('/admin/usuarios');
    await expect(page.getByText('admin@example.com')).toBeVisible();
    await expectNoSeriousViolations(page);
  });

  test('admin: dashboard', async ({ page }) => {
    await mockApi(page, { admin: true });
    await page.goto('/admin/dashboard');
    await expect(page.getByRole('heading', { name: /Dashboard/ })).toBeVisible();
    await expectNoSeriousViolations(page);
  });
});
