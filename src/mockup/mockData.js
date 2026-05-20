// ============================================================
//  MOCKUP DE DATOS – punto-cell
//
//  Estrategia: store mutable en módulo.
//  - Las lecturas siempre devuelven el estado actual del store.
//  - Las escrituras mutan el store en memoria.
//  - Al pasar al backend real: USE_MOCK = false en api.js.
//    Este archivo se puede borrar sin tocar ningún componente.
// ============================================================

const FAKE_DELAY = 250
const delay = (ms) => new Promise((res) => setTimeout(res, ms))

// ─── SEED DATA (solo lectura, nunca mutado) ───────────────────────────────────

const SEED_ORDENES = [
  {
    NumOrden: 1001, FechaEmision: '2024-11-01', FechaEntrega: '2024-11-05',
    NombreCliente: 'Lucía', ApellidoCliente: 'Martínez', DNICliente: '30123456',
    EmailCliente: 'lucia@mail.com', CelularCliente: '3512345678',
    TipoDispositivo: 'Celular', MarcaDispositivo: 'Samsung', ModeloDispositivo: 'Galaxy S23',
    IdTipoDispositivo: 1, IdMarcaDispositivo: 1, IdDispositivo: 1,
    Falla: 'Pantalla rota', Fallas: ['Pantalla rota'], Estado: 'Entregado',
    NombreEmpleado: 'Juan', ApellidoEmpleado: 'Pérez', IdEmpleado: 1,
  },
  {
    NumOrden: 1002, FechaEmision: '2024-11-08', FechaEntrega: null,
    NombreCliente: 'Tomás', ApellidoCliente: 'Rodríguez', DNICliente: '31456789',
    EmailCliente: 'tomas@mail.com', CelularCliente: '3516789012',
    TipoDispositivo: 'Celular', MarcaDispositivo: 'Apple', ModeloDispositivo: 'iPhone 14 Pro',
    IdTipoDispositivo: 1, IdMarcaDispositivo: 2, IdDispositivo: 3,
    Falla: 'Batería agotada', Fallas: ['Batería agotada'], Estado: 'Reparación',
    NombreEmpleado: 'María', ApellidoEmpleado: 'García', IdEmpleado: 2,
  },
  {
    NumOrden: 1003, FechaEmision: '2024-11-10', FechaEntrega: '2024-11-15',
    NombreCliente: 'Sofía', ApellidoCliente: 'Fernández', DNICliente: '29876543',
    EmailCliente: 'sofia@mail.com', CelularCliente: '3519876543',
    TipoDispositivo: 'Tablet', MarcaDispositivo: 'Apple', ModeloDispositivo: 'iPad Air 5',
    IdTipoDispositivo: 2, IdMarcaDispositivo: 5, IdDispositivo: 7,
    Falla: 'Touch no responde', Fallas: ['Touch no responde'], Estado: 'Espera',
    NombreEmpleado: 'Juan', ApellidoEmpleado: 'Pérez', IdEmpleado: 1,
  },
  {
    NumOrden: 1004, FechaEmision: '2024-11-12', FechaEntrega: null,
    NombreCliente: 'Diego', ApellidoCliente: 'Suárez', DNICliente: '35678901',
    EmailCliente: 'diego@mail.com', CelularCliente: '3513456789',
    TipoDispositivo: 'Notebook', MarcaDispositivo: 'Lenovo', ModeloDispositivo: 'IdeaPad 3',
    IdTipoDispositivo: 3, IdMarcaDispositivo: 7, IdDispositivo: 8,
    Falla: 'No enciende', Fallas: ['No enciende'], Estado: 'Terminado',
    NombreEmpleado: 'Carlos', ApellidoEmpleado: 'López', IdEmpleado: 3,
  },
  {
    NumOrden: 1005, FechaEmision: '2024-11-14', FechaEntrega: null,
    NombreCliente: 'Valentina', ApellidoCliente: 'Gómez', DNICliente: '33210987',
    EmailCliente: 'valentina@mail.com', CelularCliente: '3510987654',
    TipoDispositivo: 'Celular', MarcaDispositivo: 'Motorola', ModeloDispositivo: 'Moto G52',
    IdTipoDispositivo: 1, IdMarcaDispositivo: 3, IdDispositivo: 5,
    Falla: 'Puerto de carga', Fallas: ['Puerto de carga'], Estado: 'Espera',
    NombreEmpleado: 'María', ApellidoEmpleado: 'García', IdEmpleado: 2,
  },
  {
    NumOrden: 1006, FechaEmision: '2024-10-20', FechaEntrega: '2024-10-25',
    NombreCliente: 'Mateo', ApellidoCliente: 'Torres', DNICliente: '27654321',
    EmailCliente: 'mateo@mail.com', CelularCliente: '3517654321',
    TipoDispositivo: 'Celular', MarcaDispositivo: 'Xiaomi', ModeloDispositivo: 'Redmi Note 12',
    IdTipoDispositivo: 1, IdMarcaDispositivo: 4, IdDispositivo: 6,
    Falla: 'Cámara', Fallas: ['Cámara'], Estado: 'Anulado',
    NombreEmpleado: 'Juan', ApellidoEmpleado: 'Pérez', IdEmpleado: 1,
  },
]

