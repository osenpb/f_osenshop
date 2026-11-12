// Build para docker compose: el nginx del frontend hace proxy de /api/ al backend (mismo origen, sin CORS)
export const environment = {
  production: true,
  apiUrl: '/api/v1',
  mercadoPagoPublicKey: 'TEST-cfcad9bf-09b2-4145-b8fc-a3863b9681ba'
};
