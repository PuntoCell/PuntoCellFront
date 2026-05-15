import { useState, useEffect } from 'react'; 
import {
  Autocomplete, TextField, Button,
  Box, Typography
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { useVenta } from '../context/VentaContext';

export const ProductoSearch = ({ inventario = [], onTerminoChange }) => {
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [inputValue, setInputValue] = useState('');
  const { agregarAlCarrito, esMayorista } = useVenta();

  // El buscador con Debounce (Sin bucles)
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (inputValue.trim().length > 0) {
        onTerminoChange(inputValue);
      } else {
        onTerminoChange(""); 
      }
    }, 300);
    return () => clearTimeout(delayDebounceFn);
  }, [inputValue]);

  // MAPEO DE DATOS CON NOMBRES REALES DEL BACKEND
  const opciones = (inventario || []).map(item => {
    const nombre = item.articulo?.Nombre || 'Sin nombre';
    const precio = item.PrecioMenor || 0;
    const stock = item.Stock ?? 0;
    const idUnico = item.Id || Math.random();

    return {
      label: `${nombre} - U$S ${precio} (Stock: ${stock})`,
      value: nombre,
      datos: item,
      nombreLimpio: nombre,
      precioLimpio: precio,
      stockLimpio: stock,
      id: idUnico
    };
  });

  const handleSelect = (event, option) => {
    if (option) setSelectedProduct(option.datos);
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      const codigo = inputValue.trim();
      if (!codigo) return;

      const encontrado = (inventario || []).find(item => {
        const nombre = (item.articulo?.Nombre || "").toLowerCase();
        const imei = (item.Imei || item.imei || "");
        return nombre.includes(codigo.toLowerCase()) || imei === codigo;
      });

      if (encontrado) {
        agregarAlCarrito(encontrado);
        setInputValue('');
        setSelectedProduct(null);
      } else {
        alert("⚠️ El IMEI o producto no se encuentra en el stock de esta sucursal.");
      }
    }
  };

  const handleAgregar = () => {
    if (selectedProduct) {
      agregarAlCarrito(selectedProduct);
      setSelectedProduct(null);
      setInputValue('');
    }
  };

  // PRECIOS PARA LA VISTA (Declarados una sola vez)
  const precioBase = selectedProduct?.PrecioMenor || 0;
  const precioMayor = selectedProduct?.PrecioMayor || precioBase;
  const precioMostrado = esMayorista ? precioMayor : precioBase;

  return (
    <Box className="flex flex-col md:flex-row gap-3 items-end">
      <Box className="flex-1 w-full">
        <Autocomplete
          freeSolo
          options={opciones}
          inputValue={inputValue}
          onInputChange={(e, value) => setInputValue(value)}
          onChange={handleSelect}
          renderOption={(props, option) => (
            <li {...props} key={option.id}>
              <Box>
                <Typography variant="body1" sx={{ fontWeight: 'bold' }}>
                  {option.nombreLimpio}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  U$S {option.precioLimpio} | Stock: {option.stockLimpio}
                </Typography>
              </Box>
            </li>
          )}
          renderInput={(params) => (
            <TextField
              {...params}
              label="Buscar Producto"
              placeholder="Escribí nombre, modelo o escaneá IMEI..."
              fullWidth
              size="small"
              onKeyDown={handleKeyDown}
            />
          )}
        />
      </Box>

      <TextField 
        label="Precio Unit." 
        value={precioMostrado ? `U$S ${precioMostrado}` : ''} 
        InputProps={{ readOnly: true }} 
        size="small" 
        className="w-full md:w-40" 
      />

      <Button 
        variant="contained" 
        onClick={handleAgregar} 
        disabled={!selectedProduct} 
        startIcon={<AddIcon />} 
        sx={{ backgroundColor: '#1976d2', borderRadius: '12px', height: '40px' }}
      >
        AGREGAR
      </Button>
    </Box>
  );
};