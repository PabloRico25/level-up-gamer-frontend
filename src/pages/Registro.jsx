
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { registrarUsuario as registrarUsuarioApi } from '../services/authApi.js'
import { regiones } from '../utils/regiones.js'
import { LIMITES } from '../utils/validaciones.js'
import { guardarDatosEnvio } from '../utils/envio.js'

const datosIniciales = {
  run: '',
  nombre: '',
  apellidos: '',
  correo: '',
  contrasena: '',
  repetirContrasena: '',
  fechaNacimiento: '',
  region: '',
  comuna: '',
  direccion: ''
}

// Validar RUN chileno
function validarRun(run) {

  if (!/^[0-9]{6,8}[0-9Kk]$/.test(run)) {
    return false
  }

  const cuerpo = run.slice(0, -1)
  const digitoIngresado = run.slice(-1).toUpperCase()

  let suma = 0
  let multiplicador = 2

  for (let i = cuerpo.length - 1; i >= 0; i--) {
    suma += Number(cuerpo[i]) * multiplicador
    multiplicador++

    if (multiplicador === 8) {
      multiplicador = 2
    }
  }

  const resultado = 11 - (suma % 11)

  let digitoCorrecto

  if (resultado === 11) {
    digitoCorrecto = '0'
  } else if (resultado === 10) {
    digitoCorrecto = 'K'
  } else {
    digitoCorrecto = resultado.toString()
  }

  return digitoIngresado === digitoCorrecto
}

// Validar mayoría de edad
function esMayorDeEdad(fecha) {

  const nacimiento = new Date(fecha + 'T00:00:00')
  const hoy = new Date()

  if (Number.isNaN(nacimiento.getTime()) || nacimiento > hoy) {
    return false
  }

  let edad = hoy.getFullYear() - nacimiento.getFullYear()

  const diferenciaMes = hoy.getMonth() - nacimiento.getMonth()

  if (
    diferenciaMes < 0 ||
    (diferenciaMes === 0 && hoy.getDate() < nacimiento.getDate())
  ) {
    edad--
  }

  return edad >= 18
}

