import { useState } from 'react';
import {
  TextField, Button, Alert,
  InputAdornment, IconButton
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import StoreIcon from '@mui/icons-material/Store';
import CloseIcon from '@mui/icons-material/Close';
import PersonIcon from '@mui/icons-material/Person';
import { useVenta } from '../context/VentaContext';
import { clientesService } from '../../../services/clientesServices'; // Importamos el servicio

export const ClienteSection = ({ onOpenNuevoCliente }) => {
  const { cliente, setCliente, nombreSucursal } = useVenta();
  const [dni, setDni] = useState('');
  const [buscando, setBuscando] = useState(false);
  const [noEncontrado, setNoEncontrado] = useState(false);

  const handleBuscar = async () => {
    if (!dni || dni.length < 7) {
      alert('El DNI debe tener al menos 7 números');
      return;
    }

    setBuscando(true);
    setNoEncontrado(false);

    try {
      // 1. Llamamos al backend
      const response = await clientesService.buscarPorDni(dni);
      let data = response.data || response;
      let clienteEncontrado = null;

      // 🛑 TRUCO DE DIAGNÓSTICO: Por si sigue fallando, vemos qué mandó el back
      console.log("🕵️ DATOS DEL CLIENTE DESDE EL BACKEND:", data);

      // 2. 🔥 BÚSQUEDA AGRESIVA Y FILTRO DE CLIENTE
      if (Array.isArray(data)) {
        clienteEncontrado = data.find(c => 
          (String(c.DNI) === String(dni) || 
           String(c.Dni) === String(dni) || 
           String(c.dni) === String(dni)) 
          && 
          (c.EsCliente === true || c.esCliente === true || c.EsCliente === 1) // <-- LA RESTRICCIÓN
        );
      } else {
        if (
          (String(data.DNI) === String(dni) || 
           String(data.Dni) === String(dni) || 
           String(data.dni) === String(dni))
          && 
          (data.EsCliente === true || data.esCliente === true || data.EsCliente === 1) // <-- LA RESTRICCIÓN
        ) {
          clienteEncontrado = data;
        }
      }

      // 3. Cargamos los datos (también buscando agresivamente Nombre y Apellido)
      if (clienteEncontrado && (clienteEncontrado.Id || clienteEncontrado.id)) {
        const nombreReal = clienteEncontrado.Nombre || clienteEncontrado.nombre || '';
        const apellidoReal = clienteEncontrado.Apellido || clienteEncontrado.apellido || '';
        const dniReal = clienteEncontrado.DNI || clienteEncontrado.Dni || clienteEncontrado.dni || dni;
        
        setCliente({
          id: clienteEncontrado.Id || clienteEncontrado.id,
          nombre: `${nombreReal} ${apellidoReal}`.trim() || 'Cliente sin nombre',
          dni: dniReal
        });
        setDni('');
      } else {
        setNoEncontrado(true);
      }
    } catch (error) {
      console.error("❌ Error buscando cliente:", error);
      setNoEncontrado(true);
    } finally {
      setBuscando(false);
    }
  };

  const limpiarCliente = () => {
    setCliente(null);
    setNoEncontrado(false);
    setDni('');
  };

  return (
    <div className="bg-white p-4 rounded-xl shadow-md flex flex-col gap-4">
      {/* HEADER DE SUCURSAL */}
      <div className="bg-gray-800 text-white p-3 rounded-lg flex items-center gap-2">
        <StoreIcon />
        <span className="font-bold text-lg">
          Sucursal {nombreSucursal || 'Centro'}
        </span>
      </div>

      {/* ZONA DE BÚSQUEDA O CLIENTE ACTIVO */}
      <div className="flex-1">
        {!cliente ? (
          <>
            <div className="flex gap-2">
              <TextField
                fullWidth
                label="DNI del Cliente"
                variant="outlined"
                size="small"
                value={dni}
                onChange={(e) => setDni(e.target.value.replace(/\D/g, '').slice(0, 8))}
                onKeyDown={(e) => e.key === 'Enter' && handleBuscar()}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon color="action" />
                    </InputAdornment>
                  ),
                }}
              />
              <Button
                variant="contained"
                onClick={handleBuscar}
                disabled={buscando}
                sx={{ 
                  backgroundColor: '#1976d2', 
                  boxShadow: 'none',
                  textTransform: 'none',
                  fontWeight: 'bold'
                }}
              >
                {buscando ? 'Buscando...' : 'Buscar'}
              </Button>
            </div>

            {/* ALERTA DE NO ENCONTRADO */}
            {noEncontrado && (
              <Alert 
                severity="warning" 
                className="mt-3"
                sx={{ borderRadius: '10px', alignItems: 'center' }}
              >
                <p className="font-bold text-orange-800 m-0 mb-2">
                  Cliente no encontrado
                </p>
               <Button
                  variant="outlined"
                  color="warning" 
                  fullWidth
                  onClick={() => onOpenNuevoCliente(dni)}
                  sx={{ py: 1.5, borderRadius: '12px', textTransform: 'none', fontWeight: 500 }}
                >
                  ➕ Crear Cliente Nuevo
                </Button>
              </Alert>
            )}
          </>
        ) : (
          <Alert
            severity="success"
            className="flex items-center"
            action={
              <Button
                size="small"
                color="error"
                onClick={limpiarCliente}
                startIcon={<CloseIcon />}
                className="normal-case"
              >
                Cambiar
              </Button>
            }
          >
            <div className="flex items-center gap-2 text-green-900">
              <PersonIcon color="success" />
              <span className="font-bold">{cliente.nombre}</span>
            </div>
          </Alert>
        )}
      </div>
    </div>
  );
};