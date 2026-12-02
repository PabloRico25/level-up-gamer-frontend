// Punto de entrada del bundle de pruebas (no usa Fast Refresh)
/* eslint-disable react-refresh/only-export-components */
import Carrito from '../src/pages/Carrito.jsx'
import Checkout from '../src/pages/Checkout.jsx'
import Login from '../src/pages/Login.jsx'
import Registro from '../src/pages/Registro.jsx'
import Contacto from '../src/pages/Contacto.jsx'
import CompraFallida from '../src/pages/CompraFallida.jsx'
import CompraExitosa from '../src/pages/CompraExitosa.jsx'
import Navbar from '../src/components/navbar.jsx'
import RutaSesion from '../src/components/RutaSesion.jsx'
import AdminLayout from '../src/components/AdminLayout.jsx'
import AdminUsuarioFormulario from '../src/pages/AdminUsuarioFormulario.jsx'
import Footer from '../src/components/Footer.jsx'
import AdminCategorias from '../src/pages/AdminCategorias.jsx'
import AdminProductos from '../src/pages/AdminProductos.jsx'
import { createRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import ProductCard from '../src/components/ProductCard.jsx'
import { CarritoContext, SesionContext, ProductosContext } from '../src/context/tiendaContext.js'

const productosPrueba = [{ id: 'A', nombre: 'Mouse', categoria: 'Accesorios', precio: 100, stock: 5, imagen: '' }]

// Muestra la ruta actual para comprobar redirecciones (navigate / <Navigate>)
function RutaActual() {
  const { pathname } = useLocation()
  return <output id="ruta-actual">{pathname}</output>
}

// Páginas que se pueden montar con renderPagina; la ruta define los parámetros (:id)
const paginas = {
  Login: { ruta: '/login', elemento: <Login /> },
  Registro: { ruta: '/registro', elemento: <Registro /> },
  Contacto: { ruta: '/contacto', elemento: <Contacto /> },
  Carrito: { ruta: '/carrito', elemento: <Carrito /> },
  Checkout: { ruta: '/checkout', elemento: <Checkout /> },
  CompraFallida: { ruta: '/compra-fallida', elemento: <CompraFallida /> },
  CompraExitosa: { ruta: '/compra-exitosa/:id', elemento: <CompraExitosa /> },
  Navbar: { ruta: '*', url: '/', elemento: <Navbar /> },
  AdminUsuarioNuevo: { ruta: '/admin/usuario-nuevo', elemento: <AdminUsuarioFormulario /> },
  Footer: { ruta: '*', url: '/', elemento: <Footer /> },
  AdminCategorias: { ruta: '/admin/categorias', elemento: <AdminCategorias /> },
  AdminProductos: { ruta: '/admin/productos', elemento: <AdminProductos /> }
}

function montar(contenedor, arbol) {
  const root = createRoot(contenedor)
  flushSync(() => root.render(arbol))
  return () => root.unmount()
}

function Proveedores({ sesion, carrito, productos, children }) {
  return (
    <SesionContext.Provider value={sesion}>
      <ProductosContext.Provider value={productos}>
        <CarritoContext.Provider value={carrito}>{children}</CarritoContext.Provider>
      </ProductosContext.Provider>
    </SesionContext.Provider>
  )
}

window.LevelUpTest = {
  productosPrueba,

  // Monta una página con valores de contexto configurables.
  // opciones: { url, estado, sesion, carrito, productos } (los contextos se combinan con valores por defecto)
  renderPagina(contenedor, nombre, opciones = {}) {
    const pagina = paginas[nombre]
    const sesion = { sesion: null, cargandoSesion: false, iniciarSesion: async () => {}, cerrarSesion: async () => {}, ...opciones.sesion }
    const carrito = { carrito: [], cantidadTotal: 0, agregarAlCarrito: () => {}, cambiarCantidad: () => {}, eliminarDelCarrito: () => {}, vaciarCarrito: () => {}, ...opciones.carrito }
    const productos = { productos: productosPrueba, cargando: false, error: '', recargar: async () => {}, ...opciones.productos }
    const url = opciones.url || pagina.url || pagina.ruta
    const [pathname, query] = url.split('?')
    return montar(contenedor,
      <MemoryRouter initialEntries={[{ pathname, search: query ? `?${query}` : '', state: opciones.estado }]}>
        <Proveedores sesion={sesion} carrito={carrito} productos={productos}>
          <Routes>
            <Route path={pagina.ruta} element={pagina.elemento} />
            <Route path="*" element={null} />
          </Routes>
          <RutaActual />
        </Proveedores>
      </MemoryRouter>
    )
  },

  // Rutas protegidas: RutaSesion (/privado) y AdminLayout (/admin/...)
  renderProtegida(contenedor, url, sesion = null, cargandoSesion = false, cerrarSesion = async () => {}) {
    return montar(contenedor,
      <MemoryRouter initialEntries={[url]}>
        <SesionContext.Provider value={{ sesion, cargandoSesion, cerrarSesion }}>
          <Routes>
            <Route path="/privado" element={<RutaSesion><p id="contenido">Contenido privado</p></RutaSesion>} />
            <Route path="/admin" element={<AdminLayout />}>
              <Route path="productos" element={<p id="contenido">Productos admin</p>} />
              <Route path="usuarios" element={<p id="contenido">Usuarios admin</p>} />
            </Route>
            <Route path="*" element={null} />
          </Routes>
          <RutaActual />
        </SesionContext.Provider>
      </MemoryRouter>
    )
  },

  renderCarrito(contenedor, vaciar, recargar) {
    return montar(contenedor, <MemoryRouter><SesionContext.Provider value={{sesion:{tipo:'Cliente',correo:'prueba@duoc.cl'}}}><ProductosContext.Provider value={{productos:[{id:'A',nombre:'Mouse',precio:100,stock:5}],recargar}}><CarritoContext.Provider value={{carrito:[{id:'A',cantidad:1}],cambiarCantidad:()=>{},eliminarDelCarrito:()=>{},vaciarCarrito:vaciar}}><Carrito/></CarritoContext.Provider></ProductosContext.Provider></SesionContext.Provider></MemoryRouter>)
  },

  renderCheckout(contenedor, vaciar, recargar) {
    const sesion={tipo:'Cliente',correo:'prueba@duoc.cl',nombre:'Ana Prueba',region:'Arica y Parinacota',comuna:'Arica',direccion:'Calle Falsa 123'}
    return montar(contenedor, <MemoryRouter><SesionContext.Provider value={{sesion}}><ProductosContext.Provider value={{productos:[{id:'A',nombre:'Mouse',precio:100,stock:5}],recargar}}><CarritoContext.Provider value={{carrito:[{id:'A',cantidad:1}],cambiarCantidad:()=>{},eliminarDelCarrito:()=>{},vaciarCarrito:vaciar}}><Checkout/></CarritoContext.Provider></ProductosContext.Provider></SesionContext.Provider></MemoryRouter>)
  },

  renderCard(contenedor, producto, agregar = () => {}, sesion = null) {
    return montar(contenedor,
      <MemoryRouter>
        <SesionContext.Provider value={{sesion}}><CarritoContext.Provider value={{ agregarAlCarrito: agregar }}>
          <ProductCard producto={producto} />
        </CarritoContext.Provider></SesionContext.Provider>
      </MemoryRouter>
    )
  }
}
