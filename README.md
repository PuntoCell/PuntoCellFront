# Punto Cell – Reparaciones (React + Vite + Tailwind + MUI)

## Stack
- **React 18** + **Vite 5**
- **Tailwind CSS v3** (utilidades de layout y espaciado)
- **MUI v6** (componentes: tablas, modales, botones, chips, etc.)
- **React Router v6**

---

## Instalación

```bash
npm install
npm run dev
```

---

## Arquitectura

```
src/
├── mockup/
│   └── mockData.js          ← ⚠️ BORRAR al conectar backend real
├── services/
│   └── api.js               ← Capa de servicios (switch mock/real aquí)
├── context/
│   └── AuthContext.jsx      ← Sesión del usuario
├── hooks/
│   ├── useOrdenes.js        ← Estado global de órdenes + filtros
│   ├── useCatalogos.js      ← Carga catálogos (tipos, marcas, localidades…)
│   └── usePermisos.js       ← Sistema de permisos por rol
├── pages/
│   └── ReparacionesPage.jsx ← Página principal (orquestador)
└── components/
    ├── layout/
    │   ├── Navbar.jsx
    │   └── AccionesReparacion.jsx
    ├── dashboard/
    │   └── DashboardMetrics.jsx
    ├── filters/
    │   └── FiltrosReparaciones.jsx
    ├── table/
    │   ├── TablaReparaciones.jsx
    │   └── EstadoChip.jsx
    └── modals/
        ├── ModalReparacion.jsx       ← Nueva/Editar orden
        ├── ModalRegistroCliente.jsx
        └── ModalRegistroDispositivo.jsx
```

---

## Cómo pasar al backend real

### 1. `src/services/api.js`
Cambiar el flag:
```js
const USE_MOCK = false  // ← era true
```
Luego completar las funciones `fetchApi` con los endpoints reales.

### 2. `src/context/AuthContext.jsx`
Cambiar el flag:
```js
const USE_MOCK_AUTH = false  // ← era true
```
El contexto leerá las cookies reales (`user`, `userID`, `rol`).

### 3. Eliminar `src/mockup/mockData.js`
Una vez que todo funcione con datos reales, ese archivo se puede borrar.
Los imports en `api.js` van a fallar → eliminar la importación también.

---

## Roles y permisos

| Rol | id | Registrar | Modificar | Anular |
|-----|----|-----------|-----------|--------|
| Atención | 1 | ✅ | ✅ | ❌ |
| Técnico  | 2 | ❌ | ✅ | ❌ |
| Admin    | 3 | ✅ | ✅ | ✅ |

El rol se lee de `usuario.rol` en `AuthContext`. Ajustar según la respuesta real del backend.

---

## Variables de entorno (futuro)

Crear `.env` en la raíz:
```
VITE_API_URL=http://localhost:55194/api
```
Y en `src/services/api.js`:
```js
export const API_URL = import.meta.env.VITE_API_URL
```
