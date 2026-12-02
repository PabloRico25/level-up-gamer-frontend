
import { useContext } from 'react'
import {
  Link,
  NavLink,
  Navigate,
  Outlet,
  useLocation,
  useNavigate
} from 'react-router-dom'

import { SesionContext } from '../context/tiendaContext.js'

function AdminLayout() {

  const { sesion, cargandoSesion, cerrarSesion } = useContext(SesionContext)
  const { pathname } = useLocation()
  const navigate = useNavigate()

  // El panel no tiene la barra de la tienda, así que necesita su propia salida
  async function salir() {
    try {
      await cerrarSesion()
    } catch (error) {
      console.error('Error al cerrar sesión:', error.message)
    }
    navigate('/login')
  }

  // Esperar mientras se recupera la sesión
  if (cargandoSesion) {
    return (
      <main className="admin-contenido">
        <p>Verificando permisos...</p>
      </main>
    )
  }

  // Sin sesión: ir al login
  if (!sesion) {
    return <Navigate to="/login" replace />
  }

  const esAdministrador = sesion.tipo === 'Administrador'
  const esVendedor = sesion.tipo === 'Vendedor'

  // Los clientes no pueden acceder al panel
  if (!esAdministrador && !esVendedor) {
    return <Navigate to="/" replace />
  }

  // Rutas que puede consultar un vendedor
  const rutasVendedor = [
    '/admin/productos',
    '/admin/producto-detalle',
    '/admin/boletas',
    '/admin/boleta-detalle'
  ]

  // El vendedor solo puede entrar a esas rutas
  if (
    esVendedor &&
    !rutasVendedor.includes(pathname)
  ) {
    return <Navigate to="/admin/productos" replace />
  }

  return (
    <div className="admin-layout">

      <aside className="admin-menu">

        <Link to="/admin" className="admin-logo">
          <span>LEVEL-UP</span>
          <small>ADMIN</small>
        </Link>

        <nav className="admin-nav">

          {/* Solo administrador */}
          {esAdministrador && (
            <NavLink
              to="/admin"
              end
              className={({ isActive }) =>
                isActive ? 'activo' : ''
              }
            >
              Inicio
            </NavLink>
          )}

          {/* Administrador y vendedor */}
          <NavLink
            to="/admin/productos"
            className={({ isActive }) =>
              isActive ? 'activo' : ''
            }
          >
            Productos
          </NavLink>

          {/* Solo administrador */}
          {esAdministrador && (
            <NavLink
              to="/admin/categorias"
              className={({ isActive }) =>
                isActive ? 'activo' : ''
              }
            >
              Categorías
            </NavLink>
          )}

          <NavLink to="/admin/boletas">Órdenes</NavLink>
          {/* Solo administrador */}
          {esAdministrador && (
            <NavLink
              to="/admin/usuarios"
              className={({ isActive }) =>
                isActive ? 'activo' : ''
              }
            >
              Usuarios
            </NavLink>
          )}

        </nav>

        {esAdministrador && (
          <Link to="/" className="admin-volver">
            ← Volver a la tienda
          </Link>
        )}

        <button type="button" className="admin-salir" onClick={salir}>
          Cerrar sesión
        </button>

      </aside>

      <main className="admin-contenido">
        <Outlet />
      </main>

    </div>
  )
}

export default AdminLayout
