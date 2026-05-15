import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@mui/material';
import { ArrowBack, Inventory } from '@mui/icons-material';
import InventarioForm from '../components/InventarioForm';
import { inventarioService } from "../../../services/inventarioServices";

const InventarioCreate = () => {
  const navigate = useNavigate();

  const initialState = {
    esSerializado: true, // Por defecto asumimos que ingresa un celular
    idSucursal: 1, idProveedor: '', idModeloArticulo: '', imei: '', idColor: '', 
    idMemoria: '', bateria: '', ciclos: '', precioCosto: '', precioMayor: '', 
    precioMenor: '', stock: 1, observaciones: ''
  };

  // FUNCIÓN CONECTADA A LA API (Camino A: Dos pasos)
  const handleSubmit = async (formData) => {
    try {
      // 📦 1. CREAR EL ARTÍCULO (Completando todos los campos de SQL Server)
      const payloadArticulo = {
        Nombre: formData.nombreModelo || "Equipo genérico",
        EsSerializado: formData.esSerializado,
        EsVendible: true,
        EsRepuesto: !formData.esSerializado,
        Activo: true,
        IdModeloArticulo: Number(formData.idModeloArticulo),

        // Campos nuleables limpios
        IdColor: formData.idColor ? Number(formData.idColor) : null,
        IdMemoria: formData.idMemoria ? Number(formData.idMemoria) : null,
        Imei: formData.imei ? String(formData.imei).trim() : null,
        Bateria: formData.bateria ? Number(formData.bateria) : null,
        Ciclos: formData.ciclos ? Number(formData.ciclos) : null,
        Observaciones: formData.observaciones ? formData.observaciones : null,

        // 👇 LA SOLUCIÓN: Agregamos los campos que la DB exige para que no falle el INSERT
        PrecioVentaARS: 0,
        PrecioVentaUSD: 0,
        MesesGarantiaMarca: 0,
        MesesGarantiaLocal: 0
      };

      console.log("📦 Enviando Artículo Limpio:", payloadArticulo);
      const resArticulo = await inventarioService.createArticulo(payloadArticulo);

      // 👇 AGREGÁ ESTE CONSOLE.LOG PARA VER LA RESPUESTA REAL
      console.log("🕵️‍♂️ Respuesta del backend al crear:", resArticulo);
      
      // 👇 AGREGAMOS resArticulo.id (todo en minúscula) POR LAS DUDAS
      const idArticuloNuevo = resArticulo.data?.Id || resArticulo.Id || resArticulo.data?.id || resArticulo.id;

      if (!idArticuloNuevo) {
        throw new Error("El backend no devolvió el ID del nuevo artículo creado.");
      }

      // =======================================================
      // PASO 2: CREAR EL INVENTARIO (Asignar stock a la sucursal)
      // =======================================================
      const payloadInventario = {
        IdArticulo: idArticuloNuevo,
        IdSucursal: Number(formData.idSucursal) || 1,
        Stock: Number(formData.stock) || 1,
        IdEstadoInventario: 1, // 1 = Disponible
        
        // 👇 AGREGAMOS LOS PRECIOS PARA QUE SQL SERVER NO SE ENOJE
        // Como PrecioCosto es obligatorio, si el campo está vacío mandamos un 0
        PrecioCosto: formData.precioCosto !== "" ? Number(formData.precioCosto) : 0, 
        
        // Estos dos sí aceptan nulos según tu foto, así que podemos mandar null
        PrecioMayor: formData.precioMayor !== "" ? Number(formData.precioMayor) : null,
        PrecioMenor: formData.precioMenor !== "" ? Number(formData.precioMenor) : null,
        
        // Le pasamos la fecha y hora exacta del momento para el CreatedAt obligatorio
        CreatedAt: new Date().toISOString()
      };

      console.log("🏢 2. Enviando Inventario al back:", payloadInventario);
      await inventarioService.create(payloadInventario);
      
      // =======================================================
      // ¡ÉXITO!
      // =======================================================
      alert("✅ Ingreso y stock guardados exitosamente en la base de datos.");
      navigate('/app/inventario');

    } catch (error) {
      console.error("❌ Error al guardar el producto:", error);
      alert("Hubo un error al guardar. Revisá la consola.");
    }
  };

  return (
    <div className="p-6 bg-slate-50 min-h-screen font-sans">
      <div className="flex justify-between items-center mb-6 max-w-5xl mx-auto">
        <div>
          <h2 className="text-3xl font-bold text-slate-800 flex items-center gap-3">
            <Inventory fontSize="large" className="text-blue-600" /> Nuevo Ingreso
          </h2>
        </div>
        <Button variant="outlined" color="inherit" startIcon={<ArrowBack />} onClick={() => navigate('/app/inventario')} className="bg-white">
          Volver
        </Button>
      </div>

      <InventarioForm 
        initialData={initialState} 
        isEdit={false} 
        onSubmit={handleSubmit} 
        onCancel={() => navigate('/app/inventario')} 
      />
    </div>
  );
};

export default InventarioCreate;