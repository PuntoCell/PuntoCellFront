// ============================================================
//  CAPA DE SERVICIOS – INVENTARIO (Unificado con el proyecto base)
// ============================================================

// Importamos la función fetchApi centralizada del proyecto base
import { fetchApi } from './api'; // Asegúrate de que esta ruta apunte al api.js de tu compañero

export const inventarioService = {
  // GET: Traer todo y extraer solo el array de datos
  getAll: async (params = {}) => {
    const query = new URLSearchParams(params).toString(); 
    // Utilizamos el fetchApi del proyecto base
    const response = await fetchApi(`/inventario/inventarios?${query}`);
    // 🛡️ Extraemos .data porque el controlador lo envía así
    return response?.data || response || []; 
  },
  
  // GET: Traer uno
  getById: async (id) => {
    const response = await fetchApi(`/inventario/inventarios/${id}`);
    return response?.data || response;
  },

  // GET: Traer la lista de Modelos (iPhone 11, Moto G84, etc.)
  getModelos: async () => {
    const response = await fetchApi('/inventario/modelo-articulos');
    return response?.data || response || [];
  },

  // POST: Crear un nuevo Artículo (Características físicas, precios, etc.)
  createArticulo: async (data) => {
    return await fetchApi('/inventario/articulos', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },

  // POST: Crear nuevo Inventario (Stock)
  create: async (data) => {
    return await fetchApi('/inventario/inventarios', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },

  // POST: Ejecutar Traspaso de Sucursal
  ejecutarTraspaso: async (payload) => {
    return await fetchApi('/inventario/transferencias/ejecutar', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  },

  // PUT: Actualizar Inventario
  update: async (id, data) => {
    return await fetchApi(`/inventario/inventarios/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    });
  },

  // PUT: Actualizar Artículo
  updateArticulo: async (id, data) => {
    return await fetchApi(`/inventario/articulos/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    });
  },

  // DELETE: Borrar
  delete: async (id) => {
    return await fetchApi(`/inventario/inventarios/${id}`, {
      method: 'DELETE'
    });
  },

  // GET: Catálogos adicionales
  getColores: async () => {
    const response = await fetchApi('/inventario/colores');
    return response?.data || response || [];
  },
  
  getMemorias: async () => {
    const response = await fetchApi('/inventario/memorias');
    return response?.data || response || [];
  },

  getSucursales: async () => {
    const response = await fetchApi('/usuarios/sucursales');
    return response?.data || response || [];
  },

  getProveedores: async () => {
    const response = await fetchApi('/compras/proveedores');
    return response?.data || response || [];
  }
};