import { Link, useLocation } from 'react-router-dom'
import { formatoPrecio } from '../utils/tienda.js'

export default function CompraFallida() {
    const { state } = useLocation()
    const total = state?.total ?? 0
    const saldo = state?.saldo ?? 0
    return (
        <main className="container py-5">
            <h1>Compra fallida</h1>
            <p className="error" role="alert">No se pudo realizar el pago: tu saldo es insuficiente.</p>
            {state && <>
                <p>Total de la compra: {formatoPrecio(total)}</p>
                <p>Tu saldo: {formatoPrecio(saldo)}</p>
                <p>Te faltan: {formatoPrecio(total - saldo)}</p>
            </>}
            <p>Tu carrito se conservó. Puedes agregar saldo desde el carrito y volver a intentarlo.</p>
            <Link className="btn btn-levelup boton-principal" to="/carrito">Volver al carrito</Link>{' '}
            <Link to="/productos">Seguir comprando</Link>
        </main>
    )
}