import { useContext, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { CarritoContext, ProductosContext, SesionContext } from '../context/tiendaContext.js'
import { calcularTotales, formatoPrecio } from '../utils/tienda.js'
import { useSaldo } from '../utils/useSaldo.js'

function Carrito() {
  const { carrito, cambiarCantidad, eliminarDelCarrito } = useContext(CarritoContext)
  const { productos } = useContext(ProductosContext)
  const { sesion } = useContext(SesionContext)
  const items = carrito.map(item => ({ ...productos.find(p => p.id === item.id), cantidad: item.cantidad }))
  const { subtotal, descuento, total } = calcularTotales(carrito, productos, sesion?.correo)
  const neto = Math.round(total / 1.19)
  const iva = total - neto
  const navigate = useNavigate()
  const [montoRecarga, setMontoRecarga] = useState('')
  const [errorSaldo, setErrorSaldo] = useState('')
  const { saldo: saldoServidor, error: errorConsulta, recargar } = useSaldo(sesion)
  const saldo = saldoServidor ?? 0
  async function agregarSaldo() {
    const monto = Math.floor(Number(montoRecarga))
    if (!sesion || !(monto > 0)) return
    try {
      await recargar(monto)
      setMontoRecarga('')
      setErrorSaldo('')
    } catch (err) {
      setErrorSaldo(err.message)
    }
  }
  function finalizarCompra() {
    if (!items.length) return
    if (!sesion) { navigate('/login'); return }
    if (saldoServidor !== null && total > saldo) { navigate('/compra-fallida', { state: { total, saldo } }); return }
    navigate('/checkout')
  }
  if (sesion?.tipo === 'Vendedor') return <Navigate to="/admin/productos" replace />
  return (
      <main><section className="carrito-pagina">
        <div className="ruta-carrito"><Link to="/">Inicio</Link><span>/</span><span>Tu carrito</span></div>
        <h1>Tu carrito</h1>
        <div className="carrito-contenido">
          <div className="carrito-productos">
            <div id="lista-carrito">
              {items.length === 0 ? <p className="carrito-vacio">Tu carrito está vacío.</p> : items.map(producto => (
                  <article className="item-carrito" key={producto.id}>
                    <div className="item-carrito-imagen"><img src={producto.imagen} alt={producto.nombre}/></div>
                    <div className="item-carrito-info">
                      <h3><Link to={`/detalle-producto?id=${producto.id}`}>{producto.nombre}</Link></h3>
                      <p className="item-carrito-precio">{formatoPrecio(producto.precio)} c/u · {formatoPrecio(producto.precio * producto.cantidad)}</p>
                      <div className="item-carrito-cantidad">
                        <label className="form-label" htmlFor={`cantidad-${producto.id}`}>Cantidad (máx. {producto.stock})</label>
                        <input className="form-control" id={`cantidad-${producto.id}`} type="number" min="1" max={producto.stock} value={producto.cantidad} onChange={e => cambiarCantidad(producto.id, e.target.value)} />
                      </div>
                    </div>
                    <button type="button" className="btn btn-peligro boton-eliminar" onClick={() => eliminarDelCarrito(producto.id)}>Eliminar</button>
                  </article>
              ))}
            </div>
            <Link to="/productos" className="seguir-comprando">← Seguir comprando</Link>
          </div>
          <aside className="resumen-carrito">
            <h2>Resumen del carrito</h2>
            <div className="resumen-linea"><span>Subtotal</span><span>{formatoPrecio(subtotal)}</span></div>
            <div className="resumen-linea"><span>Descuento Duoc (20%)</span><span>−{formatoPrecio(descuento)}</span></div>
            <div className="resumen-total"><span>Total productos</span><span>{formatoPrecio(total)}</span></div>
            <div className="resumen-linea"><span>Neto</span><span>{formatoPrecio(neto)}</span></div>
            <div className="resumen-linea"><span>IVA (19%) incluido</span><span>{formatoPrecio(iva)}</span></div>
            {sesion && <div className="resumen-linea"><span>Tu saldo</span><span>{formatoPrecio(saldo)}</span></div>}{/* NUEVO */}
            {sesion && <div className="recarga-saldo">
              <label className="form-label" htmlFor="recarga-saldo">Agregar saldo</label>
              <div className="recarga-saldo-fila">
                <input className="form-control" id="recarga-saldo" autoComplete="off" type="number" min="1" step="1" placeholder="Monto en pesos" value={montoRecarga} onChange={e => setMontoRecarga(e.target.value)} />
                <button type="button" className="btn btn-outline-levelup boton-recarga" onClick={agregarSaldo}>Agregar</button>
              </div>
              {(errorSaldo || errorConsulta) && <p className="error" role="alert">{errorSaldo || errorConsulta}</p>}
            </div>}
            <button type="button" className="btn btn-levelup boton-finalizar" disabled={!items.length} onClick={finalizarCompra}>Finalizar compra</button>
            {!sesion && <p className="mensaje-duoc-carrito">Inicia sesión con tu cuenta Duoc para aplicar el descuento.</p>}
            <p>La compra registra una boleta y descuenta stock. No procesa pagos bancarios ni despacho.</p>
          </aside>
        </div>
      </section></main>
  )
}
export default Carrito