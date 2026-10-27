# Frontend

## Estructura

- `core/`: guards, interceptores y manejo global de errores.
- `services/`: acceso a la API y estado compartido (signals).
- `features/`: una carpeta por área (home, product, cart, checkout, order, auth, admin, payment).
- `styles.css`: tokens de diseño (`@theme`) y clases reutilizables: `btn`, `card`, `widget-title`, `skeleton`.

## Interceptores (orden de ejecución)

1. `credentialsInterceptor`: envía cookies y la cabecera `X-Requested-With`, que el backend exige como protección CSRF.
2. `networkErrorInterceptor`: avisa de falta de conexión, 429, 502, 503 y 504 (como máximo cada 5 segundos).
3. `authInterceptor`: ante un 401 renueva la sesión y reintenta; si no puede, avisa que la sesión expiró y lleva al
   login con `returnUrl`. Resuelve `AuthService` de forma diferida para evitar la dependencia circular con la
   comprobación de sesión que `AuthService` hace al arrancar.

## Rutas privadas

`/cart`, `/order` y `/checkout` usan `authGuard(['ROLE_USER'])`; `/admin` usa `authGuard(['ROLE_ADMIN'])`.

## Pago

El SDK de Mercado Pago se carga solo al entrar al pago (`MercadoPagoLoaderService`). El monto que se envía al
backend es informativo: el servidor lo recalcula. Si el pago queda en revisión (`202`), se avisa y se lleva al usuario
a "Mis órdenes".

## Seguridad web

`nginx.conf` incluye `security-headers.conf` en el servidor y en cada `location` que define cabeceras, porque nginx no
hereda `add_header` entre niveles. Contiene CSP, HSTS, `X-Frame-Options`, `Referrer-Policy` y `Permissions-Policy`.

La política CSP permite los dominios de Mercado Pago (scripts, iframes y conexiones), Google Fonts y `*.up.railway.app`
para la API en producción. Al cambiar el dominio de la API hay que añadirlo a `connect-src`. Tras cualquier cambio en la
CSP, probar el formulario de pago en un navegador.

HSTS solo tiene efecto cuando el sitio se sirve por HTTPS.

## Pruebas

| Comando | Qué hace |
|---|---|
| `npm test` | Pruebas unitarias con Karma |
| `npm run e2e` | Pruebas E2E con Playwright y la API simulada (`e2e/fixtures.ts`) |
| `npm run build` | Build de producción con presupuestos de tamaño |

Las pruebas E2E no necesitan backend ni base de datos: simulan las respuestas de la API. En local usan Chrome
instalado; en CI descargan Chromium.

## Pendiente

- Imágenes de producto en un CDN con `srcset` y formatos modernos.
- Restilizar el panel de administración con los tokens de `styles.css`.
- Endpoint de suscripción para el newsletter.
