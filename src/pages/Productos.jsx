
import { useState, useContext } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ProductosContext } from '../context/tiendaContext.js'
import ProductCard from '../components/ProductCard.jsx'

function Productos() {

  // Productos compartidos
  const { productos, cargando, error } = useContext(ProductosContext)

  // Estados de los filtros
  const [busqueda, setBusqueda] = useState('')
  const [params] = useSearchParams()
  const [categoria, setCategoria] = useState(params.get('categoria') || 'todos')
  const [orden, setOrden] = useState('normal')

  // Obtener categorías
  const categorias = [...new Set(
    productos.map(producto => producto.categoria)
  )]

  // Filtrar y ordenar productos
  const productosFiltrados = productos
    .filter(producto =>
      producto.nombre.toLowerCase().includes(
        busqueda.trim().toLowerCase()
      )
    )
    .filter(producto =>
      categoria === 'todos' ||
      producto.categoria === categoria
    )
    .sort((a, b) => {
      if (orden === 'menor') return a.precio - b.precio
      if (orden === 'mayor') return b.precio - a.precio
      return 0
    })

  return (
    <main>
      <section className="catalogo">

        {/* Ruta */}
        <div className="ruta-productos">
          <Link to="/">Inicio</Link>
          <span>/</span>
          <span>Encuentra tu siguiente nivel</span>
        </div>

        {/* Encabezado */}
        <div className="encabezado-productos">
          <h1>Encuentra tu siguiente nivel</h1>
          <p>
            Explora nuestro catálogo y prepara tu próxima partida.
          </p>
        </div>

        {/* Filtros */}
        <div className="filtros-productos row g-3">

          {/* Buscar */}
          <div className="campo-filtro col-12 col-md-4">
            <label className="form-label" htmlFor="buscar-producto">
              Buscar producto
            </label>

            <input className="form-control"
              type="text"
              id="buscar-producto"
              placeholder="Nombre del producto"
              list="sugerencias-productos"
              autoComplete="off"
              maxLength={100}
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
            {/* Sugerencias con los nombres del catálogo */}
            <datalist id="sugerencias-productos">
              {productos.map(producto => (
                <option key={producto.id} value={producto.nombre} />
              ))}
            </datalist>
          </div>

          {/* Categorías */}
          <div className="campo-filtro col-12 col-md-4">
            <label className="form-label" htmlFor="filtro-categoria">
              Categoría
            </label>

            <select className="form-select"
              id="filtro-categoria"
              value={categoria}
              onChange={(e) => setCategoria(e.target.value)}
            >
              <option value="todos">
                Todas las categorías
              </option>

              {categorias.map(cat => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Ordenar */}
          <div className="campo-filtro col-12 col-md-4">
            <label className="form-label" htmlFor="orden-precio">
              Ordenar por precio
            </label>

            <select className="form-select"
              id="orden-precio"
              value={orden}
              onChange={(e) => setOrden(e.target.value)}
            >
              <option value="normal">
                Orden del catálogo
              </option>

              <option value="menor">
                Precio: menor a mayor
              </option>

              <option value="mayor">
                Precio: mayor a menor
              </option>
            </select>
          </div>

        </div>

        {/* Cantidad de productos */}
        <p className="cantidad-productos">
          {productosFiltrados.length === 1
            ? '1 producto'
            : `${productosFiltrados.length} productos`}
        </p>

        {/* Catálogo */}
        <div className="row g-4">

          {productosFiltrados.map(producto => (
            <div className="col-12 col-sm-6 col-lg-4 col-xl-3" key={producto.id}>
              <ProductCard producto={producto} />
            </div>
          ))}

        </div>

        {/* Estado de la carga */}
        {cargando && <p className="text-center py-4">Cargando productos...</p>}
        {error && <p className="text-center py-4" role="alert">{error}</p>}
        {!cargando && !error && productosFiltrados.length === 0 && (
          <p className="text-center py-4">
            No se encontraron productos.
          </p>
        )}

      </section>
    </main>
  )
}

export default Productos
