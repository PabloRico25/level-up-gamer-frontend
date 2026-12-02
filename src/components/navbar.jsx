import { useContext, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { CarritoContext, SesionContext } from '../context/tiendaContext.js'

function Navbar() {

  const navigate = useNavigate()

  const { cantidadTotal } = useContext(CarritoContext)

  const {
    sesion,
    cargandoSesion,
    cerrarSesion
  } = useContext(SesionContext)

  const [cerrando, setCerrando] = useState(false)

  // Menú hamburguesa (Bootstrap navbar-collapse) controlado con React
  const [menuAbierto, setMenuAbierto] = useState(false)

  // Al elegir un enlace en el celular, se cierra el menú
  function cerrarMenuAlNavegar(e) {
    if (e.target.closest('a')) setMenuAbierto(false)
  }

  // Cerrar sesión mediante Spring Boot
  async function manejarCerrarSesion(e) {
    e.preventDefault()

    if (cerrando) return

    setCerrando(true)

    try {
      await cerrarSesion()
      navigate('/')
    } catch (error) {
      console.error('Error al cerrar sesión:', error)
      window.alert(
          'No se pudo confirmar el cierre de sesión en el servidor. Revisa tu conexión.'
      )
    } finally {
      setCerrando(false)
    }
  }

  const claseEnlace = ({ isActive }) => `nav-link${isActive ? ' active activo' : ''}`

  return (
      <header>
        <nav className="navbar navbar-expand-lg" aria-label="Menú principal">
          <div className="container-fluid contenedor-navbar">

            <Link to="/" className="navbar-brand logo" onClick={() => setMenuAbierto(false)}>
              <span>LEVEL-UP</span>
              <small>GAMER</small>
            </Link>

            <button
                type="button"
                className="navbar-toggler"
                aria-controls="menu-navegacion"
                aria-expanded={menuAbierto}
                aria-label={menuAbierto ? 'Cerrar menú' : 'Abrir menú'}
                onClick={() => setMenuAbierto(abierto => !abierto)}
            >
              <span className="navbar-toggler-icon"></span>
            </button>

            <div
                id="menu-navegacion"
                className={`collapse navbar-collapse${menuAbierto ? ' show' : ''}`}
                onClick={cerrarMenuAlNavegar}
            >

              <ul className="navbar-nav menu-principal mx-lg-auto">
                {sesion?.tipo !== 'Vendedor' && <li className="nav-item"><NavLink to="/" end className={claseEnlace}>Inicio</NavLink></li>}
                <li className="nav-item"><NavLink to="/productos" className={claseEnlace}>Productos</NavLink></li>
                {sesion?.tipo !== 'Vendedor' && <>
                  <li className="nav-item"><NavLink to="/categorias" className={claseEnlace}>Categorías</NavLink></li>
                  <li className="nav-item"><NavLink to="/ofertas" className={claseEnlace}>Ofertas</NavLink></li>
                  <li className="nav-item"><NavLink to="/nosotros" className={claseEnlace}>Nosotros</NavLink></li>
                  <li className="nav-item"><NavLink to="/blog" className={claseEnlace}>Blog</NavLink></li>
                  <li className="nav-item"><NavLink to="/contacto" className={claseEnlace}>Contacto</NavLink></li>
                </>}
              </ul>

              <div className="menu-usuario d-flex flex-wrap align-items-center">

                {cargandoSesion ? (

                    <span>Verificando sesión...</span>

                ) : sesion ? (

                    <div className="usuario-sesion d-flex flex-wrap align-items-center">

                      <span id="nombre-usuario">
                        Hola, {sesion.nombre}
                      </span>

                      {(sesion.tipo === 'Administrador' ||
                          sesion.tipo === 'Vendedor') && (
                          <Link to="/admin">Panel</Link>
                      )}

                      {sesion.tipo !== 'Vendedor' && <Link to="/mis-compras">Mis compras</Link>}
                      <Link
                          to="/"
                          id="cerrar-sesion"
                          onClick={manejarCerrarSesion}
                          aria-disabled={cerrando}
                      >
                        {cerrando ? 'Saliendo...' : 'Salir'}
                      </Link>

                    </div>

                ) : (

                    <>
                      <Link to="/login" id="link-ingresar">
                        Ingresar
                      </Link>

                      <Link to="/registro" id="link-registro">
                        Registrarse
                      </Link>
                    </>

                )}

                {sesion?.tipo !== 'Vendedor' && <Link
                    to="/carrito"
                    className="carrito"
                    aria-label={`Carrito: ${cantidadTotal} productos`}
                >

                  <svg
                      className="carrito-icono"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      aria-hidden="true"
                  >
                    <path d="M3 3h2l2.4 10.2a2 2 0 0 0 2 1.5h7.7a2 2 0 0 0 2-1.6L21 6H6" />
                    <circle cx="10" cy="19" r="1" />
                    <circle cx="18" cy="19" r="1" />
                  </svg>

                  <span id="contador-carrito">
                    {cantidadTotal}
                  </span>

                </Link>}

              </div>
            </div>
          </div>
        </nav>
      </header>
  )
}

export default Navbar
