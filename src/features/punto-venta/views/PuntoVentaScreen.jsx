import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box } from '@mui/material';
import { VentaProvider, useVenta } from '../context/VentaContext';
import { ClienteSection } from '../components/ClienteSection';
import { CarritoSection } from '../components/CarritoSection';
import { TotalSection } from '../components/TotalSection';
import { ModalNuevoCliente } from '../modals/ModalNuevoCliente';
import { ModalCobro } from '../modals/ModalCobro';

import { inventarioService } from '../../../services/inventarioServices';
import { ventasService } from '../../../services/ventasServices';

const PuntoVentaContent = () => {
  const navigate = useNavigate();
  
  const { 
    carrito, 
    cliente, 
    datosConfig, 
    vaciarTodo 
  } = useVenta();

  const [modalClienteOpen, setModalClienteOpen] = useState(false);
  const [modalCobroOpen, setModalCobroOpen] = useState(false);
  const [dniInicial, setDniInicial] = useState('');
  const [modelos, setModelos] = useState([]);
  const [colores, setColores] = useState([]);
  const [memorias, setMemorias] = useState([]);

  useEffect(() => {
    const cargarCatalogos = async () => {
      try {
        const [resModelos, resColores, resMemorias] = await Promise.all([
          inventarioService.getModelos(),
          inventarioService.getColores(),
          inventarioService.getMemorias()
        ]);

        const mapearDatos = (res) => {
          let data = res.data || res || [];
          if (data.data && Array.isArray(data.data)) data = data.data; 
          return data.map(item => {
            const obj = item.dataValues || item;
            return {
              value: obj.Id || obj.id,
              label: obj.Nombre || obj.nombre || obj.Capacidad || obj.capacidad || obj.Valor || obj.Tamanio || 'Sin dato'
            };
          });
        };

        setModelos(mapearDatos(resModelos));
        setColores(mapearDatos(resColores));
        setMemorias(mapearDatos(resMemorias));
      } catch (error) {
        console.error("❌ Error cargando catálogos para permutas:", error);
      }
    };

    cargarCatalogos();
  }, []);

  const handleOpenNuevoCliente = (dni) => {
    setDniInicial(dni);
    setModalClienteOpen(true);
  };

  const handleCloseNuevoCliente = () => {
    setModalClienteOpen(false);
    setDniInicial('');
  };

  const handleCobrar = () => {
    if (carrito.length === 0) return alert("El carrito está vacío");
    setModalCobroOpen(true);
  };

  const handleCloseCobro = () => {
    setModalCobroOpen(false);
  };

  const buscarProductoReal = async (termino) => {
    try {
      const resultados = await inventarioService.getAll({ search: termino, idSucursal: 1 });
      return resultados;
    } catch (error) {
      return [];
    }
  };

  const ejecutarVentaFinal = async (payloadVenta) => {
    try {
      const ventaLimpia = {
        Fecha: payloadVenta.Fecha,
        TotalVenta: payloadVenta.TotalVenta,
        TotalVentaARS: payloadVenta.TotalVenta * (datosConfig?.valorDolar || 1),
        TotalCosto: 0,
        Observaciones: payloadVenta.ObservacionesVenta || "", 
        EstadoPago: true, 
        IdTurnoCaja: null,
        IdCliente: payloadVenta.IdCliente,
        IdEmpleado: 1,
        IdCotizacionDolar: payloadVenta.IdCotizacionDolar,
        Detalles: payloadVenta.Detalles.map(d => ({
          Cantidad: d.Cantidad,
          PrecioUnitario: d.PrecioUnitario,
          IdArticulo: d.IdArticulo
        })),
        Pagos: payloadVenta.Pagos
      };

      const resVenta = await ventasService.create(ventaLimpia);
      console.log("✅ Venta registrada en DB:", resVenta);

      for (const item of carrito) {
        await inventarioService.update(item.IdInventario, {
          Stock: item.StockMax - item.Cantidad
        });
      }

      alert("🚀 ¡Venta realizada con éxito!");
      vaciarTodo();
      handleCloseCobro();

    } catch (error) {
      console.error("❌ Error en el proceso de cobro:", error);
      alert("Hubo un error al procesar la venta. Revisá la consola.");
    }
  };

  return (
    <Box sx={{ width: '100%', minHeight: '95%', p: { xs: 2, md: 3 }, display: 'flex', flexDirection: 'column', bgcolor: 'grey.50'}}>
      <Box sx={{ display: 'flex', flexDirection: { xs: 'column', lg: 'row' }, gap: 3, flex: 1}}>
        
        {/* PANEL IZQUIERDO: CLIENTE Y TOTAL */}
        <Box sx={{ width: { xs: '100%', lg: '33.333%' }, display: 'flex', flexDirection: 'column', gap: 3, order: { xs: 2, lg: 1 } }}>
          <ClienteSection onOpenNuevoCliente={handleOpenNuevoCliente} />
          <TotalSection onCobrar={handleCobrar} />
        </Box>

        {/* PANEL DERECHO: CARRITO / BUSCADOR */}
        <Box sx={{ width: '100%', flex: { lg: 1 }, display: 'flex', flexDirection: 'column', order: { xs: 1, lg: 2 } }}>
          <CarritoSection onBuscar={buscarProductoReal} />
        </Box>

      </Box>

      {/* MODALES CON DATOS REALES */}
      <ModalNuevoCliente
        open={modalClienteOpen}
        onClose={handleCloseNuevoCliente}
        dniInicial={dniInicial}
      />

      <ModalCobro
        open={modalCobroOpen}
        onClose={handleCloseCobro}
        onConfirmar={ejecutarVentaFinal}
        metodosPago={datosConfig.metodosPago}
        valorDolar={datosConfig.valorDolar}
        modelos={modelos}
        colores={colores}
        memorias={memorias}
      />
    </Box>
  );
};

export const PuntoVentaScreen = () => {
  return (
    <VentaProvider idSucursal={1} nombreSucursal="Punto Cell Centro">
      <PuntoVentaContent />
    </VentaProvider>
  );
};

export default PuntoVentaScreen;