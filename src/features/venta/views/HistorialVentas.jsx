import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Button, TextField, InputAdornment, Dialog, DialogTitle, 
  DialogContent, DialogActions, IconButton, Chip, Tooltip,
  MenuItem, Select, FormControl, InputLabel, Box, Typography,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper
} from '@mui/material';
import { 
  FilterList, 
  DeleteSweep as Eraser,
  Add, 
  Description as FileText, 
  Delete as Trash, 
  History as Clock, 
  PriceCheck, 
  Paid as Payments,
  Visibility
} from '@mui/icons-material';

import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';

const HistorialVentas = () => {
  const navigate = useNavigate();

  const [ventas, setVentas] = useState([
    { id: 4582, fecha: '12/05/2024 18:30', clienteNombre: 'Juan Pérez', sucursalNombre: 'Centro', totalVenta: 1250, estado: 'Vendido' },
    { id: 4583, fecha: '13/05/2024 10:15', clienteNombre: 'Ana Lopez', sucursalNombre: 'La Calera', totalVenta: 900, estado: 'Anulada' }
  ]);

  const [deudas, setDeudas] = useState([
    { idVenta: 4582, idPago: 101, cliente: 'Juan Pérez', monto: 500.00, vencimiento: '2024-06-01', diasRestantes: 5 },
    { idVenta: 4580, idPago: 102, cliente: 'Marcos Sosa', monto: 1200.00, vencimiento: '2024-05-10', diasRestantes: -10 }
  ]);

  const [filtros, setFiltros] = useState({
    cliente: '', producto: '', vendedor: '', desde: null, hasta: null, montoMin: ''
  });

  const [openDeudas, setOpenDeudas] = useState(false);
  const [openCobro, setOpenCobro] = useState(false);
  const [cobroData, setCobroData] = useState({
    idPago: null,
    cliente: '',
    montoDeuda: 0,
    montoAAbonar: 0,
    metodoPago: 1
  });

  const handleInputChange = (e) => {
    setFiltros({ ...filtros, [e.target.name]: e.target.value });
  };

  const limpiarFiltros = () => {
    setFiltros({ cliente: '', producto: '', vendedor: '', desde: null, hasta: null, montoMin: '' });
  };

  const abrirModalCobro = (deuda) => {
    setCobroData({
      idPago: deuda.idPago,
      cliente: deuda.cliente,
      montoDeuda: deuda.monto,
      montoAAbonar: deuda.monto,
      metodoPago: 1
    });
    setOpenCobro(true);
  };

  const confirmarCobro = () => {
    console.log("Registrando cobro...", cobroData);
    alert(`✅ Pago de U$S ${cobroData.montoAAbonar} registrado para ${cobroData.cliente}`);
    setOpenCobro(false);
  };

  return (
    <Box sx={{ p: { xs: 2, md: 3 }, bgcolor: '#f8fafc', minHeight: '100vh' }}>
      
      {/* Header */}
      <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 2, justifyContent: 'space-between', alignItems: { xs: 'stretch', sm: 'center' }, mb: 3 }}>
        <Box sx={{ textAlign: { xs: 'center', sm: 'left' } }}>
          <Typography variant="h5" sx={{ fontWeight: 'bold', color: 'text.primary', display: 'flex', alignItems: 'center', justifyContent: { xs: 'center', sm: 'flex-start' }, gap: 1 }}>
            <FileText sx={{ color: 'text.secondary' }} /> Historial de Ventas
          </Typography>
          <Box sx={{ height: 4, width: 64, bgcolor: 'primary.main', borderRadius: 2, mt: 0.5, mx: { xs: 'auto', sm: 0 } }} />
        </Box>
        <Button 
          variant="contained" color="success" startIcon={<Add />}
          sx={{ fontWeight: 'bold', px: 3, boxShadow: 2, textTransform: 'none', borderRadius: 2 }}
          onClick={() => navigate('/app/punto-venta')}
        >
          Nueva Venta
        </Button>
      </Box>

      {/* Barra de Filtros */}
      <Paper elevation={0} sx={{ p: 3, borderRadius: 3, border: '1px solid #e2e8f0', mb: 3 }}>
        <Box component="form" sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' }, gap: 2 }}>
            <TextField label="Cliente o DNI" name="cliente" size="small" fullWidth value={filtros.cliente} onChange={handleInputChange} />
            <TextField label="Producto" name="producto" size="small" fullWidth value={filtros.producto} onChange={handleInputChange} />
            <TextField label="Vendedor" name="vendedor" size="small" fullWidth value={filtros.vendedor} onChange={handleInputChange} />
          </Box>

          <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 2 }}>
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <DatePicker
                label="Desde" value={filtros.desde}
                onChange={(val) => setFiltros({...filtros, desde: val})}
                slotProps={{ textField: { size: 'small', sx: { width: 160 } } }}
              />
              <DatePicker
                label="Hasta" value={filtros.hasta}
                onChange={(val) => setFiltros({...filtros, hasta: val})}
                slotProps={{ textField: { size: 'small', sx: { width: 160 } } }}
              />
            </LocalizationProvider>
            
            <TextField 
              label="Monto Mín" name="montoMin" type="number" size="small" sx={{ width: 130 }}
              InputProps={{ startAdornment: <InputAdornment position="start">$</InputAdornment> }}
              value={filtros.montoMin} onChange={handleInputChange}
            />

            <Box sx={{ flex: 1, display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, justifyContent: 'flex-end', gap: 1, mt: { xs: 1, sm: 0 } }}>
              <Button 
                variant="outlined" color="error" startIcon={<Clock />}
                onClick={() => setOpenDeudas(true)}
                sx={{ fontWeight: 'bold', bgcolor: '#fef2f2', borderColor: '#fee2e2', '&:hover': { bgcolor: '#fee2e2' } }}
              >
                Cuentas por Cobrar
              </Button>
              <Tooltip title="Limpiar Filtros">
                <IconButton onClick={limpiarFiltros} sx={{ bgcolor: 'grey.100', borderRadius: 1.5 }}>
                  <Eraser />
                </IconButton>
              </Tooltip>
              <Button variant="contained" startIcon={<FilterList />} sx={{ bgcolor: 'grey.900', color: 'white', px: 4, '&:hover': { bgcolor: 'grey.800' } }}>
                Filtrar
              </Button> 
            </Box>
          </Box>
        </Box>
      </Paper>

      {/* Tabla Principal */}
      <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid #e2e8f0', borderRadius: 3 }}>
        <Table sx={{ minWidth: 800 }}>
          <TableHead sx={{ bgcolor: 'grey.50' }}>
            <TableRow>
              <TableCell sx={{ fontWeight: 'bold', color: 'text.secondary', textTransform: 'uppercase', fontSize: '0.75rem' }}># ID</TableCell>
              <TableCell sx={{ fontWeight: 'bold', color: 'text.secondary', textTransform: 'uppercase', fontSize: '0.75rem' }}>Fecha</TableCell>
              <TableCell sx={{ fontWeight: 'bold', color: 'text.secondary', textTransform: 'uppercase', fontSize: '0.75rem' }}>Cliente</TableCell>
              <TableCell sx={{ fontWeight: 'bold', color: 'text.secondary', textTransform: 'uppercase', fontSize: '0.75rem' }}>Total</TableCell>
              <TableCell align="center" sx={{ fontWeight: 'bold', color: 'text.secondary', textTransform: 'uppercase', fontSize: '0.75rem' }}>Estado</TableCell>
              <TableCell align="right" sx={{ fontWeight: 'bold', color: 'text.secondary', textTransform: 'uppercase', fontSize: '0.75rem' }}>Acciones</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {ventas.map((item) => (
              <TableRow key={item.id} hover>
                <TableCell sx={{ fontWeight: 'bold', color: 'text.primary' }}>#{item.id}</TableCell>
                <TableCell sx={{ color: 'text.secondary', fontSize: '0.875rem' }}>{item.fecha}</TableCell>
                <TableCell sx={{ fontWeight: 500, color: 'text.primary', fontSize: '0.875rem' }}>{item.clienteNombre}</TableCell>
                <TableCell sx={{ fontWeight: 'bold', color: 'success.main' }}>U$S {item.totalVenta.toLocaleString()}</TableCell>
                <TableCell align="center">
                  <Chip 
                    label={item.estado} size="small" 
                    color={item.estado === 'Vendido' ? 'success' : 'error'}
                    sx={{ fontWeight: 'bold', fontSize: '0.625rem', height: 20 }}
                  />
                </TableCell>
                <TableCell align="right">
                  <Tooltip title="Ver Detalle">
                    <IconButton size="small" color="primary" onClick={() => navigate(`/app/ventas/detalle/${item.id}`)}>
                      <Visibility fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Anular">
                    <IconButton size="small" color="error">
                      <Trash fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* MODAL 1: Lista de Deudas */}
      <Dialog open={openDeudas} onClose={() => setOpenDeudas(false)} maxWidth="md" fullWidth>
        <DialogTitle sx={{ bgcolor: 'error.main', color: 'white', display: 'flex', alignItems: 'center', gap: 1 }}>
          <Payments /> Cuentas por Cobrar
        </DialogTitle>
        <DialogContent dividers sx={{ p: 0 }}>
          <TableContainer>
            <Table sx={{ minWidth: 600 }} stickyHeader>
              <TableHead>
                <TableRow>
                  <TableCell>Cliente / Venta</TableCell>
                  <TableCell align="right">Deuda</TableCell>
                  <TableCell align="center">Estado</TableCell>
                  <TableCell align="right">Acción</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {deudas.map((deuda) => (
                  <TableRow key={deuda.idPago} hover>
                    <TableCell>
                      <Typography sx={{ fontWeight: 'bold', fontSize: '0.875rem' }}>{deuda.cliente}</Typography>
                      <Typography sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>Venta #{deuda.idVenta} • Vence: {deuda.vencimiento}</Typography>
                    </TableCell>
                    <TableCell align="right" sx={{ fontWeight: 'bold', color: 'error.main' }}>U$S {deuda.monto.toFixed(2)}</TableCell>
                    <TableCell align="center">
                      <Chip 
                        label={deuda.diasRestantes < 0 ? `Venció hace ${Math.abs(deuda.diasRestantes)} días` : `Faltan ${deuda.diasRestantes} días`}
                        color={deuda.diasRestantes < 0 ? 'error' : 'warning'}
                        size="small" sx={{ fontSize: '0.625rem', fontWeight: 'bold' }}
                      />
                    </TableCell>
                    <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                      <Tooltip title="Ver Ticket">
                        <IconButton size="small" color="primary" onClick={() => navigate(`/app/ventas/detalle/${deuda.idVenta}`)} sx={{ mr: 1 }}>
                          <Visibility fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Button 
                        variant="contained" color="success" size="small" 
                        startIcon={<PriceCheck />} 
                        onClick={() => abrirModalCobro(deuda)}
                        sx={{ fontWeight: 'bold', textTransform: 'none', boxShadow: 1 }}
                      >
                        Cobrar
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDeudas(false)} color="inherit">Cerrar</Button>
        </DialogActions>
      </Dialog>

      {/* MODAL 2: Registrar Cobro */}
      <Dialog open={openCobro} onClose={() => setOpenCobro(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ bgcolor: 'success.main', color: 'white', textAlign: 'center', fontSize: '0.875rem', fontWeight: 'bold', letterSpacing: 2, textTransform: 'uppercase' }}>
           Registrar Cobro
        </DialogTitle>
        <DialogContent sx={{ pt: 3, textAlign: 'center' }}>
          <Box sx={{ mb: 3 }}>
            <Typography sx={{ fontSize: '0.75rem', color: 'text.secondary', textTransform: 'uppercase', fontWeight: 'bold' }}>Cobrando a</Typography>
            <Typography variant="h6" sx={{ fontWeight: 'bold', color: 'text.primary' }}>{cobroData.cliente}</Typography>
            <Box component="span" sx={{ mt: 1, display: 'inline-block', px: 2, py: 0.5, bgcolor: '#fef2f2', color: 'error.main', borderRadius: 5, border: '1px solid #fee2e2', fontSize: '0.875rem', fontWeight: 'bold' }}>
              Debe: U$S {cobroData.montoDeuda.toFixed(2)}
            </Box>
          </Box>

          <TextField 
            label="Monto a Abonar (U$S)" 
            fullWidth type="number"
            value={cobroData.montoAAbonar}
            onChange={(e) => setCobroData({...cobroData, montoAAbonar: e.target.value})}
            sx={{ mb: 3 }}
            InputProps={{
              sx: { fontSize: '1.5rem', fontWeight: 'bold', color: 'success.main', textAlign: 'center' }
            }}
          />

          <FormControl fullWidth size="small" sx={{ textAlign: 'left' }}>
            <InputLabel>Método de Pago</InputLabel>
            <Select
              value={cobroData.metodoPago}
              label="Método de Pago"
              onChange={(e) => setCobroData({...cobroData, metodoPago: e.target.value})}
            >
              <MenuItem value={1}>Efectivo</MenuItem>
              <MenuItem value={2}>Transferencia</MenuItem>
              <MenuItem value={3}>Permuta</MenuItem>
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions sx={{ p: 2, bgcolor: 'grey.50' }}>
          <Button 
            fullWidth variant="contained" color="success" 
            sx={{ py: 1.5, fontWeight: 'bold', borderRadius: 2 }}
            onClick={confirmarCobro}
          >
            CONFIRMAR PAGO
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default HistorialVentas;