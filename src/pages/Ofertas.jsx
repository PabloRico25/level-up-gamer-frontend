import { useContext } from 'react'
import { ProductosContext } from '../context/tiendaContext.js'
import ProductCard from '../components/ProductCard.jsx'
import { formatoPrecio } from '../utils/tienda.js'

export default function Ofertas() {
    const { productos, cargando, error } = useContext(ProductosContext)
    return (
        <main className="container py-5">
            <h1>Ofertas</h1>
            <p>Con tu correo Duoc tienes 20% de descuento en todos los productos.</p>
            {cargando && <p>Cargando ofertas...</p>}
            {error && <p className="error" role="alert">{error}</p>}
            <div className="row g-4">
                {productos.map(p => (
                    <div className="col-12 col-sm-6 col-lg-4 col-xl-3" key={p.id}>
                        <ProductCard producto={p} />
                        <p className="cantidad-productos"><s>{formatoPrecio(p.precio)}</s> Precio Duoc: {formatoPrecio(Math.round(p.precio * 0.8))}</p>
                    </div>
                ))}
            </div>
        </main>
    )
}