import { fetchApi } from "../api/apiClient";

export const ventasService = {
  
  // 1. Obtener todas las ventas
  // Backend: router.use('/ventas', ...) -> router.get('/', ...)
  getAll: async (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return await fetchApi(`/ventas?${query}`, {
      method: 'GET'
    });
  },

  // 2. Obtener una venta por ID
  // Backend: /ventas/:id
  getById: async (id) => {
    return await fetchApi(`/ventas/${id}`, {
      method: 'GET'
    });
  },

  // 3. Registrar la venta (POST al root de ventas)
  // Backend: /ventas/
  create: async (payload) => {
    return await fetchApi('/ventas', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  },

  // 4. Buscador para el Histórico
  // Backend: /ventas/historico
  getHistorico: async (filtros) => {
    const query = new URLSearchParams(filtros).toString();
    return await fetchApi(`/ventas/historico?${query}`, {
      method: 'GET'
    });
  },

  // 5. Métodos de Pago
  // Backend: router.use('/finanzas', ...) -> router.get('/metodo-pagos', ...)
  getMetodosPago: async () => {
    return await fetchApi('/finanzas/metodo-pagos', {
      method: 'GET'
    });
  },

  // 6. Cotizaciones (Por si necesitas el dólar real)
  // Backend: /ventas/cotizaciones
  getCotizaciones: async () => {
    return await fetchApi('/ventas/cotizaciones', {
      method: 'GET'
    });
  }
};