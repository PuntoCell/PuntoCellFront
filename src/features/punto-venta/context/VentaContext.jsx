import { createContext, useContext, useState, useEffect } from 'react';
import { ventasService } from "../../../services/ventasServices";
import { inventarioService } from "../../../services/inventarioServices";

const VentaContext = createContext();

export const VentaProvider = ({ children, idSucursal, nombreSucursal }) => {
    const [carrito, setCarrito] = useState([]);
    const [pagos, setPagos] = useState([]);
    const [cliente, setCliente] = useState(null);
    const [esMayorista, setEsMayorista] = useState(false);
    const [bonificacion, setBonificacion] = useState(0);

    // --- NUEVOS ESTADOS PARA EL BACKEND REAL ---
    const [datosConfig, setDatosConfig] = useState({
        idTurnoCaja: null,
        idCotizacionDolar: null,
        valorDolar: 0,
        metodosPago: [],
        loading: true
    });

    // Cargar configuración inicial del Backend
    useEffect(() => {
        const cargarConfiguracion = async () => {
            try {
                const [resMetodos, resCotizaciones] = await Promise.all([
                    ventasService.getMetodosPago(),
                    ventasService.getCotizaciones() 
                ]);

                // 1. DÓLAR (Atrapando posibles dobles envolturas)
                let listaCotizaciones = resCotizaciones.data || resCotizaciones || [];
                if (listaCotizaciones.data && Array.isArray(listaCotizaciones.data)) {
                    listaCotizaciones = listaCotizaciones.data;
                }
                const cotizacionDolar = listaCotizaciones.find(c => 
                    (c.Clave || c.clave || '').toLowerCase().includes('dolar')
                );

                // 2. MÉTODOS DE PAGO (Atrapando dobles envolturas y formatos de Sequelize)
                let listaMetodos = resMetodos.data || resMetodos || [];
                if (listaMetodos.data && Array.isArray(listaMetodos.data)) {
                    listaMetodos = listaMetodos.data;
                }

                // 🛑 TRUCO DE DIAGNÓSTICO: Vemos exactamente qué manda la API
                console.log("🕵️ ASÍ LLEGAN LOS MÉTODOS DE PAGO:", listaMetodos);

                const metodosFormateados = listaMetodos.map(m => {
                    // Si Sequelize manda el objeto crudo, los datos están adentro de dataValues
                    const obj = m.dataValues || m; 
                    return {
                        value: obj.Id ?? obj.id ?? Math.random(),
                        label: obj.Nombre ?? obj.nombre ?? 'Etiqueta Vacía'
                    };
                });

                setDatosConfig({
                    idTurnoCaja: 1, 
                    idCotizacionDolar: cotizacionDolar?.Id || cotizacionDolar?.id || 1,
                    valorDolar: parseFloat(cotizacionDolar?.Valor || cotizacionDolar?.valor) || 1000, 
                    metodosPago: metodosFormateados,
                    loading: false
                });
            } catch (error) {
                console.error("Error al sincronizar con el backend:", error);
                setDatosConfig(prev => ({ ...prev, loading: false }));
            }
        };
        cargarConfiguracion();
    }, []);
    
    // Recuperar estado previo (Persistencia local)
    useEffect(() => {
        const guardado = localStorage.getItem('pdv_estado');
        if (guardado) {
            try {
                const estado = JSON.parse(guardado);
                if (estado.carrito) setCarrito(estado.carrito);
                if (estado.cliente) setCliente(estado.cliente);
                if (estado.esMayorista) setEsMayorista(estado.esMayorista);
            } catch (e) {
                console.error('Error cargando estado:', e);
            }
        }
    }, []);

    // Guardar estado (Persistencia local)
    useEffect(() => {
        localStorage.setItem('pdv_estado', JSON.stringify({
            carrito,
            cliente,
            esMayorista
        }));
    }, [carrito, cliente, esMayorista]);

    // Totales
    const totalVenta = carrito.reduce((sum, item) => sum + item.Subtotal, 0);
    const totalAjustado = totalVenta - bonificacion;

    const agregarAlCarrito = (producto) => {
        // 1. Extraemos los datos usando los nombres reales del log
        const idInventario = producto.Id; // El Id de la fila de stock
        const idArticulo = producto.IdArticulo;
        const stockDisponible = producto.Stock || 0;
        
        const nombreStr = producto.articulo?.Nombre || 'Producto';
        const precioBase = producto.PrecioMenor || 0;
        const precioMayor = producto.PrecioMayor || precioBase;

        // 2. Verificamos stock
        const existente = carrito.find(x => x.IdInventario === idInventario);
        const cantActual = existente ? existente.Cantidad : 0;

        if (cantActual + 1 > stockDisponible) {
            alert(`⚠️ No hay suficiente stock. Disponibles: ${stockDisponible}`);
            return;
        }

        // 3. Elegimos precio según el switch de mayorista
        const precioAUsar = esMayorista ? precioMayor : precioBase;

        if (existente) {
            setCarrito(carrito.map(item =>
                item.IdInventario === idInventario
                    ? {
                        ...item,
                        Cantidad: item.Cantidad + 1,
                        Subtotal: (item.Cantidad + 1) * precioAUsar
                      }
                    : item
            ));
        } else {
            setCarrito([...carrito, {
                IdArticulo: idArticulo,
                IdInventario: idInventario,
                NombreProducto: nombreStr,
                Cantidad: 1,
                PrecioUnitario: precioAUsar,
                Subtotal: precioAUsar,
                StockMax: stockDisponible
            }]);
        }
    };

    const eliminarDelCarrito = (index) => {
        setCarrito(carrito.filter((_, i) => i !== index));
    };

    const vaciarTodo = () => {
        localStorage.removeItem('pdv_estado');
        setCarrito([]);
        setPagos([]);
        setCliente(null);
        setBonificacion(0);
        setEsMayorista(false);
    };

    return (
        <VentaContext.Provider value={{
            carrito, setCarrito,
            pagos, setPagos,
            cliente, setCliente,
            esMayorista, setEsMayorista,
            bonificacion, setBonificacion,
            // Datos del servidor reales
            idSucursal, 
            nombreSucursal, 
            datosConfig,
            dolarGlobal: datosConfig.valorDolar || 1000, // 🔥 AHORA SÍ REPARTE EL DÓLAR
            // Cálculos
            totalVenta, totalAjustado,
            // Funciones
            agregarAlCarrito, eliminarDelCarrito, vaciarTodo,
            toggleMayorista: setEsMayorista // 🔥 AHORA SÍ FUNCIONA EL SWITCH
        }}>
            {children}
        </VentaContext.Provider>
    );
};

export const useVenta = () => {
    const context = useContext(VentaContext);
    if (!context) throw new Error('useVenta debe usarse dentro de VentaProvider');
    return context;
};