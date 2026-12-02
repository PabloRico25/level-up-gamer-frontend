import { useContext, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ProductosContext, SesionContext } from '../context/tiendaContext.js'
import { enStockCritico, formatoPrecio } from '../utils/tienda.js'

function AdminProductos() {
  const { productos, cargando, error, desactivar } = useContext(ProductosContext)
  const { sesion } = useContext(SesionContext)
  const administrador = sesion?.tipo === 'Administrador'
  const [errorAccion, setErrorAccion] = useState('')
  // ?filtro=critico muestra solo los productos con stock igual o menor al crítico
  const [parametros] = useSearchParams()
  const soloCriticos = parametros.get('filtro') === 'critico'
  const criticos = productos.filter(enStockCritico)
  const lista = soloCriticos ? criticos : productos

  async function quitar(p) {
    if (!window.confirm(`¿Desactivar "${p.nombre}"? Dejará de aparecer en la tienda.`)) return
    setErrorAccion('')
    try {
      await desactivar(p.id)
    } catch (e) {
      setErrorAccion(e.message)
    }
  }

  return <>
    <div className="admin-encabezado admin-encabezado-fila">
      <div><p className="admin-etiqueta">GESTIÓN DE PRODUCTOS</p><h1>Productos</h1></div>
      {administrador && <Link className="btn btn-levelup admin-boton" to="/admin/producto-nuevo">+ Nuevo producto</Link>}
    </div>
    <nav className="btn-group mb-3" aria-label="Filtrar productos">
      <Link to="/admin/productos" className={`btn btn-sm ${soloCriticos ? 'btn-outline-levelup' : 'btn-levelup'}`} aria-current={soloCriticos ? undefined : 'page'}>Todos ({productos.length})</Link>
      <Link to="/admin/productos?filtro=critico" className={`btn btn-sm ${soloCriticos ? 'btn-levelup' : 'btn-outline-levelup'}`} aria-current={soloCriticos ? 'page' : undefined}>Stock crítico ({criticos.length})</Link>
    </nav>
    {error && <p className="admin-error" role="alert">{error}</p>}
    {errorAccion && <p className="admin-error" role="alert">{errorAccion}</p>}
    <div className="admin-tabla-contenedor table-responsive"><table className="table table-hover align-middle admin-tabla"><thead><tr>
      <th>Código</th><th>Nombre</th><th>Categoría</th><th>Precio</th><th>Stock</th><th>Stock crítico</th><th>Acciones</th>
    </tr></thead><tbody>
      {lista.map(p => <tr key={p.id}>
        <td>{p.id}</td><td>{p.nombre}</td><td>{p.categoria}</td><td>{formatoPrecio(p.precio)}</td>
        <td>{p.stock} {enStockCritico(p) && <span className="admin-critico">Crítico</span>}</td>
        <td>{p.stockCritico ?? '—'}</td>
        <td>
          <Link className="admin-accion" to={`/admin/producto-detalle?id=${encodeURIComponent(p.id)}`}>Ver</Link>
          {administrador && <><Link className="admin-accion" to={`/admin/producto-editar?id=${encodeURIComponent(p.id)}`}>Editar</Link>
          <button type="button" className="admin-accion-eliminar" onClick={() => quitar(p)}>Desactivar</button></>}
        </td>
      </tr>)}
    </tbody></table>
    {cargando && <p className="p-4">Cargando productos...</p>}
    {!cargando && lista.length === 0 && !error && <p className="p-4">{soloCriticos ? 'No hay productos en stock crítico.' : 'No hay productos registrados.'}</p>}
    </div>
  </>
}
export default AdminProductos