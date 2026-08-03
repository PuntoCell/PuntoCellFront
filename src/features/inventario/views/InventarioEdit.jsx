import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button, CircularProgress } from '@mui/material';
import { ArrowBack, Edit as EditIcon } from '@mui/icons-material';
import InventarioForm from '../components/InventarioForm';
import { inventarioService } from "../../../services/inventarioServices";

const InventarioEdit = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [dataForForm, setDataForForm] = useState(null);
  const [idArticuloOriginal, setIdArticuloOriginal] = useState(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const cargarDatos = async () => {
      try {
        setCargando(true);
        const res = await inventarioService.getById(id);
        const inv = res.data || res;
        const art = inv.articulo || inv.Articulo || {};

        setIdArticuloOriginal(art.Id || art.id);

        // 🔄 MAPEADOR: Convertimos de "Idioma SQL" a "Idioma Formulario"
        setDataForForm({
          esSerializado: art.EsSerializado,
          idModeloArticulo: art.IdModeloArticulo,
          nombreModelo: art.Nombre,
          imei: art.Imei || '',
          idColor: art.IdColor || '',
          idMemoria: art.IdMemoria || '',
          bateria: art.Bateria || '',
          ciclos: art.Ciclos || '',
          precioCosto: inv.PrecioCosto || '',
          precioMayor: inv.PrecioMayor || '',
          precioMenor: inv.PrecioMenor || '',
          idSucursal: inv.IdSucursal || 1,
          idProveedor: inv.IdProveedor || '',
          stock: inv.Stock || 1,
          observaciones: inv.Observaciones || art.Observaciones || ''
        });

      } catch (err) {
        console.error("Error al cargar:", err);
        alert("No se pudo cargar el producto.");
      } finally {
        setCargando(false);
      }
    };
    cargarDatos();
  }, [id]);

  const handleSubmit = async (formData) => {
    try {
      // 📦 1. ACTUALIZAR ARTÍCULO (Esto ya sabemos que funciona)
      const payloadArticulo = {
        Nombre: formData.nombreModelo || 'Equipo Sin Nombre',
        EsSerializado: Boolean(formData.esSerializado),
        EsVendible: true,
        EsRepuesto: !formData.esSerializado, 
        IdModeloArticulo: Number(formData.idModeloArticulo),
        IdColor: formData.idColor && formData.idColor !== "" ? Number(formData.idColor) : null,
        IdMemoria: formData.idMemoria && formData.idMemoria !== "" ? Number(formData.idMemoria) : null,
        Imei: formData.esSerializado && formData.imei ? String(formData.imei) : null,
        Bateria: formData.bateria !== "" && formData.bateria !== null ? Number(formData.bateria) : null,
        Ciclos: formData.ciclos !== "" && formData.ciclos !== null ? Number(formData.ciclos) : null
      };

      await inventarioService.updateArticulo(idArticuloOriginal, payloadArticulo);

      // 🏢 2. ACTUALIZAR INVENTARIO (Aquí es donde blindamos todo)
      const payloadInventario = {
        IdArticulo: Number(idArticuloOriginal),
        IdSucursal: Number(formData.idSucursal),
        IdEstadoInventario: 1, // 1 = Disponible
        Stock: Number(formData.stock),
        
        // Si no hay precio, mandamos null explícitamente para que Joi no se queje
        PrecioCosto: formData.precioCosto ? Number(formData.precioCosto) : null,
        PrecioMayor: formData.precioMayor ? Number(formData.precioMayor) : null,
        PrecioMenor: formData.precioMenor ? Number(formData.precioMenor) : null,
        
        // 👇 LA SOLUCIÓN AL 400: Si está vacío, mandamos null, NUNCA ""
        Observaciones: formData.observaciones ? formData.observaciones : null
      };

      console.log("📤 Enviando Inventario a prueba de Joi:", payloadInventario);
      await inventarioService.update(id, payloadInventario);

      alert("✅ ¡Punto Cell actualizado con éxito!");
      navigate('/app/inventario');

    } catch (error) {
      // Si falla, mostramos el error específico que viene del back
      const msgError = error.response?.data?.errors?.[0]?.message || "Error desconocido";
      console.error("❌ Error detallado:", error);
      alert(`No se pudo guardar: ${msgError}`);
    }
  };

  if (cargando) return <div className="p-10 text-center mt-20"><CircularProgress /><p>Cargando datos...</p></div>;

  return (
    <div className="p-6 bg-slate-50 min-h-screen font-sans">
      <div className="flex justify-between items-center mb-6 max-w-5xl mx-auto">
        <h2 className="text-3xl font-bold text-slate-800 flex items-center gap-3">
          <EditIcon fontSize="large" className="text-blue-600" /> Editar Registro #{id}
        </h2>
        <Button variant="outlined" color="inherit" startIcon={<ArrowBack />} onClick={() => navigate('/app/inventario')} className="bg-white">
          Volver
        </Button>
      </div>

      <InventarioForm 
        initialData={dataForForm} 
        isEdit={true} 
        onSubmit={handleSubmit} 
        onCancel={() => navigate('/app/inventario')} 
      />
    </div>
  );
};

export default InventarioEdit;