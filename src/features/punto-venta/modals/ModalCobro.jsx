import { useState, useEffect } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, Button, Typography, Alert, Paper,
  List, ListItem, ListItemText, IconButton, Divider,
  Select, MenuItem, FormControl, InputLabel, Box
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import DeleteIcon from '@mui/icons-material/Delete';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import AddIcon from '@mui/icons-material/Add';
import { useVenta } from '../context/VentaContext';

const formatArs = new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS' });

export const ModalCobro = ({ open, onClose, metodosPago, modelos, colores, memorias, onConfirmar }) => {
  const {
    carrito, totalVenta, pagos, setPagos, dolarGlobal, 
    cliente, idSucursal
  } = useVenta();

  const [bonificacion, setBonificacion] = useState(0);
  const [motivoBonif, setMotivoBonif] = useState('');
  const [observaciones, setObservaciones] = useState('');
  
  const [metodoPago, setMetodoPago] = useState(''); 
  const [montoPago, setMontoPago] = useState('');
  const [subTransferencias, setSubTransferencias] = useState([]);
  const [banco, setBanco] = useState('');
  const [subMonto, setSubMonto] = useState('');
  const [permuta, setPermuta] = useState({
    idModelo: '', idColor: '', idMemoria: '', bateria: '', ciclos: '', imei: '', observacion: ''
  });
  const [fechaVencimiento, setFechaVencimiento] = useState('');

  const totalAjustado = totalVenta - bonificacion;
  const totalPagado = pagos.reduce((sum, p) => sum + p.Monto, 0);
  const restante = totalAjustado - totalPagado;

  useEffect(() => {
    if (open) {
      setPagos([]); setBonificacion(0); setMontoPago(totalVenta.toFixed(2));
      setSubTransferencias([]); setFechaVencimiento('');
      setPermuta({ idModelo: '', idColor: '', idMemoria: '', bateria: '', ciclos: '', imei: '', observacion: '' });
      
      if (metodosPago && metodosPago.length > 0) {
        setMetodoPago(metodosPago[0].value);
      } else {
        setMetodoPago('');
      }
    }
  }, [open, totalVenta, metodosPago]);

  const metodoSeleccionado = metodosPago?.find(m => m.value === metodoPago);
  const esTransferencia = metodoSeleccionado?.label?.toLowerCase().includes('transferencia');
  const esPermuta = metodoSeleccionado?.label?.toLowerCase().includes('permuta');
  const esCredito = metodoSeleccionado?.label?.toLowerCase().includes('cuotas');

  const agregarSubTransferencia = () => {
    if (!banco || !subMonto) return alert('Completá banco y monto');
    const monto = parseFloat(subMonto);
    if (isNaN(monto) || monto <= 0) return alert('Monto inválido');
    setSubTransferencias([...subTransferencias, { banco, monto }]);
    setBanco(''); setSubMonto('');
  };

  useEffect(() => {
    if (esTransferencia) setMontoPago(subTransferencias.reduce((sum, t) => sum + t.monto, 0).toFixed(2));
  }, [subTransferencias, esTransferencia]);

  const eliminarSubTransferencia = (index) => setSubTransferencias(subTransferencias.filter((_, i) => i !== index));

  const agregarPago = () => {
    const monto = parseFloat(montoPago);
    if (isNaN(monto) || monto <= 0) return alert('Ingresá un monto válido');

    let observacionPago = ''; let esApple = false; let datosExtra = {};

    if (esTransferencia && subTransferencias.length === 0) return alert('Agregá al menos una cuenta de transferencia');

    if (esPermuta) {
      if (!permuta.idModelo || !permuta.idColor || !permuta.idMemoria) return alert('Faltan datos del equipo');
      if (!permuta.imei) return alert('El IMEI es OBLIGATORIO');
      if (!permuta.bateria) return alert('Falta porcentaje de batería');
      if (!permuta.observacion) return alert('Falta observación');

      esApple = true;
      const modeloText = modelos?.find(m => m.value === permuta.idModelo)?.label || '';
      const memoriaText = memorias?.find(m => m.value === permuta.idMemoria)?.label || '';
      observacionPago = `Toma: ${modeloText} ${memoriaText} - IMEI: ${permuta.imei} (Bat: ${permuta.bateria}% / ${permuta.ciclos || 0} cy - ${permuta.observacion})`;
      datosExtra = {
        idModelo: parseInt(permuta.idModelo) || null, idColor: parseInt(permuta.idColor) || null,
        idMemoria: parseInt(permuta.idMemoria) || null, bateria: permuta.bateria,
        ciclos: permuta.ciclos ? parseInt(permuta.ciclos) : null, detalleEstado: permuta.observacion, imei: permuta.imei
      };
    }

    if (esCredito) {
      if (!fechaVencimiento) return alert('Seleccioná FECHA LÍMITE');
      const partes = fechaVencimiento.split('-');
      observacionPago = `A Pagar antes del: ${partes[2]}/${partes[1]}/${partes[0]}`;
      datosExtra.fechaVencimiento = fechaVencimiento;
    }

    if (esTransferencia) observacionPago = 'Destinos: ' + subTransferencias.map(t => `${t.banco} ($${t.monto.toFixed(2)})`).join(' + ');

    setPagos([...pagos, { IdMetodoPago: parseInt(metodoPago), NombreMetodo: metodoSeleccionado?.label || 'Pago', Monto: monto, Cotizacion: dolarGlobal, Observacion: observacionPago, EsApple: esApple, ...datosExtra }]);
    setMontoPago(''); setSubTransferencias([]); setFechaVencimiento('');
    setPermuta({ idModelo: '', idColor: '', idMemoria: '', bateria: '', ciclos: '', imei: '', observacion: '' });
  };

  const eliminarPago = (index) => setPagos(pagos.filter((_, i) => i !== index));

  const procesarVenta = async () => {
    if (restante > 0.01) return alert(`⚠️ Aún falta cubrir U$S ${restante.toFixed(2)}`);
    if (pagos.length === 0) return alert('No hay pagos registrados');

    const ventaRequest = {
      Fecha: new Date().toISOString(),
      IdCliente: parseInt(cliente?.id) || 1, 
      IdEmpleado: 1, 
      IdSucursal: parseInt(idSucursal) || 1,
      IdTurnoCaja: 1, 
      IdCotizacionDolar: 1,
      TotalVenta: totalAjustado,
      ObservacionesVenta: observaciones,
      Bonificacion: bonificacion,
      MotivoBonificacion: motivoBonif,
      
      Detalles: carrito.map(item => ({
        IdArticulo: parseInt(item.IdArticulo),
        Cantidad: parseInt(item.Cantidad),
        PrecioUnitario: parseFloat(item.PrecioUnitario),
        Subtotal: parseFloat(item.Subtotal)
      })),

      Pagos: pagos.map(p => ({
        IdMetodoPago: p.IdMetodoPago,
        Monto: p.Monto,
        Cotizacion: p.Cotizacion,
        Observacion: p.Observacion
      }))
    };

    onConfirmar(ventaRequest);
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xl" fullWidth>
      <DialogTitle sx={{ bgcolor: '#1976d2', color: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 2 }}>
        <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1, fontWeight: 'bold' }}>
          💵 Finalizar Venta
        </Typography>
        <IconButton onClick={onClose} sx={{ color: 'white' }}><CloseIcon /></IconButton>
      </DialogTitle>

      <DialogContent sx={{ p: 0 }}>
        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, width: '100%', minHeight: 600 }}>
          
          <Box sx={{ width: { xs: '100%', md: '33.333%' }, p: 3, bgcolor: 'grey.50', borderRight: { md: '1px solid #e0e0e0' }, borderBottom: { xs: '1px solid #e0e0e0', md: 'none' }, display: 'flex', flexDirection: 'column' }}>
            <Typography variant="h6" color="primary" sx={{ fontWeight: 'bold', mb: 3 }}>
              🏷️ Ajustes
            </Typography>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, flex: 1 }}>
              <TextField label="Bonificación ($)" type="number" fullWidth size="small" value={bonificacion || ''} onChange={(e) => setBonificacion(Math.min(parseFloat(e.target.value) || 0, totalVenta))}
                InputProps={{ startAdornment: <Typography sx={{ color: '#ed6c02', fontWeight: 'bold', mr: 1 }}>-</Typography> }} />
              <TextField label="Motivo del descuento" fullWidth size="small" value={motivoBonif} onChange={(e) => setMotivoBonif(e.target.value)} placeholder="Ej: Atención comercial..." />
              <TextField label="Observaciones" multiline rows={3} fullWidth size="small" value={observaciones} onChange={(e) => setObservaciones(e.target.value)} placeholder="Notas internas..." />
            </Box>

            <Divider sx={{ my: 2 }} />

            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="caption" color="text.secondary">Total Venta</Typography>
              <Typography variant="h5" sx={{ fontWeight: 'bold' }}>U$S {totalVenta.toFixed(2)}</Typography>
              {bonificacion > 0 && <Typography variant="caption" sx={{ color: '#d32f2f', display: 'block' }}>(Desc. - U$S {bonificacion.toFixed(2)})</Typography>}

              <Alert severity="success" sx={{ mt: 2, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <Typography variant="caption" sx={{ fontWeight: 'bold' }}>TOTAL A PAGAR</Typography>
                <Typography variant="h4" sx={{ fontWeight: 'bold', color: 'success.dark' }}>U$S {totalAjustado.toFixed(2)}</Typography>
              </Alert>
            </Box>
          </Box>

          <Box sx={{ width: { xs: '100%', md: '33.333%' }, p: 3, bgcolor: 'white', borderRight: { md: '1px solid #e0e0e0' }, borderBottom: { xs: '1px solid #e0e0e0', md: 'none' }, display: 'flex', flexDirection: 'column' }}>
            <Typography variant="h6" color="text.secondary" sx={{ fontWeight: 'bold', mb: 3 }}>
              Pagos Registrados
            </Typography>

            <Paper variant="outlined" sx={{ flex: 1, overflow: 'auto', minHeight: 300, mb: 3, bgcolor: '#fafafa' }}>
              {pagos.length === 0 ? (
                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'grey.400', opacity: 0.7 }}>
                  <Typography sx={{ fontSize: '2.25rem', mb: 1 }}>💸</Typography>
                  <Typography>Aún no hay pagos cargados</Typography>
                </Box>
              ) : (
                <List dense>
                  {pagos.map((pago, index) => (
                    <ListItem key={index} secondaryAction={<IconButton onClick={() => eliminarPago(index)} color="error" size="small"><DeleteIcon /></IconButton>} sx={{ borderBottom: '1px solid #f0f0f0', '&:last-child': { borderBottom: 'none' } }}>
                      <ListItemText
                        primary={
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <CheckCircleIcon color="success" fontSize="small" />
                            <Typography sx={{ fontWeight: 'bold', fontSize: '0.875rem', color: 'grey.800' }}>{pago.NombreMetodo}</Typography>
                          </Box>
                        }
                        secondary={
                          <Box sx={{ display: 'flex', flexDirection: 'column', mt: 0.5 }}>
                            {pago.Observacion && <Typography sx={{ fontSize: '0.75rem', color: 'grey.500' }}>{pago.Observacion}</Typography>}
                            <Box sx={{ mt: 0.5 }}>
                              <Typography component="span" sx={{ fontWeight: 'bold', color: 'grey.900' }}>U$S {pago.Monto.toFixed(2)}</Typography>
                              <Typography component="span" sx={{ fontSize: '0.75rem', color: 'grey.400', ml: 1 }}>≈ {formatArs.format(pago.Monto * pago.Cotizacion)}</Typography>
                            </Box>
                          </Box>
                        }
                      />
                    </ListItem>
                  ))}
                </List>
              )}
            </Paper>

            <Box sx={{ p: 2, bgcolor: 'grey.50', borderRadius: 3, border: '1px solid #e0e0e0' }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', borderBottom: '1px solid #e0e0e0', pb: 1, mb: 1, color: 'grey.700' }}>
                <Typography>Pagado:</Typography>
                <Typography sx={{ color: 'success.main' }}>U$S {totalPagado.toFixed(2)}</Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', color: restante <= 0 ? 'success.main' : 'error.main' }}>
                <Typography variant="h6">Resta:</Typography>
                <Typography variant="h6">{restante <= 0 ? `¡CUBIERTO! (${Math.abs(restante).toFixed(2)} a favor)` : `U$S ${restante.toFixed(2)}`}</Typography>
              </Box>
            </Box>
          </Box>

          <Box sx={{ width: { xs: '100%', md: '33.333%' }, p: 3, bgcolor: 'grey.50', display: 'flex', flexDirection: 'column' }}>
            <Typography variant="h6" sx={{ color: '#2e7d32', fontWeight: 'bold', mb: 3 }}>
              Agregar Nuevo Pago
            </Typography>

            <Paper elevation={2} sx={{ p: 3, borderRadius: 3 }}>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <FormControl fullWidth size="small">
                  <InputLabel>Forma de Pago</InputLabel>
                  <Select 
                    value={metodoPago || ''} 
                    onChange={(e) => { 
                      setMetodoPago(e.target.value); 
                      setSubTransferencias([]); 
                      setPermuta({ idModelo: '', idColor: '', idMemoria: '', bateria: '', ciclos: '', imei: '', observacion: '' }); 
                      setFechaVencimiento(''); 
                    }} 
                    label="Forma de Pago"
                  >
                    {metodosPago?.map(m => <MenuItem key={m.value} value={m.value}>{m.label}</MenuItem>)}
                  </Select>
                </FormControl>

                <Box>
                  <TextField label="Monto (U$S)" type="number" fullWidth size="small" value={montoPago} onChange={(e) => setMontoPago(e.target.value)} disabled={esTransferencia}
                    InputProps={{ startAdornment: <Typography sx={{ bgcolor: '#2e7d32', color: 'white', px: 1.5, py: 0.5, borderRadius: 1, mr: 1, fontSize: '0.875rem' }}>U$S</Typography> }} />
                  <Typography variant="caption" sx={{ textAlign: 'right', display: 'block', color: 'text.secondary', mt: 0.5 }}>
                    ≈ {formatArs.format((parseFloat(montoPago) || 0) * dolarGlobal)}
                  </Typography>
                </Box>

                {esTransferencia && (
                  <Alert severity="info" sx={{ p: 2 }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 'bold', textAlign: 'center', mb: 2 }}>Desglose de Transferencias</Typography>
                    
                    <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: 1, mb: 1.5 }}>
                      <Box sx={{ gridColumn: { xs: 'span 12', sm: 'span 5' } }}><TextField label="Banco" size="small" fullWidth value={banco} onChange={(e) => setBanco(e.target.value)} /></Box>
                      <Box sx={{ gridColumn: { xs: 'span 8', sm: 'span 4' } }}><TextField label="Monto" type="number" size="small" fullWidth value={subMonto} onChange={(e) => setSubMonto(e.target.value)} /></Box>
                      <Box sx={{ gridColumn: { xs: 'span 4', sm: 'span 3' } }}>
                        <Button variant="contained" color="info" size="small" fullWidth onClick={agregarSubTransferencia} sx={{ height: '100%', minWidth: 0 }}><AddIcon /></Button>
                      </Box>
                    </Box>

                    <List dense sx={{ maxHeight: 120, overflow: 'auto', bgcolor: 'white', borderRadius: 1, border: '1px solid', borderColor: 'divider' }}>
                      {subTransferencias.length === 0 ? (
                        <ListItem><ListItemText primary="Sin cuentas" sx={{ textAlign: 'center', color: 'text.secondary', fontStyle: 'italic' }} /></ListItem>
                      ) : (
                        subTransferencias.map((t, i) => (
                          <ListItem key={i} dense secondaryAction={<IconButton size="small" onClick={() => eliminarSubTransferencia(i)} color="error"><DeleteIcon fontSize="small" /></IconButton>}>
                            <ListItemText primary={`${t.banco}: U$S ${t.monto.toFixed(2)}`} primaryTypographyProps={{ variant: 'body2' }} />
                          </ListItem>
                        ))
                      )}
                    </List>
                    <Typography variant="body2" sx={{ textAlign: 'right', fontWeight: 'bold', mt: 1 }}>Total: U$S {subTransferencias.reduce((s, t) => s + t.monto, 0).toFixed(2)}</Typography>
                  </Alert>
                )}

                {esPermuta && (
                  <Alert severity="warning" sx={{ p: 2 }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 'bold', textAlign: 'center', mb: 2 }}>📱 Datos del Equipo</Typography>
                    
                    <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: 1.5 }}>
                      <Box sx={{ gridColumn: 'span 6' }}><FormControl fullWidth size="small"><InputLabel>Modelo</InputLabel><Select value={permuta.idModelo || ''} onChange={(e) => setPermuta({...permuta, idModelo: e.target.value})} label="Modelo"><MenuItem value=""><em>Seleccionar...</em></MenuItem>{modelos?.map(m => <MenuItem key={m.value} value={m.value}>{m.label}</MenuItem>)}</Select></FormControl></Box>
                      <Box sx={{ gridColumn: 'span 6' }}><FormControl fullWidth size="small"><InputLabel>Color</InputLabel><Select value={permuta.idColor || ''} onChange={(e) => setPermuta({...permuta, idColor: e.target.value})} label="Color"><MenuItem value=""><em>Seleccionar...</em></MenuItem>{colores?.map(c => <MenuItem key={c.value} value={c.value}>{c.label}</MenuItem>)}</Select></FormControl></Box>
                      <Box sx={{ gridColumn: 'span 6' }}><FormControl fullWidth size="small"><InputLabel>Memoria</InputLabel><Select value={permuta.idMemoria || ''} onChange={(e) => setPermuta({...permuta, idMemoria: e.target.value})} label="Memoria"><MenuItem value=""><em>Seleccionar...</em></MenuItem>{memorias?.map(m => <MenuItem key={m.value} value={m.value}>{m.label}</MenuItem>)}</Select></FormControl></Box>
                      <Box sx={{ gridColumn: 'span 3' }}><TextField label="Bat %" type="number" size="small" fullWidth value={permuta.bateria} onChange={(e) => setPermuta({...permuta, bateria: e.target.value})} /></Box>
                      <Box sx={{ gridColumn: 'span 3' }}><TextField label="Ciclos" type="number" size="small" fullWidth value={permuta.ciclos} onChange={(e) => setPermuta({...permuta, ciclos: e.target.value})} /></Box>
                      <Box sx={{ gridColumn: 'span 12' }}><TextField label="IMEI *" size="small" fullWidth value={permuta.imei} onChange={(e) => setPermuta({...permuta, imei: e.target.value})} /></Box>
                      <Box sx={{ gridColumn: 'span 12' }}><TextField label="Detalle (Rayas, golpes...) *" size="small" fullWidth value={permuta.observacion} onChange={(e) => setPermuta({...permuta, observacion: e.target.value})} /></Box>
                    </Box>
                  </Alert>
                )}

                {esCredito && (
                  <Alert severity="error" sx={{ p: 2 }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 'bold', textAlign: 'center', mb: 2 }}>Registro de Deuda</Typography>
                    <TextField label="Fecha Límite de Pago *" type="date" fullWidth size="small" value={fechaVencimiento} onChange={(e) => setFechaVencimiento(e.target.value)} InputLabelProps={{ shrink: true }} />
                  </Alert>
                )}

                <Button variant="contained" color="success" fullWidth onClick={agregarPago} startIcon={<AddIcon />} sx={{ mt: 1, py: 1.5, fontWeight: 'bold', textTransform: 'none', borderRadius: 2 }}>
                  AGREGAR PAGO
                </Button>
              </Box>
            </Paper>
          </Box>
        </Box>
      </DialogContent>

      <DialogActions sx={{ p: 3, bgcolor: 'grey.100' }}>
        <Button onClick={onClose} variant="outlined" color="inherit" sx={{ textTransform: 'none', fontWeight: 500 }}>
          Cancelar
        </Button>
        <Button variant="contained" color="primary" onClick={procesarVenta} disabled={restante > 0.01} sx={{ px: 4, fontWeight: 'bold', textTransform: 'none', borderRadius: 2, boxShadow: 2 }}>
          ✅ CONFIRMAR VENTA
        </Button>
      </DialogActions>
    </Dialog>
  );
};