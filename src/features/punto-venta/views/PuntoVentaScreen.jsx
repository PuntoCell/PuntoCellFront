import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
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
  
  // 2. EXTRAEMOS TODO DEL CONTEXTO REAL
  const { 
    carrito, 
    cliente, 
    datosConfig, 
    setCarrito, 
    setCliente, 
    vaciarTodo 
  } = useVenta();

  const [modalClienteOpen, setModalClienteOpen] = useState(false);
  const [modalCobroOpen, setModalCobroOpen] = useState(false);
  const [dniInicial, setDniInicial] = useState('');
  // --- NUEVOS ESTADOS PARA CATÁLOGOS DE PERMUTA ---
  const [modelos, setModelos] = useState([]);
  const [colores, setColores] = useState([]);
  const [memorias, setMemorias] = useState([]);

  // --- EFECTO PARA CARGAR LOS DATOS AL ABRIR LA CAJA ---
  useEffect(() => {
    const cargarCatalogos = async () => {
      try {
        const [resModelos, resColores, resMemorias] = await Promise.all([
          inventarioService.getModelos(),
          inventarioService.getColores(),
          inventarioService.getMemorias()
        ]);

        // Función para "traducir" lo que manda el back al formato del Select (value/label)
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

  // --- FUNCIONES DE NAVEGACIÓN Y UI ---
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

  // --- LÓGICA DE BÚSQUEDA REAL ---
  const buscarProductoReal = async (termino) => {
  try {
    // Usamos .getAll que es el que tenés definido en inventarioServices.js
    const resultados = await inventarioService.getAll({ search: termino, idSucursal: 1 });
    return resultados; // El service ya devuelve el array limpio ahora
  } catch (error) {
    return [];
  }
};

  // --- LÓGICA DE VENTA FINAL (LA QUE CONECTA CON EL BACK) ---
  const ejecutarVentaFinal = async (payloadVenta) => {
    try {
      // 1. LIMPIAMOS EL PAYLOAD: Lo adaptamos estrictamente a lo que pide el Backend
      const ventaLimpia = {
        Fecha: payloadVenta.Fecha,
        TotalVenta: payloadVenta.TotalVenta,
        
        // 🔥 CORRECCIÓN PARA SQL SERVER: Calculamos el total en ARS y mandamos Costo 0
        TotalVentaARS: payloadVenta.TotalVenta * (datosConfig?.valorDolar || 1),
        TotalCosto: 0,
        
        Observaciones: payloadVenta.ObservacionesVenta || "", 
        EstadoPago: true, 
        IdTurnoCaja: null,
        IdCliente: payloadVenta.IdCliente,
        IdEmpleado: 1,
        IdCotizacionDolar: payloadVenta.IdCotizacionDolar,
        // Limpiamos los detalles
        Detalles: payloadVenta.Detalles.map(d => ({
          Cantidad: d.Cantidad,
          PrecioUnitario: d.PrecioUnitario,
          IdArticulo: d.IdArticulo
        })),
        // Mandamos los pagos
        Pagos: payloadVenta.Pagos
      };

      const resVenta = await ventasService.create(ventaLimpia);
      console.log("✅ Venta registrada en DB:", resVenta);

      // 2. ACTUALIZACIÓN DE STOCK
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
    <div className="w-full min-h-screen p-4 flex flex-col bg-gray-50">
      <div className="flex flex-col lg:flex-row gap-4 flex-1">
        
        {/* PANEL IZQUIERDO: CLIENTE Y TOTAL */}
        <div className="w-full lg:w-1/3 flex flex-col gap-4 order-2 lg:order-1">
          <ClienteSection onOpenNuevoCliente={handleOpenNuevoCliente} />
          <TotalSection onCobrar={handleCobrar} />
        </div>

        {/* PANEL DERECHO: CARRITO / BUSCADOR */}
        <div className="w-full lg:flex-1 order-1 lg:order-2 flex flex-col">
          <CarritoSection onBuscar={buscarProductoReal} />
        </div>

      </div>

      {/* MODALES CON DATOS REALES */}
      <ModalNuevoCliente
        open={modalClienteOpen}
        onClose={handleCloseNuevoCliente}
        dniInicial={dniInicial}
      />

      <ModalCobro
        open={modalCobroOpen}
        onClose={handleCloseCobro}
        onConfirmar={ejecutarVentaFinal} // Pasamos la función de cobro real
        metodosPago={datosConfig.metodosPago} // Viene del Context/Backend
        valorDolar={datosConfig.valorDolar}
        modelos={modelos}
        colores={colores}
        memorias={memorias}
      />
    </div>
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