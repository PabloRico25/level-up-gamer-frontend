import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { crearUsuario, editarUsuario, obtenerUsuario } from '../services/usuariosApi.js'
import { regiones } from '../utils/regiones.js'
import { LIMITES, ROLES, limpiarRun, validarUsuarioAdmin } from '../utils/validaciones.js'

const inicial = { run: '', nombre: '', apellidos: '', correo: '', contrasena: '', fechaNacimiento: '', region: '', comuna: '', direccion: '', tipo: 'CLIENTE' }

// Campos de texto: [id, etiqueta, tipo, máximo, autoComplete, ayuda]
const camposTexto = [
  ['run', 'RUN', 'text', 9, 'off', 'Sin puntos ni guion. Ej.: 19011022K'],
  ['nombre', 'Nombre', 'text', LIMITES.nombre, 'off'],
  ['apellidos', 'Apellidos', 'text', LIMITES.apellidos, 'off'],
  ['correo', 'Correo', 'email', LIMITES.correo, 'off', '@duoc.cl, @profesor.duoc.cl o @gmail.com'],
  ['fechaNacimiento', 'Fecha de nacimiento (opcional)', 'date', undefined, 'off', 'Si se indica, debe tener al menos 18 años.']
]

export default function AdminUsuarioFormulario({ editar = false }) {
  const [params] = useSearchParams()
  const id = params.get('id')
  const navigate = useNavigate()
  const [datos, setDatos] = useState(inicial)
  const [errores, setErrores] = useState({})
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(editar)
  const [guardando, setGuardando] = useState(false)

  useEffect(() => {
    if (!editar) return
    let vigente = true
    obtenerUsuario(id)
      .then(u => { if (vigente) setDatos({ ...inicial, ...u, contrasena: '' }) })
      .catch(e => { if (vigente) setError(e.message) })
      .finally(() => { if (vigente) setCargando(false) })
    return () => { vigente = false }
  }, [editar, id])

  // La comuna se reinicia al cambiar de región (selects dependientes)
  function cambiar(e) {
    const { name, value } = e.target
    setDatos(actual => ({ ...actual, [name]: value, ...(name === 'region' ? { comuna: '' } : {}) }))
    setErrores(actual => ({ ...actual, [name]: '' }))
    setError('')
  }

  async function guardar(e) {
    e.preventDefault()
    const nuevos = validarUsuarioAdmin(datos, { editar })
    setErrores(nuevos)
    if (Object.keys(nuevos).length) return
    setGuardando(true)
    try {
      const cuerpo = {
        ...datos,
        run: limpiarRun(datos.run),
        nombre: datos.nombre.trim(),
        apellidos: datos.apellidos.trim(),
        correo: datos.correo.trim().toLowerCase(),
        direccion: datos.direccion.trim(),
        contrasena: datos.contrasena || null
      }
      if (editar) await editarUsuario(id, cuerpo)
      else await crearUsuario(cuerpo)
      navigate('/admin/usuarios')
    } catch (err) {
      // Errores de validación del servidor: se muestran bajo cada campo
      const porCampo = {}
      for (const { campo, mensaje } of err.errores ?? []) porCampo[campo] = mensaje
      setErrores(porCampo)
      setError(err.message)
      setGuardando(false)
    }
  }

  if (cargando) return <p>Cargando usuario...</p>

  // Si un usuario antiguo tiene una región o comuna fuera de la lista, se conserva como opción
  const regionActual = regiones.find(r => r.nombre === datos.region)
  const opcionesRegion = regionActual || !datos.region ? regiones.map(r => r.nombre) : [datos.region, ...regiones.map(r => r.nombre)]
  const comunas = regionActual?.comunas ?? []
  const opcionesComuna = !datos.comuna || comunas.includes(datos.comuna) ? comunas : [datos.comuna, ...comunas]

  const campo = (nombre, etiqueta, control, ayuda) => (
    <div className="admin-campo" key={nombre}>
      <label className="form-label" htmlFor={nombre}>{etiqueta}</label>
      {control}
      {ayuda && <small id={`ayuda-${nombre}`}>{ayuda}</small>}
      <p className="admin-error" id={`error-${nombre}`}>{errores[nombre]}</p>
    </div>
  )
  const atributos = nombre => ({
    id: nombre,
    name: nombre,
    onChange: cambiar,
    'aria-invalid': errores[nombre] ? true : undefined,
    'aria-describedby': `ayuda-${nombre} error-${nombre}`
  })

  return <>
    <div className="admin-encabezado"><p className="admin-etiqueta">GESTIÓN DE USUARIOS</p><h1>{editar ? 'Editar usuario' : 'Crear usuario'}</h1></div>
    <form className="admin-form" onSubmit={guardar} noValidate>
      {error && <p className="admin-error" role="alert">{error}</p>}
      <div className="admin-form-grid">
        {camposTexto.map(([nombre, etiqueta, tipo, max, autoComplete, ayuda]) => campo(nombre, etiqueta,
          <input className={`form-control ${errores[nombre] ? 'campo-error' : ''}`} type={tipo} maxLength={max} autoComplete={autoComplete} value={datos[nombre] || ''} {...atributos(nombre)} />,
          ayuda))}

        {campo('contrasena', editar ? 'Nueva contraseña (opcional)' : 'Contraseña',
          <input className={`form-control ${errores.contrasena ? 'campo-error' : ''}`} type="password" maxLength={LIMITES.contrasenaMax} autoComplete="new-password" value={datos.contrasena} {...atributos('contrasena')} />,
          editar ? 'Déjala vacía para no cambiarla.' : `Entre ${LIMITES.contrasenaMin} y ${LIMITES.contrasenaMax} caracteres.`)}

        {campo('tipo', 'Tipo de usuario',
          <select className="form-select" value={datos.tipo} {...atributos('tipo')}>
            {ROLES.map(r => <option key={r.valor} value={r.valor}>{r.etiqueta}</option>)}
          </select>)}

        {campo('region', 'Región',
          <select className={`form-select ${errores.region ? 'campo-error' : ''}`} value={datos.region} {...atributos('region')}>
            <option value="">Selecciona una región</option>
            {opcionesRegion.map(r => <option key={r} value={r}>{r}</option>)}
          </select>)}

        {campo('comuna', 'Comuna',
          <select className={`form-select ${errores.comuna ? 'campo-error' : ''}`} value={datos.comuna} disabled={!datos.region} {...atributos('comuna')}>
            <option value="">{datos.region ? 'Selecciona una comuna' : 'Primero elige la región'}</option>
            {opcionesComuna.map(c => <option key={c} value={c}>{c}</option>)}
          </select>)}

        <div className="admin-campo admin-campo-completo">
          <label className="form-label" htmlFor="direccion">Dirección</label>
          <input className={`form-control ${errores.direccion ? 'campo-error' : ''}`} type="text" maxLength={LIMITES.direccion} autoComplete="off" value={datos.direccion} {...atributos('direccion')} />
          <p className="admin-error" id="error-direccion">{errores.direccion}</p>
        </div>
      </div>
      <div className="admin-form-acciones">
        <button className="btn btn-levelup admin-boton" type="submit" disabled={guardando}>{guardando ? 'Guardando...' : 'Guardar usuario'}</button>
        <Link to="/admin/usuarios" className="btn admin-cancelar">Cancelar</Link>
      </div>
    </form>
  </>
}
