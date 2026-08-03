// ============================================================
//  CAPA DE SERVICIOS – CLIENTES (Unificado)
// ============================================================

import { fetchApi } from './api';

export const clientesService = {
  // Integramos la lógica de filtrado exacto que tu compañero tenía en api.js
  buscarPorDni: async (dni) => {
    try {
      // El backend parece requerir DNI en mayúscula según el código base
      const res = await fetchApi(`/usuarios?DNI=${encodeURIComponent(dni)}`);
      const todos = res?.data ?? res ?? [];
      
      // Filtramos para asegurar que es cliente y coincide exactamente el DNI
      return todos.find(u => Boolean(u.EsCliente) && String(u.DNI) === String(dni)) ?? null;
    } catch (err) {
      if (err.status === 403) return null;
      throw err;
    }
  },
  
  create: async (datosCliente) => {
    const payload = {
      ...datosCliente,
      EsCliente: true, 
      IdRol: 3 // Opcional: si usan roles, acá iría el ID del rol "Cliente"
    };
    
    const response = await fetchApi('/usuarios/', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    
    return response?.data || response;
  }
};