import { useState } from 'react'; // 1. Agregamos useState
import {
  Card, CardContent, Table, TableBody, TableCell, TableHead,
  TableRow, IconButton, Box, Typography
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import { useVenta } from '../context/VentaContext';
import { ProductoSearch } from './ProductoSearch';

// 2. Ahora recibe 'onBuscar' en lugar de un inventario estático
export const CarritoSection = ({ onBuscar }) => {
  const { carrito, eliminarDelCarrito } = useVenta();
  
  // 3. Estado local para guardar lo que devuelve la API de búsqueda
  const [resultadosBusqueda, setResultadosBusqueda] = useState([]);

  // 4. Función puente: llama a la API y actualiza la lista del buscador
  const handleEjecutarBusqueda = async (termino) => {
    if (!termino) {
      setResultadosBusqueda([]);
      return;
    }
    const data = await onBuscar(termino);
    setResultadosBusqueda(data || []);
  };

  return (
    <Card elevation={3} sx={{ borderRadius: '12px', display: 'flex', flexDirection: 'column', flex: 1, height: '100%' }}>
      
      <Box sx={{ backgroundColor: '#616161', color: 'white', px: 3, py: 2, display: 'flex', alignItems: 'center' }}>
        <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1, fontWeight: 'bold' }}>
          <ShoppingCartIcon /> Carrito de Compras
        </Typography>
      </Box>

      <CardContent sx={{ flex: 1, display: 'flex', flexDirection: 'column', p: 3, '&:last-child': { pb: 3 } }}>
        
        <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 mb-4 shrink-0">
          {/* 5. CONEXIÓN CLAVE: Pasamos los resultados y la función disparadora */}
          <ProductoSearch 
            inventario={resultadosBusqueda} 
            onTerminoChange={handleEjecutarBusqueda} 
          />
        </div>

        <div className="border border-gray-200 rounded-xl flex-1 overflow-auto bg-white">
          <Table stickyHeader size="small">
            <TableHead>
              <TableRow>
                <TableCell sx={{ bgcolor: 'grey.800', color: 'white', fontWeight: 'bold' }}>Producto</TableCell>
                <TableCell align="right" sx={{ bgcolor: 'grey.800', color: 'white', fontWeight: 'bold', width: 100 }}>Precio</TableCell>
                <TableCell align="center" sx={{ bgcolor: 'grey.800', color: 'white', fontWeight: 'bold', width: 80 }}>Cant.</TableCell>
                <TableCell align="right" sx={{ bgcolor: 'grey.800', color: 'white', fontWeight: 'bold', width: 100 }}>Subtotal</TableCell>
                <TableCell sx={{ bgcolor: 'grey.800', width: 50 }}></TableCell>
              </TableRow>
            </TableHead>
            
            <TableBody>
              {carrito.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} align="center" sx={{ py: 8, color: 'text.secondary' }}>
                    No hay productos en el carrito
                  </TableCell>
                </TableRow>
              ) : (
                carrito.map((item, index) => (
                  <TableRow
                    key={index}
                    hover
                    sx={{ '&:nth-of-type(even)': { bgcolor: 'grey.50' } }}
                  >
                    {/* 🛡️ IMPORTANTE: Verificá que los nombres coincidan con los de tu VentaContext */}
                    <TableCell>{item.NombreProducto}</TableCell>
                    <TableCell align="right">
                      U$S {item.PrecioUnitario.toFixed(2)}
                    </TableCell>
                    <TableCell align="center">
                      <span className="font-bold bg-gray-100 px-2 py-1 rounded">{item.Cantidad}</span>
                    </TableCell>
                    <TableCell align="right" sx={{ fontWeight: 'bold' }}>
                      U$S {item.Subtotal.toFixed(2)}
                    </TableCell>
                    <TableCell align="center">
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => eliminarDelCarrito(index)}
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
};