import { fetchApi } from '../api/apiClient';

export const clientesService = {
  // Le pegamos a la ruta de usuarios. 
  // Dependiendo de cómo lo armó tu compañero, puede ser "?dni=" o "/buscar?dni="
  buscarPorDni: async (dni) => {
    // Intentamos la forma más estándar en APIs REST
    return await fetchApi(`/usuarios?dni=${dni}`); 
  },
  
  create: async (datosCliente) => {
    // Al crear, le forzamos la bandera EsCliente en true (o el campo que usen)
    const payload = {
      ...datosCliente,
      EsCliente: true, 
      IdRol: 3 // Opcional: si usan roles, acá iría el ID del rol "Cliente"
    };
    
    return await fetchApi('/usuarios', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  }
};