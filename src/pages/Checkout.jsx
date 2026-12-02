import { useContext, useRef, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { comprar } from '../api/boletasApi.js'
import { CarritoContext, ProductosContext, SesionContext } from '../context/tiendaContext.js'
import { calcularTotales, formatoPrecio } from '../utils/tienda.js'
import { useSaldo } from '../utils/useSaldo.js'
import { regiones } from '../utils/regiones.js'
import { guardarDatosEnvio, obtenerDatosEnvio } from '../utils/envio.js'

function Checkout() {
    const { carrito, vaciarCarrito } = useContext(CarritoContext)
    const { productos, recargar } = useContext(ProductosContext)
    const { sesion } = useContext(SesionContext)
    const navigate = useNavigate()
    // Precarga: datos del perfil si la sesión los trae; si no, los recordados en el navegador
    const [datos, setDatos] = useState(() => {
        const guardado = obtenerDatosEnvio(sesion?.correo)
        return {
            nombre: guardado.nombre || sesion?.nombre || '',
            telefono: guardado.telefono || '',
            region: sesion?.region || guardado.region || '',
            comuna: sesion?.comuna || guardado.comuna || '',
            direccion: sesion?.direccion || guardado.direccion || ''
        }
    })
    const [errores, setErrores] = useState({})
    const [comprando, setComprando] = useState(false)
    const [errorCompra, setErrorCompra] = useState('')
    const bloqueo = useRef(false)
    const [finalizado, setFinalizado] = useState(false)
    const items = carrito.map(item => ({ ...productos.find(p => p.id === item.id), cantidad: item.cantidad }))
    const { subtotal, descuento, total } = calcularTotales(carrito, productos, sesion?.correo)
    const { saldo: saldoServidor, refrescar } = useSaldo(sesion)
    const saldo = saldoServidor ?? 0
    const regionSeleccionada = regiones.find(r => r.nombre === datos.region)

    function cambiar(e) {
        const { name, value } = e.target
        setDatos(actual => ({ ...actual, [name]: value, ...(name === 'region' ? { comuna: '' } : {}) }))
    }

    function validar() {
        const nuevos = {}
        if (datos.nombre.trim().length < 3) nuevos.nombre = 'Ingresa el nombre de quien recibe.'
        if (!/^(\+?56)?9\d{8}$/.test(datos.telefono.replace(/\s/g, ''))) nuevos.telefono = 'Ingresa un celular válido, por ejemplo 9 1234 5678.'
        if (!datos.region) nuevos.region = 'Selecciona una región.'
        if (!datos.comuna) nuevos.comuna = 'Selecciona una comuna.'
        if (datos.direccion.trim().length < 5) nuevos.direccion = 'Ingresa calle y número.'
        return nuevos
    }

    async function confirmar(e) {
        e.preventDefault()
        if (bloqueo.current) return
        const nuevos = validar()
        setErrores(nuevos)
        if (Object.keys(nuevos).length) return
        if (saldoServidor !== null && total > saldo) { navigate('/compra-fallida', { state: { total, saldo } }); return }
        bloqueo.current = true; setComprando(true); setErrorCompra('')
        try {
            const boleta = await comprar(carrito)
            localStorage.setItem(`envio:${boleta.id}`, JSON.stringify(datos))
            guardarDatosEnvio(sesion.correo, datos)
            setFinalizado(true)
            vaciarCarrito()
            await recargar()
            navigate(`/compra-exitosa/${boleta.id}`, { state: { total: boleta.total } })
        } catch (err) {
            if (err.estado === 402) {
                const actual = await refrescar()
                navigate('/compra-fallida', { state: { total, saldo: actual ?? saldo } })
                return
            }
            setErrorCompra(err.message + ' El carrito se conserva. Si hubo un corte de conexión, revisa Mis compras antes de volver a confirmar.')
            await recargar()
        } finally { bloqueo.current = false; setComprando(false) }
    }

    if (sesion?.tipo === 'Vendedor') return <Navigate to="/admin/productos" replace />
    if (!items.length && !finalizado) return <Navigate to="/carrito" replace />
    return (
        <main><section className="carrito-pagina">
            <div className="ruta-carrito"><Link to="/">Inicio</Link><span>/</span><Link to="/carrito">Tu carrito</Link><span>/</span><span>Checkout</span></div>
            <h1>Checkout</h1>
            <div className="carrito-contenido">
                <form id="form-checkout" className="form-registro" onSubmit={confirmar} noValidate>
                    <p className="mensaje-formulario">Despacho a domicilio a todo Chile, sin costo de envío.</p>
                    <div className="registro-grid">
                        <div className="campo-registro">
                            <label className="form-label" htmlFor="nombre">Nombre de quien recibe</label>
                            <input id="nombre" name="nombre" type="text" autoComplete="name" maxLength={100} value={datos.nombre} onChange={cambiar} className={`form-control ${errores.nombre ? 'campo-error' : ''}`} />
                            <p className="error">{errores.nombre}</p>
                        </div>
                        <div className="campo-registro">
                            <label className="form-label" htmlFor="telefono">Teléfono celular</label>
                            <input id="telefono" name="telefono" type="tel" autoComplete="tel" maxLength={15} placeholder="9 1234 5678" value={datos.telefono} onChange={cambiar} className={`form-control ${errores.telefono ? 'campo-error' : ''}`} />
                            <p className="error">{errores.telefono}</p>
                        </div>
                        <div className="campo-registro">
                            <label className="form-label" htmlFor="region">Región</label>
                            <select id="region" name="region" autoComplete="address-level1" value={datos.region} onChange={cambiar} className={`form-select ${errores.region ? 'campo-error' : ''}`}>
                                <option value="">Selecciona una región</option>
                                {regiones.map(r => <option key={r.nombre} value={r.nombre}>{r.nombre}</option>)}
                            </select>
                            <p className="error">{errores.region}</p>
                        </div>
                        <div className="campo-registro">
                            <label className="form-label" htmlFor="comuna">Comuna</label>
                            <select id="comuna" name="comuna" autoComplete="address-level2" value={datos.comuna} onChange={cambiar} disabled={!datos.region} className={`form-select ${errores.comuna ? 'campo-error' : ''}`}>
                                <option value="">Selecciona una comuna</option>
                                {regionSeleccionada?.comunas.map(c => <option key={c} value={c}>{c}</option>)}
                            </select>
                            <p className="error">{errores.comuna}</p>
                        </div>
                        <div className="campo-registro campo-completo">
                            <label className="form-label" htmlFor="direccion">Dirección de entrega</label>
                            <input id="direccion" name="direccion" type="text" autoComplete="street-address" maxLength={300} value={datos.direccion} onChange={cambiar} className={`form-control ${errores.direccion ? 'campo-error' : ''}`} />
                            <small>Calle, número y depto o casa.</small>
                            <p className="error">{errores.direccion}</p>
                        </div>
                    </div>
                </form>
                <aside className="resumen-carrito">
                    <h2>Tu pedido</h2>
                    {items.map(p => <div className="resumen-linea" key={p.id}><span>{p.cantidad} × {p.nombre}</span><span>{formatoPrecio(p.precio * p.cantidad)}</span></div>)}
                    <div className="resumen-linea"><span>Subtotal</span><span>{formatoPrecio(subtotal)}</span></div>
                    <div className="resumen-linea"><span>Descuento Duoc (20%)</span><span>−{formatoPrecio(descuento)}</span></div>
                    <div className="resumen-linea"><span>Envío</span><span>Gratis</span></div>
                    <div className="resumen-total"><span>Total a pagar</span><span>{formatoPrecio(total)}</span></div>
                    <div className="resumen-linea"><span>Tu saldo</span><span>{formatoPrecio(saldo)}</span></div>
                    <button type="submit" form="form-checkout" className="btn btn-levelup boton-finalizar" disabled={comprando}>{comprando ? 'Registrando compra...' : 'Confirmar compra'}</button>
                    <Link to="/carrito" className="seguir-comprando">← Volver al carrito</Link>
                    {errorCompra && <p className="error" role="alert">{errorCompra}</p>}
                </aside>
            </div>
        </section></main>
    )
}
export default Checkout