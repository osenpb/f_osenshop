# Frontend

## Estructura

- `core/`: guards, interceptores y manejo global de errores.
- `services/`: acceso a la API y estado compartido (signals).
- `features/`: una carpeta por área (home, product, cart, checkout, order, auth, admin, payment).
- `styles.css`: tokens de diseño (`@theme`) y clases reutilizables: `btn`, `card`, `widget-title`, `skeleton`.

## Idiomas

La interfaz está en español (por defecto) e inglés. El selector ES/EN cambia el idioma sin recargar y guarda la
elección en `localStorage` (`osenshop.lang`).

- Los textos viven en `core/i18n/es.ts` y `core/i18n/en.ts`. `es.ts` define la forma: si falta una clave en `en.ts`,
  no compila.
- En plantillas se leen con `t()` (`readonly t = inject(I18nService).t`). Las fechas usan `locale()`.
- Los mensajes de error del backend están en español: en inglés se muestra el texto propio (`serverMessage`).
- Los productos y categorías de demo se traducen con `core/i18n/catalog-en.ts`. Lo que se cree o edite desde el panel
  se muestra tal cual, y la búsqueda del backend sigue siendo sobre los textos en español.
- Los placeholders de los campos de Mercado Pago toman el idioma activo al abrir la pantalla de pago.

## Interceptores (orden de ejecución)

1. `credentialsInterceptor`: envía cookies y la cabecera `X-Requested-With`, que el backend exige como protección CSRF.
2. `networkErrorInterceptor`: avisa de falta de conexión, 429, 502, 503 y 504 (como máximo cada 5 segundos).
3. `authInterceptor`: ante un 401 renueva la sesión y reintenta; si no puede, avisa que la sesión expiró y lleva al
   login con `returnUrl`. Resuelve `AuthService` de forma diferida para evitar la dependencia circular con la
   comprobación de sesión que `AuthService` hace al arrancar.

## Rutas privadas

`/cart`, `/order` (incluye `/order/:id`) y `/checkout` usan `authGuard(['ROLE_USER'])`; `/admin` usa `authGuard(['ROLE_ADMIN'])`.

El detalle de orden es un solo componente (`OrderDetailComponent`) que sirve a las dos rutas: `/order/:id` para el cliente y `/admin/ordenes/:id` (con `data: { admin: true }`) para administración.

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
| `npm run e2e` | Pruebas E2E con Playwright y la API simulada (`e2e/fixtures.ts`), incluida la auditoría de accesibilidad |
| `npm run images` | Genera las variantes WebP (400 y 800 px) de las imágenes de `public/img/products` |
| `npm run build` | Build de producción con presupuestos de tamaño |

Las pruebas E2E no necesitan backend ni base de datos: simulan las respuestas de la API. En local usan Chrome
instalado; en CI descargan Chromium.

`e2e/accessibility.spec.ts` ejecuta axe (WCAG 2.1 A y AA) sobre catálogo, login, órdenes, detalle y todo el panel admin
(incluido el modal de producto) y falla ante cualquier violación `serious` o `critical`.

En un componente con `rxResource`, `fixture.whenStable()` no resuelve mientras haya una petición HTTP sin responder:
ejecutar los efectos con `TestBed.tick()`, responder con `HttpTestingController` y solo entonces esperar.

## Panel admin

Tema claro con los tokens de `styles.css` y sidebar oscuro (`--color-ink`). En pantallas estrechas el sidebar se abre con
el botón de la barra superior del layout. Las tablas usan la clase `admin-table` y atributos `data-label` en cada `td`:
por debajo de 768 px cada fila pasa a ser una tarjeta con su etiqueta (ver `styles.css`).

## Imágenes de producto

Las imágenes locales (`/img/products/<categoría>/<nombre>.jpg`) tienen variantes `<nombre>-400.webp` y
`<nombre>-800.webp`. El pipe `imageSrcset` arma el `srcset` solo para esas rutas; las URLs externas usan el `src` tal
cual. Al añadir una imagen local nueva, ejecutar `npm run images` y versionar los `.webp` generados.

## Pendiente

- Imágenes de producto en un CDN con `srcset` y formatos modernos.
- Restilizar el panel de administración con los tokens de `styles.css`.
