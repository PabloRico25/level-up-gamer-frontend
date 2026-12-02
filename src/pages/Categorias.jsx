import { useContext } from 'react'
import { Link } from 'react-router-dom'
import { ProductosContext } from '../context/tiendaContext.js'

const cantidadTexto = n => `${n} ${n === 1 ? 'producto' : 'productos'}`

export default function Categorias() {
    const { productos, cargando, error } = useContext(ProductosContext)
    const categorias = [...new Set(productos.map(p => p.categoria))]
    return (
        <main className="container py-5">
            <h1>Categorías</h1>
            <p>Elige una categoría para ver sus productos.</p>
            {cargando && <p>Cargando categorías...</p>}
            {error && <p className="error" role="alert">{error}</p>}
            <div className="row g-4">
                {categorias.map(cat => (
                    <div className="col-12 col-sm-6 col-lg-4" key={cat}>
                        <article className="beneficio-duoc h-100 d-flex flex-column align-items-start justify-content-between gap-3">
                            <h2>{cat}</h2>
                            <p>{cantidadTexto(productos.filter(p => p.categoria === cat).length)}</p>
                            <Link className="btn btn-levelup boton-principal" to={`/productos?categoria=${encodeURIComponent(cat)}`}>Ver productos</Link>
                        </article>
                    </div>
                ))}
            </div>
        </main>
    )
}