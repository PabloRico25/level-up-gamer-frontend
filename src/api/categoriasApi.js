import { pedir } from './cliente.js'

const RUTA = '/api/v1/categorias'

// Leer es público; crear, editar y eliminar requiere sesión de ADMINISTRADOR
export const listarCategorias = () => pedir(RUTA)

export const crearCategoria = (nombre) =>
  pedir(RUTA, { protegido: true, method: 'POST', body: JSON.stringify({ nombre }) })

export const editarCategoria = (id, nombre) =>
  pedir(`${RUTA}/${encodeURIComponent(id)}`, { protegido: true, method: 'PUT', body: JSON.stringify({ nombre }) })

// El backend responde 409 si la categoría todavía tiene productos
export const eliminarCategoria = (id) =>
  pedir(`${RUTA}/${encodeURIComponent(id)}`, { protegido: true, method: 'DELETE' })
