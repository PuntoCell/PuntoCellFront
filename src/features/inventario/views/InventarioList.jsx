import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Button, TextField, Dialog, DialogTitle, DialogContent, 
  DialogActions, IconButton, Switch, FormControlLabel, Select, MenuItem,
  CircularProgress, Tooltip
} from '@mui/material';
import { 
  Search, Add, Edit, Visibility, LocalShipping, 
  Store, Lock, QrCode2, Sync, PointOfSale
} from '@mui/icons-material';
import { inventarioService } from '../../../services/inventarioServices'; 

const InventarioList = () => {
  const navigate = useNavigate();

  // --- COTIZACIÓN DEL DÓLAR (Para replicar tu lógica de C#) ---
  const DOLAR_HOY = 1000; 

  // --- ESTADOS DE UI ---
  const [sucursalActual, setSucursalActual] = useState(1);
  const miSucursalReal = 1;
  const esMiStock = sucursalActual === miSucursalReal;
  const [mostrarAgotados, setMostrarAgotados] = useState(false);
  const [busqueda, setBusqueda] = useState('');
  const [openModal, setOpenModal] = useState(false);
  const [productoTransferir, setProductoTransferir] = useState(null);

  // --- NUEVOS ESTADOS PARA EL BACKEND ---
  const [inventario, setInventario] = useState([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    cargarInventario();
  }, [sucursalActual]);

  const cargarInventario = async () => {
    try {
      setCargando(true);
      const res = await inventarioService.getAll({ IdSucursal: sucursalActual });
      const datosBackend = res.data || res || [];

      // ADAPTADOR (SQL -> UI)
      const inventarioAdaptado = datosBackend.map(row => {
        const art = row.articulo || row.Articulo || {};
        return {
          id: row.Id || row.id,
          idArticulo: art.Id || art.id,
          producto: art.Nombre || 'Equipo sin nombre',
          modelo: art.modelo?.Nombre || '', 
          imei: art.Imei || null,
          color: art.color?.Nombre || null, 
          memoria: art.memoria?.Capacidad || null,
          bateria: art.Bateria || null,
          ciclos: art.Ciclos || null,
          stock: row.Stock || 0,
          precioMenor: row.PrecioMenor || row.PrecioCosto || 0, 
          esSerializado: art.EsSerializado || false
        };
      });

      setInventario(inventarioAdaptado);
    } catch (error) {
      console.error("Error al cargar el inventario real:", error);
    } finally {
      setCargando(false);
    }
  };

  const inventarioFiltrado = inventario.filter(item => {
    const coincideBusqueda = item.producto.toLowerCase().includes(busqueda.toLowerCase()) || 
                             (item.imei && item.imei.includes(busqueda));
    const coincideStock = mostrarAgotados ? true : item.stock > 0;
    return coincideBusqueda && coincideStock;
  });

  const abrirTransferencia = (item) => {
    setProductoTransferir({ ...item, cantidadPedir: 1 });
    setOpenModal(true);
  };

  const confirmarTraspaso = async () => {
    try {
      const payload = {
        IdArticulo: productoTransferir.idArticulo,
        IdSucursalOrigen: sucursalActual,
        IdSucursalDestino: sucursalActual === 1 ? 2 : 1, // Si estoy en Centro, mando a La Calera y viceversa
        Cantidad: productoTransferir.cantidadPedir,
        IdEmpleado: 1 // Acá iría el ID tuyo o del técnico logueado
      };

      // Llamamos a la nueva ruta especial que creamos en el backend
      // (Asegurate de tener este endpoint mapeado en tus services de React)
      await inventarioService.ejecutarTraspaso(payload);

      alert(`✅ ¡Traspaso completado! Se enviaron ${payload.Cantidad} unidades.`);
      setOpenModal(false);
      cargarInventario(); // Recargamos la tabla para ver el stock actualizado

    } catch (error) {
      console.error("Error en traspaso:", error);
      alert("❌ Hubo un error al procesar la transferencia.");
    }
  };

  if (cargando) {
    return <div className="min-h-screen flex items-center justify-center bg-gray-50"><CircularProgress /></div>;
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen font-sans">
      
      {/* 1. HEADER Y SELECTOR DE SUCURSAL */}
      <div className={`bg-white p-5 rounded-xl shadow-sm border-t-4 mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 ${esMiStock ? 'border-t-blue-500' : 'border-t-orange-400'}`}>
        <div>
          <h6 className={`text-xs font-bold uppercase mb-1 ${esMiStock ? 'text-blue-600' : 'text-orange-500'}`}>
            {esMiStock ? <><Store fontSize="small" className="mr-1"/> Estás en tu sucursal</> : <><Lock fontSize="small" className="mr-1"/> Modo Lectura: Sucursal Ajena</>}
          </h6>
          <h3 className={`text-2xl font-bold ${esMiStock ? 'text-slate-800' : 'text-orange-600'}`}>
            {sucursalActual === 1 ? 'Centro (Córdoba)' : 'La Calera'}
          </h3>
        </div>

        <div className="flex items-center justify-between w-full sm:w-auto gap-3 bg-slate-50 p-2 rounded-lg border border-slate-200">
          <span className="text-sm font-bold text-slate-500 whitespace-nowrap">Ver Stock de:</span>
          <Select 
            size="small" 
            value={sucursalActual} 
            onChange={(e) => setSucursalActual(e.target.value)}
            className="bg-white font-bold flex-1 sm:flex-none sm:min-w-[150px]"
          >
            <MenuItem value={1}>Centro (Córdoba)</MenuItem>
            <MenuItem value={2}>La Calera</MenuItem>
          </Select>
        </div>
      </div>

      {/* 2. BARRA DE BÚSQUEDA Y BOTONES */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto flex-1">
          <TextField 
            placeholder="Buscar equipo, modelo, IMEI..." 
            size="small" 
            fullWidth
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            InputProps={{ startAdornment: <Search className="text-slate-400 mr-2" /> }}
            className="bg-white shadow-sm"
          />
          <div className="bg-white px-4 py-1.5 rounded-lg border border-slate-200 shadow-sm whitespace-nowrap self-start sm:self-auto">
            <FormControlLabel 
              control={<Switch size="small" checked={mostrarAgotados} onChange={(e) => setMostrarAgotados(e.target.checked)} />} 
              label={<span className="text-sm font-bold text-slate-600">Ver Agotados</span>} 
            />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2 w-full lg:w-auto">
          <Button 
            variant="outlined" color="success" startIcon={<PointOfSale />}
            onClick={() => navigate('/app/punto-venta')} 
            className="w-full sm:w-auto bg-white font-bold border-green-600 text-green-600 hover:bg-green-50"
          >
            Ir a Caja
          </Button>
          {(esMiStock) && (
            <Button 
              variant="contained" color="primary" startIcon={<Add />}
              onClick={() => navigate('/app/inventario/nuevo')} 
              className="w-full sm:w-auto font-bold shadow-sm bg-blue-600 hover:bg-blue-700"
            >
              Nuevo Ingreso
            </Button>
          )}
        </div>
      </div>

      {/* 3. TABLA PRINCIPAL (Traducción exacta de Bootstrap a Tailwind) */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left align-middle">
            {/* table-light */}
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-700">
              <tr>
                <th className="p-3 pl-4 font-semibold">Dispositivo / IMEI</th>
                <th className="p-3 font-semibold">Características</th>
                <th className="p-3 font-semibold text-center">Stock</th>
                <th className="p-3 font-semibold">Precio Venta</th>
                <th className="p-3 pr-4 font-semibold text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {inventarioFiltrado.length === 0 ? (
                <tr><td colSpan="5" className="p-8 text-center text-slate-500">No se encontraron productos en la base de datos.</td></tr>
              ) : (
                inventarioFiltrado.map((item) => {
                  
                  // Lógica de variables de C# pasada a JS
                  const precioArs = item.precioMenor * DOLAR_HOY;
                  const opacidad = item.stock === 0 ? 'opacity-50' : '';
                  const claseBateria = item.bateria > 80 ? 'bg-green-500 text-white' : 'bg-yellow-400 text-slate-900';
                  const claseStock = item.stock <= 2 ? 'bg-red-500 text-white' : 'bg-slate-100 text-slate-800 border border-slate-200';

                  return (
                    <tr key={item.id} className={`hover:bg-slate-50 transition-colors ${opacidad}`}>
                      
                      {/* 1. DISPOSITIVO / IMEI (Actualizado) */}
                      <td className="p-3 pl-4">
                        {/* Nombre del equipo principal */}
                        <div className="font-bold text-slate-800 leading-tight">
                          {item.producto}
                        </div>

                        {/* IMEI en gris justo debajo del nombre */}
                        {item.imei && (
                          <div className="text-[11px] text-slate-400 font-mono leading-none mt-0.5 uppercase tracking-tighter">
                            {item.imei}
                          </div>
                        )}

                        {/* Modelo/Características adicionales en un gris intermedio */}
                        <div className="text-xs text-slate-500 mt-1 italic">
                          {item.modelo}
                        </div>
                      </td>

                      {/* Características (Badges de Bootstrap) */}
                      <td className="p-3">
                        <div className="flex flex-wrap gap-1.5 items-center">
                          {item.color && (
                            <span className="inline-block px-2 py-0.5 text-xs font-semibold bg-white text-slate-800 border border-slate-200 rounded">
                              🎨 {item.color}
                            </span>
                          )}
                          {item.memoria && (
                            <span className="inline-block px-2 py-0.5 text-xs font-semibold bg-slate-800 text-white rounded">
                              💾 {item.memoria}
                            </span>
                          )}
                          {item.bateria !== null && (
                            <span className={`inline-block px-2 py-0.5 text-xs font-semibold rounded ${claseBateria}`}>
                              🔋 {item.bateria}%
                            </span>
                          )}
                          {item.ciclos !== null && (
                            <span className="inline-block px-2 py-0.5 text-xs font-semibold bg-cyan-100 text-cyan-800 border border-cyan-200 rounded" title="Ciclos de carga">
                              <Sync fontSize="inherit" className="mr-1 mb-0.5 align-middle"/>{item.ciclos} cy
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Stock (rounded-pill px-3) */}
                      <td className="p-3 text-center">
                        <span className={`inline-block px-3 py-1 text-xs font-bold rounded-full ${claseStock}`}>
                          {item.stock} un.
                        </span>
                      </td>

                      {/* Precio Venta (text-success fs-5 y text-muted) */}
                      <td className="p-3">
                        <div className="font-bold text-green-600 text-lg">U$S {item.precioMenor.toLocaleString()}</div>
                        <div className="text-sm text-slate-500">AR$ {precioArs.toLocaleString()}</div>
                      </td>

                      {/* Acciones (btn-group y botones outline) */}
                      <td className="p-3 pr-4 text-right">
                        <div className="inline-flex gap-1">
                          {esMiStock ? (
                            <>
                              <Tooltip title="Editar">
                                <IconButton 
                                  size="small" 
                                  onClick={() => navigate(`/app/inventario/editar/${item.id}`)}
                                  sx={{ border: '1px solid #e2e8f0', borderRadius: '6px', color: '#3b82f6' }}
                                >
                                  <Edit fontSize="small" />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Ver Detalle">
                                <IconButton 
                                  size="small" 
                                  onClick={() => navigate(`/app/inventario/detalle/${item.id}`)}
                                  sx={{ border: '1px solid #e2e8f0', borderRadius: '6px', color: '#64748b' }}
                                >
                                  <Visibility fontSize="small" />
                                </IconButton>
                              </Tooltip>
                            </>
                          ) : (
                            <Tooltip title="Solicitar Traspaso">
                              <Button 
                                variant="contained" 
                                size="small" 
                                sx={{ backgroundColor: '#f59e0b', '&:hover': { backgroundColor: '#d97706' }, minWidth: '40px', padding: '4px 8px' }}
                                onClick={() => abrirTransferencia(item)}
                              >
                                <LocalShipping fontSize="small" />
                              </Button>
                            </Tooltip>
                          )}
                        </div>
                      </td>

                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 4. MODAL DE TRANSFERENCIA */}
      <Dialog open={openModal} onClose={() => setOpenModal(false)} maxWidth="xs" fullWidth>
        <DialogTitle className="bg-orange-500 text-white font-bold flex items-center">
          <LocalShipping className="mr-2" /> Solicitar Transferencia
        </DialogTitle>
        <DialogContent className="pt-6 text-center">
          <p className="text-slate-500 text-sm mb-1">Vas a solicitar el producto:</p>
          <h4 className="font-bold text-xl text-blue-600 mb-4">{productoTransferir?.producto}</h4>
          
          {productoTransferir?.esSerializado ? (
            <div className="bg-blue-50 text-blue-800 p-3 rounded-lg text-sm border border-blue-200">
              <strong>Producto Único:</strong> Se transferirá la unidad completa (Stock: 1).
            </div>
          ) : (
            <div className="text-left">
              <label className="font-bold text-sm text-slate-700">Cantidad a transferir</label>
              <div className="flex items-center mt-2">
                <Button variant="outlined" onClick={() => setProductoTransferir({...productoTransferir, cantidadPedir: Math.max(1, productoTransferir.cantidadPedir - 1)})}>-</Button>
                <TextField 
                  value={productoTransferir?.cantidadPedir} 
                  inputProps={{ className: "text-center font-bold" }}
                  className="mx-2 w-20"
                />
                <Button variant="outlined" onClick={() => setProductoTransferir({...productoTransferir, cantidadPedir: Math.min(productoTransferir.stock, productoTransferir.cantidadPedir + 1)})}>+</Button>
              </div>
              <div className="text-right text-xs text-slate-500 mt-1">
                Stock máximo: <strong>{productoTransferir?.stock}</strong>
              </div>
            </div>
          )}
        </DialogContent>
        <DialogActions className="p-4 bg-slate-50">
          <Button onClick={() => setOpenModal(false)} color="inherit">Cancelar</Button>
          <Button variant="contained" onClick={confirmarTraspaso} color="warning" className="bg-orange-500 font-bold">
            Confirmar Traspaso
          </Button>
        </DialogActions>
      </Dialog>

    </div>
  );
};

export default InventarioList;