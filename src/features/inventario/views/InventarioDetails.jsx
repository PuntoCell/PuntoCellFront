import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button, Chip, CircularProgress } from '@mui/material';
import { 
  Info, Edit, ArrowBack, Smartphone, MonetizationOn, Storefront, 
  LocalShipping, CalendarToday, ShoppingCart, Receipt, BatteryChargingFull, Sync, Warning 
} from '@mui/icons-material';
import { inventarioService } from '../../../services/inventarioServices'; // Ajustá la ruta

const InventarioDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  // --- ESTADOS REALES ---
  const [item, setItem] = useState(null);
  const [ventaAsociada, setVentaAsociada] = useState(null); // Esto lo dejamos para cuando hagas el módulo de ventas
  const [cargando, setCargando] = useState(true);
  const isAdmin = true; // Esto después lo podés sacar de tu contexto de usuario/auth

  useEffect(() => {
    const fetchDetalle = async () => {
      try {
        setCargando(true);
        const res = await inventarioService.getById(id);
        
        // 🕵️‍♂️ Detective de datos
        console.log("🔍 Detalle recibido del back:", res);
        
        const data = res.data || res;
        const art = data.articulo || data.Articulo || {};

        // Adaptamos los nombres de las columnas del SQL al componente
        setItem({
          id: data.Id || data.id,
          producto: art.Nombre || 'Equipo sin nombre',
          modelo: art.modelo?.Nombre || '---',
          imei: art.Imei || null,
          color: art.color?.Nombre || 'N/A',
          memoria: art.memoria?.Capacidad || 'N/A',
          bateria: art.Bateria,
          ciclos: art.Ciclos,
          observaciones: data.Observaciones || art.Observaciones,
          precioCosto: data.PrecioCosto || 0,
          precioMayor: data.PrecioMayor || 0,
          precioMenor: data.PrecioMenor || 0,
          sucursal: data.sucursal?.Nombre || 'Sin asignar',
          proveedor: 'Carga pendiente...', // Si después agregás el join con proveedores
          stock: data.Stock || 0,
          createdAt: data.CreatedAt ? new Date(data.CreatedAt).toLocaleString() : '---'
        });

      } catch (error) {
        console.error("Error al cargar detalle:", error);
      } finally {
        setCargando(false);
      }
    };

    if (id) fetchDetalle();
  }, [id]);

  if (cargando) return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50">
      <CircularProgress />
      <p className="mt-4 text-slate-500 font-bold">Buscando en Punto Cell...</p>
    </div>
  );

  if (!item) return <div className="p-10 text-center text-red-500 font-bold mt-20">Error: Producto no encontrado.</div>;

  const colorBateria = item.bateria > 80 ? "success" : item.bateria > 50 ? "warning" : "error";
  const colorStock = item.stock > 0 ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-800";

  return (
    <div className="p-6 bg-slate-50 min-h-screen font-sans">
      <div className="max-w-5xl mx-auto mb-10">

        {/* --- CABECERA Y ACCIONES --- */}
        <div className="bg-white shadow-md border-0 rounded-2xl overflow-hidden">
          <div className="bg-slate-900 text-white px-6 py-4 flex justify-between items-center">
            <h5 className="mb-0 font-bold text-xl flex items-center gap-2">
              <Info /> Ficha Técnica #{item.id}
            </h5>
            <div className="flex gap-2">
              {isAdmin && (
                <Button 
                  variant="outlined" color="inherit" size="small" startIcon={<Edit />}
                  onClick={() => navigate(`/app/inventario/editar/${item.id}`)}
                  className="border-slate-500 text-slate-200 hover:border-white hover:text-white"
                >
                  Editar
                </Button>
              )}
              <Button 
                variant="contained" color="inherit" size="small" startIcon={<ArrowBack />}
                onClick={() => navigate('/app/inventario')}
                className="bg-white text-slate-900 hover:bg-slate-200 font-bold"
              >
                Volver
              </Button>
            </div>
          </div>

          <div className="p-8">
            {/* 1. SECCIÓN DISPOSITIVO */}
            <div className="mb-8">
              <h6 className="text-slate-500 uppercase font-bold text-xs mb-4 border-b border-slate-100 pb-2 flex items-center gap-2">
                <Smartphone fontSize="small" /> Dispositivo / Hardware
              </h6>
              
              <div className="flex flex-col md:flex-row gap-8 items-start">
                <div className="bg-slate-50 rounded-2xl p-8 text-slate-300 border border-slate-100 hidden md:block">
                  <Smartphone sx={{ fontSize: 80 }} />
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 flex-1 w-full">
                  <div className="md:col-span-2">
                    <label className="text-[10px] text-slate-400 font-bold uppercase">Nombre del Equipo</label>
                    <h4 className="font-extrabold text-slate-800 text-2xl">{item.producto}</h4>
                    <p className="text-slate-500 text-sm">{item.modelo}</p>
                  </div>
                  
                  <div className="md:col-span-2">
                    <label className="text-[10px] text-slate-400 font-bold uppercase">IMEI Registrado</label>
                    <div className="text-xl font-mono text-blue-600 font-bold mt-1 tracking-tight">
                      {item.imei || "--- NO POSEE ---"}
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Color</label>
                    <span className="px-3 py-1 bg-white border border-slate-200 rounded text-sm font-bold text-slate-700">🎨 {item.color}</span>
                  </div>
                  
                  <div>
                    <label className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Memoria</label>
                    <span className="px-3 py-1 bg-slate-800 text-white rounded text-sm font-bold">💾 {item.memoria}</span>
                  </div>
                  
                  <div>
                    <label className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Salud Batería</label>
                    {item.bateria !== null ? (
                      <div className="flex items-center gap-1">
                        <BatteryChargingFull color={colorBateria} />
                        <span className={`font-bold text-lg`}>{item.bateria}%</span>
                      </div>
                    ) : <span className="text-slate-400 text-sm">N/A</span>}
                  </div>
                  
                  <div>
                    <label className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Ciclos de Carga</label>
                    {item.ciclos !== null ? (
                      <div className="flex items-center gap-1 text-slate-700 font-bold">
                        <Sync fontSize="small" className="text-slate-400" /> {item.ciclos} cy
                      </div>
                    ) : <span className="text-slate-400 text-sm">N/A</span>}
                  </div>
                </div>
              </div>

              {item.observaciones && (
                <div className="mt-6 bg-amber-50 border border-amber-100 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-1">
                    <Warning className="text-amber-500" fontSize="small" />
                    <span className="text-[10px] font-bold text-amber-700 uppercase">Detalles Estéticos / Técnicos</span>
                  </div>
                  <p className="text-slate-700 text-sm italic">"{item.observaciones}"</p>
                </div>
              )}
            </div>

            {/* 2. SECCIÓN LISTA DE PRECIOS */}
            <div className="bg-slate-50 rounded-2xl border border-slate-200 p-6 mb-8">
              <h6 className="text-slate-500 uppercase font-bold text-xs mb-4 border-b border-slate-200 pb-2 flex items-center gap-2">
                <MonetizationOn fontSize="small" /> Valores de Mercado
              </h6>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center divide-y md:divide-y-0 md:divide-x divide-slate-200">
                {isAdmin && (
                  <div className="pt-2 md:pt-0">
                    <label className="text-[10px] text-slate-400 font-bold uppercase">Costo de Ingreso</label>
                    <h5 className="text-slate-400 font-bold text-xl mt-1">U$S {item.precioCosto.toLocaleString()}</h5>
                  </div>
                )}
                <div className={`pt-4 md:pt-0 ${!isAdmin ? 'md:border-none' : ''}`}>
                  <label className="text-[10px] text-slate-400 font-bold uppercase">Precio Mayorista</label>
                  <h5 className="text-slate-700 font-bold text-xl mt-1">U$S {item.precioMayor.toLocaleString()}</h5>
                </div>
                <div className="pt-4 md:pt-0">
                  <label className="text-[10px] text-emerald-500 font-bold uppercase italic">Precio Público Final</label>
                  <h3 className="text-emerald-600 font-black text-3xl mt-1">U$S {item.precioMenor.toLocaleString()}</h3>
                </div>
              </div>
            </div>

            {/* 3. SECCIÓN UBICACIÓN */}
            <div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                <div className="flex items-center gap-4">
                  <div className="bg-blue-50 p-3 rounded-lg text-blue-600">
                    <Storefront />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-400 font-bold uppercase block">Ubicación Actual</label>
                    <span className="font-bold text-slate-800 text-lg">{item.sucursal}</span>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className={`p-3 rounded-lg font-bold ${colorStock}`}>
                    {item.stock} UN.
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-400 font-bold uppercase block">Estado del Stock</label>
                    <span className="text-sm font-bold">{item.stock > 0 ? "Disponible para venta" : "Sin unidades"}</span>
                  </div>
                </div>
              </div>
              
              <div className="text-right mt-10 text-[10px] text-slate-400 italic flex justify-end items-center gap-1 border-t border-slate-100 pt-4">
                <CalendarToday fontSize="inherit" /> Registrado: {item.createdAt}
              </div>
            </div>

          </div>
        </div>

        {/* --- SECCIÓN VENTA (Se activa si el stock es 0) --- */}
        {item.stock === 0 && ventaAsociada && (
          <div className="mt-6 bg-white border-l-4 border-orange-500 shadow-sm rounded-xl p-5 flex items-center gap-4">
            <div className="bg-orange-50 p-3 rounded-full text-orange-500">
              <ShoppingCart fontSize="large" />
            </div>
            <div className="flex-1">
              <h5 className="font-bold text-slate-800">Producto Vendido</h5>
              <p className="text-slate-500 text-sm">
                Vendido el <strong>{ventaAsociada.fecha}</strong> a <strong>{ventaAsociada.clienteNombre}</strong>.
              </p>
            </div>
            <Button 
              variant="contained" size="small" className="bg-slate-800 font-bold"
              startIcon={<Receipt />} onClick={() => navigate(`/app/ventas/detalle/${ventaAsociada.idTicket}`)}
            >
              VER TICKET
            </Button>
          </div>
        )}

      </div>
    </div>
  );
};

export default InventarioDetails;