const SEED_CLIENTES = [
  { DNI: '30123456', Nombre: 'Lucía',     Apellido: 'Martínez', Email: 'lucia@mail.com',     Celular: '3512345678', Calle: 'Av. Colón',    Numero: '1234', Piso: '',  Depto: '', IdLocalidad: 1 },
  { DNI: '31456789', Nombre: 'Tomás',     Apellido: 'Rodríguez',Email: 'tomas@mail.com',     Celular: '3516789012', Calle: 'San Martín',   Numero: '456',  Piso: '2', Depto: 'B',IdLocalidad: 1 },
  { DNI: '29876543', Nombre: 'Sofía',     Apellido: 'Fernández',Email: 'sofia@mail.com',     Celular: '3519876543', Calle: 'Belgrano',     Numero: '789',  Piso: '',  Depto: '', IdLocalidad: 2 },
  { DNI: '35678901', Nombre: 'Diego',     Apellido: 'Suárez',   Email: 'diego@mail.com',     Celular: '3513456789', Calle: 'Rivadavia',    Numero: '321',  Piso: '',  Depto: '', IdLocalidad: 1 },
  { DNI: '33210987', Nombre: 'Valentina', Apellido: 'Gómez',    Email: 'valentina@mail.com', Celular: '3510987654', Calle: 'Independencia',Numero: '654',  Piso: '1', Depto: 'A',IdLocalidad: 3 },
  { DNI: '27654321', Nombre: 'Mateo',     Apellido: 'Torres',   Email: 'mateo@mail.com',     Celular: '3517654321', Calle: 'Corrientes',   Numero: '987',  Piso: '',  Depto: '', IdLocalidad: 1 },
]

// ─── STORE MUTABLE ────────────────────────────────────────────────────────────
// Estas variables son el estado en memoria. Todas las funciones leen/escriben acá.

const db = {
  ordenes:     SEED_ORDENES.map((o) => ({ ...o })),
  clientes:    SEED_CLIENTES.map((c) => ({ ...c })),
  dispositivos: [
    { id: 1, nombre: 'Galaxy S23',    idTipo: 1, idMarca: 1 },
    { id: 2, nombre: 'Galaxy A54',    idTipo: 1, idMarca: 1 },
    { id: 3, nombre: 'iPhone 14 Pro', idTipo: 1, idMarca: 2 },
    { id: 4, nombre: 'iPhone 13',     idTipo: 1, idMarca: 2 },
    { id: 5, nombre: 'Moto G52',      idTipo: 1, idMarca: 3 },
    { id: 6, nombre: 'Redmi Note 12', idTipo: 1, idMarca: 4 },
    { id: 7, nombre: 'iPad Air 5',    idTipo: 2, idMarca: 5 },
    { id: 8, nombre: 'IdeaPad 3',     idTipo: 3, idMarca: 7 },
  ],
  nextNumOrden:    1007,
  nextIdDispositivo: 9,
}