function Registro() {

  const navigate = useNavigate()

  const [datos, setDatos] = useState(datosIniciales)
  const [errores, setErrores] = useState({})
  const [mensaje, setMensaje] = useState('')
  const [cargando, setCargando] = useState(false)

  // Fecha máxima permitida
  const fechaMaxima = new Date()
  fechaMaxima.setFullYear(fechaMaxima.getFullYear() - 18)

  const maxFecha = [
    fechaMaxima.getFullYear(),
    String(fechaMaxima.getMonth() + 1).padStart(2, '0'),
    String(fechaMaxima.getDate()).padStart(2, '0')
  ].join('-')

  const regionSeleccionada = regiones.find(
    item => item.nombre === datos.region
  )

  // Actualizar campos del formulario
  function cambiarCampo(e) {

    const { name, value } = e.target

    setDatos(actual => ({
      ...actual,
      [name]: value,
      ...(name === 'region' ? { comuna: '' } : {})
    }))

    setErrores(actual => ({
      ...actual,
      [name]: ''
    }))

    setMensaje('')
  }

  // Registrar usuario mediante Spring Boot
  async function manejarRegistro(e) {

    e.preventDefault()

    const nuevosErrores = {}

    const usuario = {
      run: datos.run.trim().toUpperCase(),
      nombre: datos.nombre.trim(),
      apellidos: datos.apellidos.trim(),
      correo: datos.correo.trim().toLowerCase(),
      contrasena: datos.contrasena,
      fechaNacimiento: datos.fechaNacimiento || undefined,
      region: datos.region,
      comuna: datos.comuna,
      direccion: datos.direccion.trim()
    }

    // Validar RUN
    if (!usuario.run) {
      nuevosErrores.run = 'Ingresa tu RUN.'
    } else if (!validarRun(usuario.run)) {
      nuevosErrores.run = 'El RUN ingresado no es válido.'
    }

    // Validar nombre
    if (!usuario.nombre) {
      nuevosErrores.nombre = 'Ingresa tu nombre.'
    } else if (usuario.nombre.length > 50) {
      nuevosErrores.nombre =
        'El nombre no puede superar los 50 caracteres.'
    }

    // Validar apellidos
    if (!usuario.apellidos) {
      nuevosErrores.apellidos = 'Ingresa tus apellidos.'
    } else if (usuario.apellidos.length > 100) {
      nuevosErrores.apellidos =
        'Los apellidos no pueden superar los 100 caracteres.'
    }

    // Validar correo
    const correoPermitido =
      /^[^\s@]+@(duoc\.cl|profesor\.duoc\.cl|gmail\.com)$/i

    if (!usuario.correo) {
      nuevosErrores.correo = 'Ingresa tu correo electrónico.'
    } else if (usuario.correo.length > 100) {
      nuevosErrores.correo =
        'El correo no puede superar los 100 caracteres.'
    } else if (!correoPermitido.test(usuario.correo)) {
      nuevosErrores.correo =
        'Usa un correo @duoc.cl, @profesor.duoc.cl o @gmail.com.'
    }

    // Validar contraseña
    if (!usuario.contrasena) {
      nuevosErrores.contrasena = 'Ingresa una contraseña.'
    } else if (usuario.contrasena.length < LIMITES.contrasenaMin || usuario.contrasena.length > LIMITES.contrasenaMax) {
      nuevosErrores.contrasena =
        `La contraseña debe tener entre ${LIMITES.contrasenaMin} y ${LIMITES.contrasenaMax} caracteres.`
    }

    // Repetir contraseña
    if (!datos.repetirContrasena) {
      nuevosErrores.repetirContrasena =
        'Repite tu contraseña.'
    } else if (datos.repetirContrasena !== usuario.contrasena) {
      nuevosErrores.repetirContrasena =
        'Las contraseñas no coinciden.'
    }

    // Fecha de nacimiento
    if (datos.fechaNacimiento && !esMayorDeEdad(datos.fechaNacimiento)) {
      nuevosErrores.fechaNacimiento =
        'Debes tener al menos 18 años para registrarte.'
    }

    // Región
    if (!datos.region) {
      nuevosErrores.region = 'Selecciona una región.'
    }

    // Comuna
    if (!datos.comuna) {
      nuevosErrores.comuna = 'Selecciona una comuna.'
    }

    // Dirección
    if (!usuario.direccion) {
      nuevosErrores.direccion = 'Ingresa tu dirección.'
    } else if (usuario.direccion.length > 300) {
      nuevosErrores.direccion =
        'La dirección no puede superar los 300 caracteres.'
    }

    setErrores(nuevosErrores)

    if (Object.keys(nuevosErrores).length > 0) {
      return
    }

    setCargando(true)
    setMensaje('')

    try {

      // Enviar los datos a Spring Boot
      await registrarUsuarioApi(usuario)

      // Recordar la dirección para precargar el checkout
      guardarDatosEnvio(usuario.correo, { nombre: `${usuario.nombre} ${usuario.apellidos}`, region: usuario.region, comuna: usuario.comuna, direccion: usuario.direccion })

      // Mostrar mensaje de éxito
      setMensaje('Cuenta creada correctamente.')

      // Limpiar formulario
      setDatos(datosIniciales)
      setErrores({})

      // Ir al login
      setTimeout(() => {
        navigate('/login')
      }, 1500)

    } catch (error) {

      console.error('Error al registrar usuario:', error.message)

      if (error instanceof TypeError) {
        setErrores({
          general: 'No se pudo conectar con el servidor.'
        })
      } else {
        setErrores({
          general:
            'No se pudo crear la cuenta. Revisa tus datos o verifica si el RUN o correo ya están registrados.'
        })
      }

    } finally {
      setCargando(false)
    }
  }

  // Campos del formulario
  const campos = [
    {
      id: 'run',
      label: 'RUN',
      max: 9,
      autoComplete: 'off',
      placeholder: '19011022K',
      ayuda: 'Sin puntos ni guion. Ejemplo: 19011022K.'
    },
    { id: 'nombre', label: 'Nombre', max: 50, autoComplete: 'given-name' },
    { id: 'apellidos', label: 'Apellidos', max: 100, autoComplete: 'family-name' },
    {
      id: 'correo',
      label: 'Correo electrónico',
      tipo: 'email',
      max: 100,
      autoComplete: 'email',
      ayuda: '@duoc.cl, @profesor.duoc.cl o @gmail.com'
    },
    {
      id: 'contrasena',
      label: 'Contraseña',
      tipo: 'password',
      max: LIMITES.contrasenaMax,
      autoComplete: 'new-password',
      ayuda: `Entre ${LIMITES.contrasenaMin} y ${LIMITES.contrasenaMax} caracteres.`
    },
    {
      id: 'repetirContrasena',
      label: 'Repetir contraseña',
      tipo: 'password',
      max: LIMITES.contrasenaMax,
      autoComplete: 'new-password'
    },
    {
      id: 'fechaNacimiento',
      label: 'Fecha de nacimiento (opcional)',
      tipo: 'date',
      autoComplete: 'bday',
      ayuda: 'Si la indicas, debes tener al menos 18 años.'
    }
  ]

  return (
    <main className="registro-main">

      <section className="registro-contenedor">

        <div className="ruta-productos">
          <Link to="/">Inicio</Link>
          <span>/</span>
          <span>Únete a LEVEL-UP</span>
        </div>

        <div className="encabezado-registro">
          <p className="hero-etiqueta">CREA TU CUENTA</p>
          <h1>Únete a LEVEL-UP</h1>
          <p>Crea tu cuenta y empieza a armar tu próximo setup.</p>
        </div>

        <form
          className="form-registro"
          onSubmit={manejarRegistro}
          noValidate
        >

          <p className="mensaje-formulario">
            Todos los campos son obligatorios, salvo la fecha de nacimiento.
          </p>

          <div className="registro-grid">

            {/* Campos principales */}
            {campos.map(campo => (

              <div className="campo-registro" key={campo.id}>

                <label className="form-label" htmlFor={campo.id}>
                  {campo.label}
                </label>

                <input
                  id={campo.id}
                  name={campo.id}
                  type={campo.tipo || 'text'}
                  maxLength={campo.max}
                  autoComplete={campo.autoComplete}
                  max={campo.tipo === 'date' ? maxFecha : undefined}
                  placeholder={campo.placeholder || ''}
                  value={datos[campo.id]}
                  onChange={cambiarCampo}
                  disabled={cargando}
                  className={`form-control ${errores[campo.id] ? 'campo-error' : ''}`}
                />

                {campo.ayuda && <small>{campo.ayuda}</small>}

                <p className="error">
                  {errores[campo.id]}
                </p>

              </div>
            ))}

            {/* Región */}
            <div className="campo-registro">

              <label className="form-label" htmlFor="region">Región</label>

              <select
                id="region"
                autoComplete="address-level1"
                name="region"
                value={datos.region}
                onChange={cambiarCampo}
                disabled={cargando}
                className={`form-select ${errores.region ? 'campo-error' : ''}`}
              >

                <option value="">Selecciona una región</option>

                {regiones.map(item => (
                  <option key={item.nombre} value={item.nombre}>
                    {item.nombre}
                  </option>
                ))}

              </select>

              <p className="error">{errores.region}</p>
            </div>

            {/* Comuna */}
            <div className="campo-registro">

              <label className="form-label" htmlFor="comuna">Comuna</label>

              <select
                id="comuna"
                autoComplete="address-level2"
                name="comuna"
                value={datos.comuna}
                onChange={cambiarCampo}
                disabled={cargando || !datos.region}
                className={`form-select ${errores.comuna ? 'campo-error' : ''}`}
              >

                <option value="">Selecciona una comuna</option>

                {regionSeleccionada?.comunas.map(comuna => (
                  <option key={comuna} value={comuna}>
                    {comuna}
                  </option>
                ))}

              </select>

              <p className="error">{errores.comuna}</p>
            </div>

            {/* Dirección */}
            <div className="campo-registro campo-completo">

              <label className="form-label" htmlFor="direccion">Dirección</label>

              <input
                id="direccion"
                name="direccion"
                type="text"
                autoComplete="street-address"
                maxLength={300}
                value={datos.direccion}
                onChange={cambiarCampo}
                disabled={cargando}
                className={`form-control ${errores.direccion ? 'campo-error' : ''}`}
              />

              <p className="error">{errores.direccion}</p>
            </div>

          </div>

          <button
            type="submit"
            className="btn btn-levelup boton-registro"
            disabled={cargando}
          >
            {cargando ? 'Creando cuenta...' : 'Crear cuenta'}
          </button>

          <p className="error" role="alert">
            {errores.general}
          </p>

          <p className="registro-exitoso">
            {mensaje}
          </p>

          <p className="texto-login">
            ¿Ya tienes cuenta?{' '}
            <Link to="/login">Iniciar sesión</Link>
          </p>

        </form>
      </section>
    </main>
  )
}

export default Registro
