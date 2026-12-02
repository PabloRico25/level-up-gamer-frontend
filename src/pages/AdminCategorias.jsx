import { useContext, useEffect, useState } from 'react'
import { ProductosContext } from '../context/tiendaContext.js'
import { crearCategoria, editarCategoria, eliminarCategoria, listarCategorias } from '../api/categoriasApi.js'
import { LIMITES, validarNombreCategoria } from '../utils/validaciones.js'

const MAX_NOMBRE = LIMITES.categoria

function AdminCategorias() {
  const { productos, recargar } = useContext(ProductosContext)
  const [categorias, setCategorias] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [aviso, setAviso] = useState('')

  const [nuevo, setNuevo] = useState('')
  const [errorNuevo, setErrorNuevo] = useState('')
  const [edicion, setEdicion] = useState(null) // { id, nombre, error }
  const [ocupado, setOcupado] = useState(false)

  useEffect(() => {
    let vigente = true
    listarCategorias()
      .then(lista => { if (vigente) setCategorias(lista) })
      .catch(e => { if (vigente) setError(e.message) })
      .finally(() => { if (vigente) setCargando(false) })
    return () => { vigente = false }
  }, [])

  const cantidad = id => productos.filter(p => p.categoriaId === id).length

  async function crear(e) {
    e.preventDefault()
    setAviso('')
    const problema = validarNombreCategoria(nuevo, categorias)
    setErrorNuevo(problema)
    if (problema) return
    setOcupado(true)
    try {
      const creada = await crearCategoria(nuevo.trim())
      setCategorias(actual => [...actual, creada])
      setNuevo('')
      setAviso(`Categoría "${creada.nombre}" creada.`)
    } catch (err) {
      setErrorNuevo(err.message)
    } finally {
      setOcupado(false)
    }
  }

  async function guardarEdicion(e) {
    e.preventDefault()
    setAviso('')
    const problema = validarNombreCategoria(edicion.nombre, categorias, edicion.id)
    if (problema) return setEdicion({ ...edicion, error: problema })
    setOcupado(true)
    try {
      const actualizada = await editarCategoria(edicion.id, edicion.nombre.trim())
      setCategorias(actual => actual.map(c => c.id === actualizada.id ? actualizada : c))
      setEdicion(null)
      setAviso(`Categoría renombrada a "${actualizada.nombre}".`)
      await recargar() // los productos muestran el nombre de su categoría
    } catch (err) {
      setEdicion(actual => actual && { ...actual, error: err.message })
    } finally {
      setOcupado(false)
    }
  }

  async function eliminar(categoria) {
    setAviso('')
    setError('')
    if (!window.confirm(`¿Eliminar la categoría "${categoria.nombre}"? Esta acción no se puede deshacer.`)) return
    setOcupado(true)
    try {
      await eliminarCategoria(categoria.id)
      setCategorias(actual => actual.filter(c => c.id !== categoria.id))
      setAviso(`Categoría "${categoria.nombre}" eliminada.`)
    } catch (err) {
      // 409: aún tiene productos (también los desactivados, que no aparecen en la tienda)
      setError(err.estado === 409 ? `No se puede eliminar "${categoria.nombre}": todavía tiene productos asociados.` : err.message)
    } finally {
      setOcupado(false)
    }
  }

  return <>
    <div className="admin-encabezado">
      <p className="admin-etiqueta">GESTIÓN DE CATEGORÍAS</p>
      <h1>Categorías</h1>
      <p>Organiza el catálogo. Una categoría solo se puede eliminar cuando no tiene productos.</p>
    </div>

    <form className="admin-form admin-form-categoria mb-4" onSubmit={crear} noValidate aria-labelledby="titulo-nueva-categoria">
      <h2 id="titulo-nueva-categoria" className="h5">Nueva categoría</h2>
      <div className="row g-2 align-items-start">
        <div className="col-12 col-md-8 admin-campo">
          <label className="form-label" htmlFor="nueva-categoria">Nombre</label>
          <input
            id="nueva-categoria"
            className={`form-control ${errorNuevo ? 'campo-error' : ''}`}
            maxLength={MAX_NOMBRE}
            autoComplete="off"
            list="categorias-existentes"
            value={nuevo}
            onChange={e => { setNuevo(e.target.value); setErrorNuevo('') }}
            aria-invalid={errorNuevo ? true : undefined}
            aria-describedby="error-nueva-categoria"
          />
          <datalist id="categorias-existentes">{categorias.map(c => <option key={c.id} value={c.nombre} />)}</datalist>
          <p className="admin-error" id="error-nueva-categoria">{errorNuevo}</p>
        </div>
        <div className="col-12 col-md-4 d-flex align-items-md-end admin-campo-boton">
          <button type="submit" className="btn btn-levelup admin-boton w-100" disabled={ocupado}>+ Agregar categoría</button>
        </div>
      </div>
    </form>

    {aviso && <p className="admin-aviso" role="status">{aviso}</p>}
    {error && <p className="admin-error" role="alert">{error}</p>}

    <div className="admin-tabla-contenedor table-responsive">
      <table className="table table-hover align-middle admin-tabla">
        <thead><tr><th>#</th><th>Categoría</th><th>Productos</th><th>Acciones</th></tr></thead>
        <tbody>
          {categorias.map(c => {
            const total = cantidad(c.id)
            const editando = edicion?.id === c.id
            return <tr key={c.id}>
              <td>{c.id}</td>
              <td>
                {editando
                  ? <form className="d-flex flex-column gap-1" onSubmit={guardarEdicion} noValidate>
                      <label className="visually-hidden" htmlFor={`editar-categoria-${c.id}`}>Nuevo nombre de {c.nombre}</label>
                      <input
                        id={`editar-categoria-${c.id}`}
                        className={`form-control form-control-sm ${edicion.error ? 'campo-error' : ''}`}
                        maxLength={MAX_NOMBRE}
                        autoComplete="off"
                        value={edicion.nombre}
                        onChange={e => setEdicion({ ...edicion, nombre: e.target.value, error: '' })}
                        aria-invalid={edicion.error ? true : undefined}
                        autoFocus
                      />
                      {edicion.error && <span className="admin-error">{edicion.error}</span>}
                      <span className="d-flex gap-2">
                        <button type="submit" className="btn btn-sm btn-levelup" disabled={ocupado}>Guardar</button>
                        <button type="button" className="btn btn-sm btn-outline-levelup" onClick={() => setEdicion(null)}>Cancelar</button>
                      </span>
                    </form>
                  : c.nombre}
              </td>
              <td>
                {total > 0
                  ? `${total} ${total === 1 ? 'producto' : 'productos'}`
                  : <span className="text-secondary">Sin productos</span>}
              </td>
              <td>
                {!editando && <button type="button" className="admin-accion admin-accion-boton" onClick={() => setEdicion({ id: c.id, nombre: c.nombre, error: '' })}>Editar</button>}
                <button
                  type="button"
                  className="admin-accion-eliminar"
                  disabled={ocupado || total > 0}
                  title={total > 0 ? 'Mueve o desactiva sus productos antes de eliminarla' : undefined}
                  onClick={() => eliminar(c)}
                >Eliminar</button>
              </td>
            </tr>
          })}
        </tbody>
      </table>
      {cargando && <p className="p-4">Cargando categorías...</p>}
      {!cargando && !error && categorias.length === 0 && <p className="p-4">No hay categorías registradas.</p>}
    </div>
  </>
}

export default AdminCategorias
