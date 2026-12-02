import { Link, useLocation, useParams } from 'react-router-dom'
import { formatoPrecio } from '../utils/tienda.js'

export default function CompraExitosa() {
    const { id } = useParams()
    const { state } = useLocation()
    let envio
    try { envio = JSON.parse(localStorage.getItem(`envio:${id}`)) } catch { envio = null }
    return (
        <main className="container py-5">
            <h1>¡Compra exitosa!</h1>
            <p role="status">Tu pago fue aceptado y tu boleta quedó registrada.</p>
            <p>Boleta N° {id}</p>
            {state?.total != null && <p>Total pagado: {formatoPrecio(state.total)}</p>}
            {envio && <>
                <h2>Datos de entrega</h2>
                <p>{envio.nombre} · {envio.telefono}</p>
                <p>{envio.direccion}, {envio.comuna}, {envio.region}</p>
            </>}
            <Link className="btn btn-levelup boton-principal" to={`/boleta/${id}`}>Ver boleta</Link>{' '}
            <Link to="/productos">Seguir comprando</Link>
        </main>
    )
}