// ─── CATÁLOGOS ESTÁTICOS ──────────────────────────────────────────────────────

export const MOCK_USUARIO = { userID: 1, user: 'Juan Pérez', rol: 1 }

const LOCALIDADES = [
  { id: 1, nombre: 'Córdoba Capital' },
  { id: 2, nombre: 'Villa Carlos Paz' },
  { id: 3, nombre: 'Río Cuarto' },
  { id: 4, nombre: 'Alta Gracia' },
  { id: 5, nombre: 'Villa María' },
]

const TIPOS = [
  { id: 1, nombre: 'Celular' },
  { id: 2, nombre: 'Tablet' },
  { id: 3, nombre: 'Notebook' },
  { id: 4, nombre: 'Smartwatch' },
]

const MARCAS = [
  { id: 1, nombre: 'Samsung',  idTipo: 1 },
  { id: 2, nombre: 'Apple',    idTipo: 1 },
  { id: 3, nombre: 'Motorola', idTipo: 1 },
  { id: 4, nombre: 'Xiaomi',   idTipo: 1 },
  { id: 5, nombre: 'Apple',    idTipo: 2 },
  { id: 6, nombre: 'Samsung',  idTipo: 2 },
  { id: 7, nombre: 'Lenovo',   idTipo: 3 },
  { id: 8, nombre: 'HP',       idTipo: 3 },
]

const FALLAS_POR_TIPO = {
  1: ['Pantalla rota', 'Batería agotada', 'No enciende', 'Micrófono dañado', 'Puerto de carga', 'Cámara', 'Altavoz'],
  2: ['Pantalla rota', 'Batería', 'Touch no responde', 'Puerto de carga', 'No enciende'],
  3: ['No enciende', 'Teclado dañado', 'Pantalla rota', 'Batería', 'Puerto USB', 'Ventilador'],
  4: ['Correa rota', 'No enciende', 'Pantalla', 'Batería'],
}

const ESTADOS = [
  { id: 1, nombre: 'Espera' },
  { id: 2, nombre: 'Reparación' },
  { id: 3, nombre: 'Terminado' },
  { id: 4, nombre: 'Entregado' },
  { id: 5, nombre: 'Anulado' },
]

const EMPLEADOS = [
  { id: 1, nombre: 'Juan',   apellido: 'Pérez' },
  { id: 2, nombre: 'María',  apellido: 'García' },
  { id: 3, nombre: 'Carlos', apellido: 'López' },
]

// ─── HELPER: recalcular métricas desde el store ───────────────────────────────

const calcularMetricas = () => {
  const contarEstado = (e) => db.ordenes.filter((o) => o.Estado?.toLowerCase() === e).length
  return {
    ordenesActivas: db.ordenes.filter((o) => {
      const e = o.Estado?.toLowerCase()
      return e !== 'entregado' && e !== 'anulado'
    }).length,
    enEspera:     contarEstado('espera'),
    enReparacion: contarEstado('reparación'),
    terminado:    contarEstado('terminado'),
    entregado:    contarEstado('entregado'),
    anulado:      contarEstado('anulado'),
  }
}

// ─── HELPER: resolver dispositivo desde ID ────────────────────────────────────

const resolverDispositivo = (idDispositivo) => {
  const disp  = db.dispositivos.find((d) => d.id === idDispositivo)
  const marca = MARCAS.find((m) => m.id === disp?.idMarca)
  const tipo  = TIPOS.find((t) => t.id === disp?.idTipo)
  return { disp, marca, tipo }
}

// ─── API MOCK ─────────────────────────────────────────────────────────────────

