import React, { useState, useEffect } from 'react';
import { 
  Button, TextField, MenuItem, Select, FormControl, InputLabel, 
  InputAdornment, Autocomplete, Switch, FormControlLabel, FormHelperText, Box, Typography 
} from '@mui/material';
import { 
  Save, Store, Smartphone, QrCode2, BatteryChargingFull, 
  Sync, AttachMoney
} from '@mui/icons-material';
import { inventarioService } from '../../../services/inventarioServices';

const InventarioForm = ({ initialData, isEdit, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState(initialData);
  const [listaModelos, setListaModelos] = useState([]);
  const [listaColores, setListaColores] = useState([]);
  const [listaMemorias, setListaMemorias] = useState([]);
  const [listaSucursales, setListaSucursales] = useState([]);
  const [listaProveedores, setListaProveedores] = useState([]);

  useEffect(() => {
    setFormData(initialData);
  }, [initialData]);

  useEffect(() => {
    const cargarDesplegables = async () => {
      try {
        const [resModelos, resColores, resMemorias, resSucursales, resProveedores] = await Promise.all([
          inventarioService.getModelos(),
          inventarioService.getColores(),
          inventarioService.getMemorias(),
          inventarioService.getSucursales(),
          inventarioService.getProveedores()
        ]);
        
        setListaModelos(Array.isArray(resModelos) ? resModelos : (resModelos.data || []));
        setListaColores(Array.isArray(resColores) ? resColores : (resColores.data || []));
        setListaMemorias(Array.isArray(resMemorias) ? resMemorias : (resMemorias.data || []));
        setListaSucursales(Array.isArray(resSucursales) ? resSucursales : (resSucursales.data || []));
        setListaProveedores(Array.isArray(resProveedores) ? resProveedores : (resProveedores.data || []));
      } catch (error) {
        console.error("Error al cargar los datos del formulario:", error);
      }
    };
    cargarDesplegables();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const sectionStyles = {
    bgcolor: 'background.paper',
    p: 3,
    borderRadius: 3,
    border: '1px solid #e2e8f0',
    boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
  };

  const headerStyles = {
    color: 'text.secondary',
    fontWeight: 700,
    textTransform: 'uppercase',
    fontSize: '0.875rem',
    display: 'flex',
    alignItems: 'center',
    gap: 1,
    borderBottom: '1px solid #e2e8f0',
    pb: 1,
    mb: 2
  };

  return (
    <Box component="form" onSubmit={handleFormSubmit} sx={{ maxWidth: '1024px', mx: 'auto', display: 'flex', flexDirection: 'column', gap: 3 }}>
      
      {/* SECCIÓN 1: DETALLES DEL DISPOSITIVO */}
      <Box sx={sectionStyles}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #e2e8f0', pb: 1, mb: 2 }}>
          <Typography component="h6" sx={{ ...headerStyles, borderBottom: 'none', pb: 0, mb: 0 }}>
            <Smartphone fontSize="small" /> 1. Detalles del Producto
          </Typography>
          <FormControlLabel
            control={
              <Switch 
                checked={formData.esSerializado} 
                onChange={(e) => setFormData({ ...formData, esSerializado: e.target.checked })} 
                color="primary"
              />
            }
            label={formData.esSerializado ? "📱 Equipo Serializado (Celular/Tablet)" : "🔌 Accesorio o Repuesto"}
          />
        </Box>
        
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)' }, gap: 2 }}>
          <Autocomplete
            options={listaModelos}
            getOptionLabel={(option) => option.Nombre || option.nombre || ''}
            isOptionEqualToValue={(option, value) => option.Id === value.Id}
            value={listaModelos.find(m => (m.Id === formData.idModeloArticulo || m.id === formData.idModeloArticulo)) || null}
            onChange={(event, newValue) => {
              setFormData({
                ...formData,
                idModeloArticulo: newValue ? newValue.Id : '',
                nombreModelo: newValue ? newValue.Nombre : ''
              });
            }}
            renderInput={(params) => <TextField {...params} label="Seleccionar Modelo *" required size="small" />}
          />

          {formData.esSerializado && (
            <TextField 
              label="IMEI / Serial *" name="imei" size="small" required
              value={formData.imei || ''} onChange={handleChange}
              InputProps={{ startAdornment: <InputAdornment position="start"><QrCode2 /></InputAdornment> }}
            />
          )}

          <FormControl fullWidth size="small">
            <InputLabel>Color</InputLabel>
            <Select name="idColor" value={formData.idColor || ''} onChange={handleChange} label="Color">
              <MenuItem value=""><em>-- N/A --</em></MenuItem>
              {listaColores.map(c => <MenuItem key={c.id || c.Id} value={c.id || c.Id}>{c.Nombre || c.nombre}</MenuItem>)}
            </Select>
          </FormControl>

          <FormControl fullWidth size="small">
            <InputLabel>Memoria</InputLabel>
            <Select name="idMemoria" value={formData.idMemoria || ''} onChange={handleChange} label="Memoria">
              <MenuItem value=""><em>-- N/A --</em></MenuItem>
              {listaMemorias.map(m => <MenuItem key={m.id || m.Id} value={m.id || m.Id}>{m.Capacidad || m.capacidad || m.Nombre}</MenuItem>)}
            </Select>
          </FormControl>

          {formData.esSerializado && (
            <>
              <TextField 
                label="Batería (%)" name="bateria" type="number" size="small" inputProps={{ min: 0, max: 100 }}
                value={formData.bateria || ''} onChange={handleChange}
                InputProps={{ startAdornment: <InputAdornment position="start"><BatteryChargingFull /></InputAdornment> }}
              />
              <TextField 
                label="Ciclos" name="ciclos" type="number" size="small" inputProps={{ min: 0 }}
                value={formData.ciclos || ''} onChange={handleChange}
                InputProps={{ startAdornment: <InputAdornment position="start"><Sync /></InputAdornment> }}
              />
            </>
          )}
        </Box>
      </Box>

      {/* SECCIÓN 2: PRECIOS Y COSTOS */}
      <Box sx={sectionStyles}>
        <Typography component="h6" sx={headerStyles}>
          <AttachMoney fontSize="small" /> 2. Precios y Costos (USD)
        </Typography>
        
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' }, gap: 2 }}>
          <TextField 
            label="Costo Base" name="precioCosto" type="number" size="small" 
            value={formData.precioCosto || ''} onChange={handleChange}
            InputProps={{ startAdornment: <InputAdornment position="start">U$S</InputAdornment> }}
          />
          <TextField 
            label="Precio Mayorista" name="precioMayor" type="number" size="small"
            value={formData.precioMayor || ''} onChange={handleChange}
            InputProps={{ startAdornment: <InputAdornment position="start">U$S</InputAdornment> }}
          />
          <TextField 
            label="Precio Público (Venta) *" name="precioMenor" type="number" size="small" required
            value={formData.precioMenor || ''} onChange={handleChange}
            InputProps={{ startAdornment: <InputAdornment position="start">U$S</InputAdornment> }}
            sx={{ '& .MuiOutlinedInput-root': { bgcolor: '#f0fdf4' } }}
          />
        </Box>
      </Box>

      {/* SECCIÓN 3: LOGÍSTICA */}
      <Box sx={sectionStyles}>
        <Typography component="h6" sx={headerStyles}>
          <Store fontSize="small" /> 3. Logística
        </Typography>
        
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' }, gap: 2 }}>
          <FormControl fullWidth size="small" disabled={isEdit}>
            <InputLabel>Sucursal</InputLabel>
            <Select name="idSucursal" value={formData.idSucursal || ''} onChange={handleChange} label="Sucursal">
              {listaSucursales.map(s => <MenuItem key={s.id || s.Id} value={s.id || s.Id}>{s.Nombre || s.nombre}</MenuItem>)}
            </Select>
            {isEdit && <FormHelperText sx={{ color: '#f59e0b', fontWeight: 'bold' }}>* Para mover, usá Traspaso.</FormHelperText>}
          </FormControl>
          
          <FormControl fullWidth size="small">
            <InputLabel>Proveedor</InputLabel>
            <Select name="idProveedor" value={formData.idProveedor || ''} onChange={handleChange} label="Proveedor">
              <MenuItem value=""><em>-- Seleccionar --</em></MenuItem>
              {listaProveedores.map(p => <MenuItem key={p.Id || p.id} value={p.Id || p.id}>{p.Nombre || p.nombre}</MenuItem>)}
            </Select>
          </FormControl>

          <TextField 
            label="Stock Actual" name="stock" type="number" size="small" 
            value={formData.stock || 1} onChange={handleChange}
            InputProps={{ readOnly: formData.esSerializado }}
            sx={formData.esSerializado ? { bgcolor: '#f8fafc' } : {}}
          />
        </Box>
      </Box>

      {/* SECCIÓN 4: OBSERVACIONES */}
      <Box sx={sectionStyles}>
        <TextField 
          label="Observaciones (Opcional)" name="observaciones" multiline rows={3} fullWidth
          value={formData.observaciones || ''} onChange={handleChange}
          placeholder="Escribe detalles adicionales..."
        />
      </Box>

      {/* BOTONES */}
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, pb: 4 }}>
        <Button variant="outlined" color="inherit" onClick={onCancel} sx={{ bgcolor: 'white', px: 3 }}>
          Cancelar
        </Button>
        <Button type="submit" variant="contained" color="primary" startIcon={<Save />} sx={{ fontWeight: 'bold', px: 4, boxShadow: 2 }}>
          {isEdit ? "GUARDAR CAMBIOS" : "GUARDAR INGRESO"}
        </Button>
      </Box>
    </Box>
  );
};

export default InventarioForm;