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
export const admin = { id: 1, firstName: 'Admin', lastName: 'Osen', email: 'admin@example.com', role: 'ROLE_ADMIN' };

const orderItems = (orderId: number) => [
  { id: orderId * 10, price: 1499, quantity: 1, orderId, productResponse: products[0] },
  { id: orderId * 10 + 1, price: 459, quantity: 2, orderId, productResponse: products[1] },
];

const order = (id: number, status: string, createdAt: string, userId = 7) => ({
  id,
  userId,
  total: 2417,
  status,
  shippingAddress: 'Av. Siempre Viva 123',
  createdAt,
  contactPhone: '987654321',
  documentType: 'DNI',
  documentNumber: '12345678',
  notificationEmail: 'ana@example.com',
  orderItems: orderItems(id),
});

export const orders = [
  order(11, 'PAID', '2026-11-20T10:30:00'),
  order(12, 'PENDING', '2026-11-10T09:00:00'),
  order(13, 'DELIVERED', '2026-10-02T15:45:00', 8),
];

const page = (content: unknown[]) => ({
  content,
  page: { number: 0, size: 9, totalElements: content.length, totalPages: 1 },
});

const json = (route: Route, body: unknown, status = 200) =>
  route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });

export interface ApiState {
  productQueries: URLSearchParams[];
  orderQueries: URLSearchParams[];
  loggedIn: boolean;
}

/** Simula el backend: ningún test depende de una base de datos ni de Mercado Pago. */
export async function mockApi(
  target: Page,
  options: { loggedIn?: boolean; admin?: boolean } = {},
): Promise<ApiState> {
  const state: ApiState = {
    productQueries: [],
    orderQueries: [],
    loggedIn: options.loggedIn ?? options.admin ?? false,
  };
  const currentUser = options.admin ? admin : user;

  await target.route('**/api/v1/**', route => {
    const url = new URL(route.request().url());
    const path = url.pathname.replace('/api/v1', '');
    const method = route.request().method();

    if (path === '/auth/check-status') {
      return state.loggedIn ? json(route, { user: currentUser, tokens: {} }) : json(route, { message: 'No autenticado' }, 401);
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
    if (path === '/orders' && method === 'GET') {
      state.orderQueries.push(url.searchParams);
      const status = url.searchParams.get('status');
      const from = url.searchParams.get('createdFrom');
      const to = url.searchParams.get('createdTo');
      const filtered = orders.filter(o =>
        (!status || o.status === status)
        && (!from || o.createdAt.slice(0, 10) >= from)
        && (!to || o.createdAt.slice(0, 10) <= to));
      return json(route, page(filtered));
    }
    if (path === '/orders/stats') {
      return json(route, { PENDING: 1, PAID: 1, SHIPPED: 0, DELIVERED: 1, CANCELLED: 0 });
    }
    if (path === '/orders/my-orders') return json(route, orders.filter(o => o.userId === user.id));
    const orderMatch = path.match(/^\/orders\/(\d+)$/);
    if (orderMatch && method === 'GET') {
      const found = orders.find(o => o.id === Number(orderMatch[1]));
      const allowed = found && (options.admin || found.userId === user.id);
      return allowed ? json(route, found) : json(route, { message: 'Orden no encontrada' }, 404);
    }
    if (path === '/admin/dashboard/summary') {
      return json(route, { totalOrders: 3, revenue: 7251, averageTicket: 2417, totalUsers: 2, totalProducts: 2 });
    }
    if (path === '/admin/dashboard/sales') {
      const days = Number(url.searchParams.get('days') ?? 7);
      return json(route, Array.from({ length: days }, (_, i) => ({
        date: new Date(Date.UTC(2026, 10, 24 - (days - 1 - i))).toISOString().slice(0, 10),
        revenue: i % 2 ? 2417 : 0,
        orders: i % 2,
      })));
    }
    if (path === '/admin/dashboard/stream') {
      return route.fulfill({ status: 200, contentType: 'text/event-stream', body: 'event:connected\ndata:ok\n\n' });
    }
    if (path === '/users') return json(route, [user, admin]);
    if (path === '/products' && method === 'GET') return json(route, page(products));
    const productMatch = path.match(/^\/products\/(\d+)$/);
    if (productMatch && method === 'GET') {
      const found = products.find(p => p.id === Number(productMatch[1]));
      return found ? json(route, found) : json(route, { message: 'Producto no encontrado' }, 404);
    }
    return json(route, { message: `Sin mock para ${method} ${path}` }, 404);
  });

  return state;
}
