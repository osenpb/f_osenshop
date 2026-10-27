import { Page, Route } from '@playwright/test';

export const categories = [
  { id: 1, name: 'Audífonos' },
  { id: 2, name: 'Teclados' },
];

export const products = [
  { id: 1, name: 'Sony WH-1000XM5', description: 'Cancelación de ruido', price: 1499, stock: 12, imageUrl: '', category: categories[0], isActive: true },
  { id: 2, name: 'Keychron K6', description: 'Teclado inalámbrico', price: 459, stock: 0, imageUrl: '', category: categories[1], isActive: true },
];

export const user = { id: 7, firstName: 'Ana', lastName: 'Pérez', email: 'ana@example.com', role: 'ROLE_USER' };

const page = (content: unknown[]) => ({
  content,
  page: { number: 0, size: 9, totalElements: content.length, totalPages: 1 },
});

const json = (route: Route, body: unknown, status = 200) =>
  route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });

export interface ApiState {
  productQueries: URLSearchParams[];
  loggedIn: boolean;
}

/** Simula el backend: ningún test depende de una base de datos ni de Mercado Pago. */
export async function mockApi(target: Page, options: { loggedIn?: boolean } = {}): Promise<ApiState> {
  const state: ApiState = { productQueries: [], loggedIn: options.loggedIn ?? false };

  await target.route('**/api/v1/**', route => {
    const url = new URL(route.request().url());
    const path = url.pathname.replace('/api/v1', '');
    const method = route.request().method();

    if (path === '/auth/check-status') {
      return state.loggedIn ? json(route, { user, tokens: {} }) : json(route, { message: 'No autenticado' }, 401);
    }
    if (path === '/auth/login' && method === 'POST') {
      if (route.request().headers()['x-requested-with'] !== 'XMLHttpRequest') {
        return json(route, { message: 'Falta la cabecera X-Requested-With' }, 403);
      }
      const body = route.request().postDataJSON() as { password: string };
      if (body.password !== 'correcta123') {
        return json(route, { message: 'Credenciales inválidas' }, 401);
      }
      state.loggedIn = true;
      return json(route, user);
    }
    if (path === '/categories') return json(route, categories);
    if (path === '/products/pageable') {
      state.productQueries.push(url.searchParams);
      const q = url.searchParams.get('q')?.toLowerCase();
      const categoryId = url.searchParams.get('categoryId');
      const filtered = products.filter(p =>
        (!q || p.name.toLowerCase().includes(q)) && (!categoryId || String(p.category.id) === categoryId));
      return json(route, page(filtered));
    }
    if (path === '/cart') {
      return state.loggedIn
        ? json(route, { id: 1, userId: 7, total: 0, cartItemsResponse: [] })
        : json(route, { message: 'No autenticado' }, 401);
    }
    return json(route, { message: `Sin mock para ${method} ${path}` }, 404);
  });

  return state;
}
