import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Box, Typography } from '@mui/material';
import { ArrowBack, Inventory } from '@mui/icons-material';
import InventarioForm from '../components/InventarioForm';
import { inventarioService } from "../../../services/inventarioServices";

const InventarioCreate = () => {
  const navigate = useNavigate();

  const initialState = {
    esSerializado: true,
    idSucursal: 1, idProveedor: '', idModeloArticulo: '', imei: '', idColor: '', 
    idMemoria: '', bateria: '', ciclos: '', precioCosto: '', precioMayor: '', 
    precioMenor: '', stock: 1, observaciones: ''
  };

  const handleSubmit = async (formData) => {
    try {
      const payloadArticulo = {
        Nombre: formData.nombreModelo || "Equipo genérico",
        EsSerializado: formData.esSerializado,
        EsVendible: true,
        EsRepuesto: !formData.esSerializado,
        Activo: true,
        IdModeloArticulo: Number(formData.idModeloArticulo),
        IdColor: formData.idColor ? Number(formData.idColor) : null,
        IdMemoria: formData.idMemoria ? Number(formData.idMemoria) : null,
        Imei: formData.imei ? String(formData.imei).trim() : null,
        Bateria: formData.bateria ? Number(formData.bateria) : null,
        Ciclos: formData.ciclos ? Number(formData.ciclos) : null,
        Observaciones: formData.observaciones ? formData.observaciones : null,
        PrecioVentaARS: 0,
        PrecioVentaUSD: 0,
        MesesGarantiaMarca: 0,
        MesesGarantiaLocal: 0
      };

      const resArticulo = await inventarioService.createArticulo(payloadArticulo);
      const idArticuloNuevo = resArticulo.data?.Id || resArticulo.Id || resArticulo.data?.id || resArticulo.id;

      if (!idArticuloNuevo) throw new Error("El backend no devolvió el ID del nuevo artículo creado.");

      const payloadInventario = {
        IdArticulo: idArticuloNuevo,
        IdSucursal: Number(formData.idSucursal) || 1,
        Stock: Number(formData.stock) || 1,
        IdEstadoInventario: 1,
        PrecioCosto: formData.precioCosto !== "" ? Number(formData.precioCosto) : 0, 
        PrecioMayor: formData.precioMayor !== "" ? Number(formData.precioMayor) : null,
        PrecioMenor: formData.precioMenor !== "" ? Number(formData.precioMenor) : null,
        CreatedAt: new Date().toISOString()
      };

      await inventarioService.create(payloadInventario);
      alert("✅ Ingreso y stock guardados exitosamente en la base de datos.");
      navigate('/app/inventario');

    } catch (error) {
      console.error("❌ Error al guardar el producto:", error);
      alert("Hubo un error al guardar. Revisá la consola.");
    }
  };

  return (
    <Box sx={{ p: 3, bgcolor: '#f8fafc', minHeight: '100vh' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, maxWidth: '1024px', mx: 'auto' }}>
        <Typography variant="h4" sx={{ fontWeight: 'bold', color: 'text.primary', display: 'flex', alignItems: 'center', gap: 1 }}>
          <Inventory fontSize="large" color="primary" /> Nuevo Ingreso
        </Typography>
        <Button variant="outlined" color="inherit" startIcon={<ArrowBack />} onClick={() => navigate('/app/inventario')} sx={{ bgcolor: 'white' }}>
          Volver
        </Button>
      </Box>

      <InventarioForm 
        initialData={initialState} 
        isEdit={false} 
        onSubmit={handleSubmit} 
        onCancel={() => navigate('/app/inventario')} 
      />
    </Box>
  );
};

export default InventarioCreate;