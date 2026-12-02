// Datos de envío recordados en el navegador, por correo de usuario.
// El backend (/auth/me) entrega solo id, nombre, correo y tipo; para que el checkout
// se complete solo, se guardan aquí la región, comuna y dirección del registro y
// los datos usados en la última compra.
const clave = correo => `datos-envio:${String(correo).toLowerCase()}`
const CAMPOS = ['nombre', 'telefono', 'region', 'comuna', 'direccion']

export function obtenerDatosEnvio(correo) {
  if (!correo) return {}
  try {
    const guardado = JSON.parse(localStorage.getItem(clave(correo)))
    return guardado && typeof guardado === 'object' ? guardado : {}
  } catch {
    return {}
  }
}

export function guardarDatosEnvio(correo, datos) {
  if (!correo) return
  const actual = obtenerDatosEnvio(correo)
  const nuevos = { ...actual }
  for (const campo of CAMPOS) {
    const valor = typeof datos[campo] === 'string' ? datos[campo].trim() : ''
    if (valor) nuevos[campo] = valor
  }
  localStorage.setItem(clave(correo), JSON.stringify(nuevos))
}
