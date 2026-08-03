import { useState, useEffect, useCallback } from 'react'
import {
  getLocalidades,
  getTiposDispositivo,
  getMarcas,
  getModelos,
  getEstadosOrden,
  getEmpleados,
} from '../services/api'

export const useCatalogos = () => {
  const [catalogos, setCatalogos] = useState({
    localidades: [],
    tipos: [],
    marcas: [],
    modelos: [],
    estados: [],
    empleados: [],
  })
  const [loading, setLoading] = useState(true)
  const [trigger, setTrigger] = useState(0)

  const recargar = useCallback(() => setTrigger(t => t + 1), [])

  useEffect(() => {
    setLoading(true)
    Promise.all([
      getLocalidades(),
      getTiposDispositivo(),
      getMarcas(),
      getModelos(),
      getEstadosOrden(),
      getEmpleados(),
    ]).then(([localidades, tipos, marcas, modelos, estados, empleados]) => {
      setCatalogos({ localidades, tipos, marcas, modelos, estados, empleados })
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [trigger])

  // Marcas disponibles para un tipo dado, derivadas de los modelos que tienen ese tipo
  const marcasPorTipo = (idTipo) => {
    const idsMarca = [...new Set(
      catalogos.modelos
        .filter(m => m.idTipo === idTipo)
        .map(m => m.idMarca)
    )]
    return catalogos.marcas.filter(m => idsMarca.includes(m.id))
  }

  // Modelos disponibles para un tipo y marca dados
  const dispositivosPorTipoYMarca = (idTipo, idMarca) =>
    catalogos.modelos.filter(m => m.idTipo === idTipo && m.idMarca === idMarca)

  return {
    localidades: catalogos.localidades,
    tipos:       catalogos.tipos,
    marcas:      catalogos.marcas,
    modelos:     catalogos.modelos,
    estados:     catalogos.estados,
    empleados:   catalogos.empleados,
    loading,
    recargar,
    marcasPorTipo,
    dispositivosPorTipoYMarca,
  }
}
