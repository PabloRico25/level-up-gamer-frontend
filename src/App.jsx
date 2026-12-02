import RutaSesion from './components/RutaSesion.jsx'
import Boletas from './pages/Boletas.jsx'
import BoletaDetalle from './pages/BoletaDetalle.jsx'
import { Routes, Route, useLocation } from 'react-router-dom'
import Navbar from './components/navbar.jsx'
import Footer from './components/Footer.jsx'
import AdminLayout from './components/AdminLayout.jsx'
import Inicio from './pages/Inicio.jsx'
import Productos from './pages/Productos.jsx'
import DetalleProducto from './pages/DetalleProducto.jsx'
import Carrito from './pages/Carrito.jsx'
import Login from './pages/Login.jsx'
import Registro from './pages/Registro.jsx'
import Nosotros from './pages/Nosotros.jsx'
import Blog from './pages/Blog.jsx'
import ArticuloBlog from './pages/ArticuloBlog.jsx'
import Contacto from './pages/Contacto.jsx'
import Admin from './pages/Admin.jsx'
import AdminProductos from './pages/AdminProductos.jsx'
import AdminProductoFormulario from './pages/AdminProductoFormulario.jsx'
import AdminProductoDetalle from './pages/AdminProductoDetalle.jsx'
import AdminUsuarios from './pages/AdminUsuarios.jsx'
import AdminCategorias from './pages/AdminCategorias.jsx'
import AdminUsuarioFormulario from './pages/AdminUsuarioFormulario.jsx'
import AdminUsuarioDetalle from './pages/AdminUsuarioDetalle.jsx'
import CompraFallida from './pages/CompraFallida.jsx'
import Checkout from './pages/Checkout.jsx'
import CompraExitosa from './pages/CompraExitosa.jsx'
import SoloTienda from './components/SoloTienda.jsx'
import Categorias from './pages/Categorias.jsx'
import Ofertas from './pages/Ofertas.jsx'

function App() {
  const { pathname } = useLocation()
  const esAdmin = pathname.startsWith('/admin')
  return <>
    {!esAdmin && <><div className="barra-duoc">COMUNIDAD DUOC · 20% de descuento con tu cuenta Duoc</div><Navbar /></>}
    <Routes>
      <Route path="/" element={<SoloTienda><Inicio/></SoloTienda>}/>
      <Route path="/productos" element={<Productos/>}/>
      <Route path="/detalle-producto" element={<DetalleProducto/>}/>
      <Route path="/carrito" element={<Carrito/>}/>
      <Route path="/compra-fallida" element={<RutaSesion><CompraFallida/></RutaSesion>}/>
      <Route path="/checkout" element={<RutaSesion><Checkout/></RutaSesion>}/>
      <Route path="/compra-exitosa/:id" element={<RutaSesion><CompraExitosa/></RutaSesion>}/>
      <Route path="/mis-compras" element={<RutaSesion><Boletas/></RutaSesion>}/>
      <Route path="/boleta/:id" element={<RutaSesion><BoletaDetalle/></RutaSesion>}/>
      <Route path="/login" element={<Login/>}/>
      <Route path="/registro" element={<Registro/>}/>
      <Route path="/nosotros" element={<SoloTienda><Nosotros/></SoloTienda>}/>
      <Route path="/blog" element={<SoloTienda><Blog/></SoloTienda>}/>
      <Route path="/:articulo" element={<ArticuloBlog/>}/>
      <Route path="/contacto" element={<SoloTienda><Contacto/></SoloTienda>}/>
      <Route path="/categorias" element={<SoloTienda><Categorias/></SoloTienda>}/>
      <Route path="/ofertas" element={<SoloTienda><Ofertas/></SoloTienda>}/>
      <Route path="/admin" element={<AdminLayout/>}>
        <Route index element={<Admin/>}/>
        <Route path="productos" element={<AdminProductos/>}/>
        <Route path="producto-nuevo" element={<AdminProductoFormulario/>}/>
        <Route path="producto-editar" element={<AdminProductoFormulario editar/>}/>
        <Route path="producto-detalle" element={<AdminProductoDetalle/>}/>
        <Route path="boletas" element={<Boletas admin/>}/>
        <Route path="boleta-detalle" element={<BoletaDetalle admin/>}/>
        <Route path="categorias" element={<AdminCategorias/>}/>
        <Route path="usuarios" element={<AdminUsuarios/>}/>
        <Route path="usuario-nuevo" element={<AdminUsuarioFormulario/>}/>
        <Route path="usuario-editar" element={<AdminUsuarioFormulario editar/>}/>
        <Route path="usuario-detalle" element={<AdminUsuarioDetalle/>}/>
      </Route>
      <Route path="*" element={<main className="container py-5"><h1>Página no encontrada</h1><a href="/">Volver al inicio</a></main>}/>
    </Routes>
    {!esAdmin && <Footer/>}
  </>
}
export default App