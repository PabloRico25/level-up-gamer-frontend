// Reglas de los formularios (Anexo de la rúbrica), alineadas con el backend Spring Boot.
import { validarCorreo, validarRun } from './tienda.js'
import { regiones } from './regiones.js'

export const LIMITES = {
  correo: 100,
  nombre: 50,
  apellidos: 100,
  direccion: 300,
  // Contraseña al crear cuentas (Registro y admin): 8 a 10.
  // El mínimo 8 lo exige el backend; el máximo 10 asegura que toda cuenta nueva
  // pueda iniciar sesión, porque el Login del Anexo acepta de 4 a 10.
  contrasenaMin: 8,
  contrasenaMax: 10,
  // Contraseña en el inicio de sesión (Anexo 1): 4 a 10
  loginMin: 4,
  loginMax: 10,
  // Nombre de categoría (máximo del backend)
  categoria: 60
}

// Nombre de categoría: obligatorio, máximo 60 y sin repetir otra (sin importar mayúsculas)
export function validarNombreCategoria(nombre, categorias, idActual = null) {
  const limpio = String(nombre || '').trim()
  if (!limpio) return 'Ingresa el nombre de la categoría.'
  if (limpio.length > LIMITES.categoria) return `Máximo ${LIMITES.categoria} caracteres.`
  const repetida = categorias.some(c => c.id !== idActual && c.nombre.trim().toLowerCase() === limpio.toLowerCase())
  if (repetida) return 'Ya existe una categoría con ese nombre.'
  return ''
}

// Error de la contraseña del Login (o '' si es válida)
export function errorContrasenaLogin(contrasena) {
  if (!contrasena) return 'Ingresa tu contraseña.'
  if (contrasena.length < LIMITES.loginMin || contrasena.length > LIMITES.loginMax) {
    return `La contraseña debe tener entre ${LIMITES.loginMin} y ${LIMITES.loginMax} caracteres.`
  }
  return ''
}

export const ROLES = [
  { valor: 'CLIENTE', etiqueta: 'Cliente' },
  { valor: 'VENDEDOR', etiqueta: 'Vendedor' },
  { valor: 'ADMINISTRADOR', etiqueta: 'Administrador' }
]

export const MENSAJE_DOMINIO = 'Usa un correo @duoc.cl, @profesor.duoc.cl o @gmail.com.'

// RUN de 7 a 9 caracteres, sin puntos ni guion, con dígito verificador válido
export function validarRunSinFormato(run) {
  return /^[0-9]{6,8}[0-9K]$/i.test(String(run).trim()) && validarRun(run)
}

// Errores del correo (o '' si es válido)
export function errorCorreo(correo) {
  const limpio = String(correo).trim()
  if (!limpio) return 'Ingresa el correo electrónico.'
  if (limpio.length > LIMITES.correo) return `Máximo ${LIMITES.correo} caracteres.`
  if (!validarCorreo(limpio)) return MENSAJE_DOMINIO
  return ''
}

// Quita puntos, guion y espacios del RUN y lo deja en mayúsculas
export function limpiarRun(run) {
  return String(run || '').replace(/[.\-\s]/g, '').toUpperCase()
}

// Fecha AAAA-MM-DD de alguien con 18 años cumplidos (misma regla del backend)
export function esMayorDeEdad(fecha, hoy = new Date()) {
  const nacimiento = new Date(`${fecha}T00:00:00`)
  if (Number.isNaN(nacimiento.getTime()) || nacimiento > hoy) return false
  const cumple18 = new Date(nacimiento)
  cumple18.setFullYear(nacimiento.getFullYear() + 18)
  return cumple18 <= hoy
}

// Validación del formulario de usuarios del administrador.
// Al editar, la contraseña es opcional (vacía = no se cambia).
export function validarUsuarioAdmin(datos, { editar = false } = {}) {
  const errores = {}
  const run = limpiarRun(datos.run)
  const nombre = String(datos.nombre || '').trim()
  const apellidos = String(datos.apellidos || '').trim()
  const direccion = String(datos.direccion || '').trim()
  const contrasena = datos.contrasena || ''

  if (!run) errores.run = 'Ingresa el RUN.'
  else if (!validarRunSinFormato(run)) errores.run = 'RUN no válido: 7 a 9 caracteres, sin puntos ni guion (ej. 19011022K).'

  if (!nombre) errores.nombre = 'Ingresa el nombre.'
  else if (nombre.length > LIMITES.nombre) errores.nombre = `Máximo ${LIMITES.nombre} caracteres.`

  if (!apellidos) errores.apellidos = 'Ingresa los apellidos.'
  else if (apellidos.length > LIMITES.apellidos) errores.apellidos = `Máximo ${LIMITES.apellidos} caracteres.`

  const correo = errorCorreo(datos.correo || '')
  if (correo) errores.correo = correo

  if (!contrasena && !editar) errores.contrasena = 'Ingresa una contraseña.'
  else if (contrasena && (contrasena.length < LIMITES.contrasenaMin || contrasena.length > LIMITES.contrasenaMax)) {
    errores.contrasena = `Entre ${LIMITES.contrasenaMin} y ${LIMITES.contrasenaMax} caracteres.`
  }

  if (datos.fechaNacimiento && !esMayorDeEdad(datos.fechaNacimiento)) errores.fechaNacimiento = 'El usuario debe tener al menos 18 años.'

  const region = regiones.find(r => r.nombre === datos.region)
  if (!datos.region) errores.region = 'Selecciona una región.'
  if (!datos.comuna) errores.comuna = 'Selecciona una comuna.'
  else if (region && !region.comunas.includes(datos.comuna)) errores.comuna = 'La comuna no pertenece a la región.'

  if (!direccion) errores.direccion = 'Ingresa la dirección.'
  else if (direccion.length > LIMITES.direccion) errores.direccion = `Máximo ${LIMITES.direccion} caracteres.`

  if (!ROLES.some(r => r.valor === datos.tipo)) errores.tipo = 'Selecciona un tipo de usuario.'

  return errores
}
