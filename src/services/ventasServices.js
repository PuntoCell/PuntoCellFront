// ============================================================
//  CAPA DE SERVICIOS – VENTAS (Unificado)
// ============================================================

import { fetchApi } from "./api";

export const ventasService = {
  
  // 1. Obtener todas las ventas
  getAll: async (params = {}) => {
    const query = new URLSearchParams(params).toString();
    const response = await fetchApi(`/ventas?${query}`, {
      method: 'GET'
    });
    return response?.data || response || [];
  },

  // 2. Obtener una venta por ID
  getById: async (id) => {
    const response = await fetchApi(`/ventas/${id}`, {
      method: 'GET'
    });
    return response?.data || response;
  },

  // 3. Registrar la venta
  create: async (payload) => {
    const response = await fetchApi('/ventas', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    return response?.data || response;
  },

  // 4. Buscador para el Histórico
  getHistorico: async (filtros) => {
    const query = new URLSearchParams(filtros).toString();
    const response = await fetchApi(`/ventas/historico?${query}`, {
      method: 'GET'
    });
    return response?.data || response || [];
  },

  // 5. Métodos de Pago
  getMetodosPago: async () => {
    const response = await fetchApi('/finanzas/metodo-pagos', {
      method: 'GET'
    });
    return response?.data || response || [];
  },

  // 6. Cotizaciones (Dólar real)
  getCotizaciones: async () => {
    const response = await fetchApi('/ventas/cotizaciones', {
      method: 'GET'
    });
    return response?.data || response;
  }
};