export const mockApi = {

  // LECTURAS
  getMetricas: async () => { await delay(FAKE_DELAY); return calcularMetricas() },

  getOrdenes: async () => { await delay(FAKE_DELAY); return db.ordenes.map((o) => ({ ...o })) },

  getClienteByDNI: async (dni) => {
    await delay(FAKE_DELAY)
    const c = db.clientes.find((c) => c.DNI === dni)
    return c ? { ...c } : null
  },

  getLocalidades:     async () => { await delay(FAKE_DELAY); return [...LOCALIDADES] },
  getTiposDispositivo:async () => { await delay(FAKE_DELAY); return [...TIPOS] },
  getMarcas:          async () => { await delay(FAKE_DELAY); return [...MARCAS] },
  getDispositivos:    async () => { await delay(FAKE_DELAY); return db.dispositivos.map((d) => ({ ...d })) },
  getFallasPorTipo:   async (idTipo) => { await delay(FAKE_DELAY); return FALLAS_POR_TIPO[idTipo] || [] },
  getEstadosOrden:    async () => { await delay(FAKE_DELAY); return [...ESTADOS] },
  getEmpleados:       async () => { await delay(FAKE_DELAY); return [...EMPLEADOS] },

  // ESCRITURAS

  crearOrden: async (datos) => {
    await delay(FAKE_DELAY)
    const numOrden = db.nextNumOrden++
    const empleado = EMPLEADOS.find((e) => e.id === datos.IdEmpleado) || EMPLEADOS[0]
    const { disp, marca, tipo } = resolverDispositivo(datos.IdDispositivo)
    const nuevaOrden = {
      NumOrden:           numOrden,
      FechaEmision:       datos.FechaIngreso || new Date().toISOString().split('T')[0],
      FechaEntrega:       datos.FechaEntrega || null,
      NombreCliente:      datos.NombreCliente,
      ApellidoCliente:    datos.ApellidoCliente,
      DNICliente:         datos.DNICliente,
      EmailCliente:       datos.EmailCliente || '',
      CelularCliente:     datos.CelularCliente || '',
      TipoDispositivo:    tipo?.nombre  || '',
      MarcaDispositivo:   marca?.nombre || '',
      ModeloDispositivo:  disp?.nombre  || '',
      IdTipoDispositivo:  tipo?.id  || null,
      IdMarcaDispositivo: marca?.id || null,
      IdDispositivo:      datos.IdDispositivo,
      Falla:              (datos.Fallas || [])[0] || '',
      Fallas:             datos.Fallas || [],
      Estado:             datos.Estado || 'Espera',
      NombreEmpleado:     empleado.nombre,
      ApellidoEmpleado:   empleado.apellido,
      IdEmpleado:         empleado.id,
    }
    db.ordenes.push(nuevaOrden)
    return { success: true, numOrden }
  },

  actualizarOrden: async (numOrden, datos) => {
    await delay(FAKE_DELAY)
    const idx = db.ordenes.findIndex((o) => o.NumOrden === numOrden)
    if (idx === -1) throw new Error('Orden no encontrada.')
    const actual = db.ordenes[idx]
    db.ordenes[idx] = {
      ...actual,
      FechaEntrega: datos.FechaEntrega || actual.FechaEntrega,
      Estado:       datos.Estado       || actual.Estado,
      Falla:        (datos.Fallas || [])[0] || actual.Falla,
      Fallas:       datos.Fallas        || actual.Fallas,
    }
    return { success: true }
  },

  anularOrden: async (numOrden) => {
    await delay(FAKE_DELAY)
    const idx = db.ordenes.findIndex((o) => o.NumOrden === numOrden)
    if (idx === -1) throw new Error('Orden no encontrada.')
    db.ordenes[idx] = { ...db.ordenes[idx], Estado: 'Anulado' }
    return { success: true }
  },

  crearCliente: async (datos) => {
    await delay(FAKE_DELAY)
    const existe = db.clientes.find((c) => c.DNI === datos.DNI)
    if (existe) throw new Error(`Ya existe un cliente con DNI ${datos.DNI}.`)
    db.clientes.push({ ...datos })
    return { success: true }
  },

  crearDispositivo: async (datos) => {
    await delay(FAKE_DELAY)
    const id = db.nextIdDispositivo++
    const nuevo = {
      id,
      nombre:  datos.Nombre,
      idTipo:  datos.IdTipo,
      idMarca: datos.IdMarca,
    }
    db.dispositivos.push(nuevo)
    return { success: true, id }
  },
}
