/* global describe, it, expect, jasmine, spyOn, afterEach */
// Pruebas de componentes React con Jasmine + Karma.
// Cubren: renderizado (listas y mensajes condicionales), props, estado de formularios,
// eventos (clic, escritura, envío) y redirecciones según el rol de la sesión.

const esperar = (ms = 40) => new Promise(r => setTimeout(r, ms))

let montados = []
function montarPagina(nombre, opciones) {
  const nodo = document.createElement('div')
  document.body.appendChild(nodo)
  const quitar = window.LevelUpTest.renderPagina(nodo, nombre, opciones)
  montados.push(() => { quitar(); nodo.remove() })
  return nodo
}
function montarProtegida(url, sesion, cargando, cerrarSesion) {
  const nodo = document.createElement('div')
  document.body.appendChild(nodo)
  const quitar = window.LevelUpTest.renderProtegida(nodo, url, sesion, cargando, cerrarSesion)
  montados.push(() => { quitar(); nodo.remove() })
  return nodo
}
function montarTarjeta(producto, agregar) {
  const nodo = document.createElement('div')
  document.body.appendChild(nodo)
  const quitar = window.LevelUpTest.renderCard(nodo, producto, agregar)
  montados.push(() => { quitar(); nodo.remove() })
  return nodo
}

// Cambia el valor de un input/textarea/select controlado por React y dispara su evento
async function escribir(campo, valor) {
  const prototipo = Object.getPrototypeOf(campo)
  Object.getOwnPropertyDescriptor(prototipo, 'value').set.call(campo, valor)
  campo.dispatchEvent(new Event(campo.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }))
  await esperar(10)
}
async function clic(elemento) { elemento.click(); await esperar() }
const ruta = nodo => nodo.querySelector('#ruta-actual').textContent
const texto = nodo => nodo.textContent

// Simula el backend: saldo por GET /api/v1/saldo, recarga por POST /api/v1/saldo/recarga y compra por POST /api/v1/boletas
function simularApi({ saldo = 50000, boleta = { id: 21, total: 80 }, estadoCompra = 201 } = {}) {
  let actual = saldo
  return spyOn(window, 'fetch').and.callFake(async (url, opciones = {}) => {
    const ruta = String(url)
    if (ruta.endsWith('/api/v1/saldo')) return new Response(JSON.stringify({ saldo: actual }), { status: 200 })
    if (ruta.endsWith('/api/v1/saldo/recarga')) {
      actual += JSON.parse(opciones.body).monto
      return new Response(JSON.stringify({ saldo: actual }), { status: 200 })
    }
    if (ruta.endsWith('/api/v1/boletas') && opciones.method === 'POST') {
      return new Response(JSON.stringify(estadoCompra === 201 ? boleta : { message: 'Saldo insuficiente' }), { status: estadoCompra })
    }
    return new Response('{}', { status: 404 })
  })
}
const comprasEnviadas = enviar => enviar.calls.allArgs().filter(([u, o]) => String(u).endsWith('/api/v1/boletas') && o && o.method === 'POST')
const cliente = { tipo: 'Cliente', nombre: 'Ana', correo: 'ana@duoc.cl' }

afterEach(() => {
  montados.forEach(quitar => quitar())
  montados = []
})

describe('LEVEL-UP GAMER - Login', () => {
  it('23. Muestra los errores de correo y contraseña si se envía vacío', async () => {
    const iniciarSesion = jasmine.createSpy('iniciarSesion')
    const nodo = montarPagina('Login', { sesion: { iniciarSesion } })
    await clic(nodo.querySelector('.boton-login'))
    expect(texto(nodo)).toContain('Ingresa tu correo electrónico.')
    expect(texto(nodo)).toContain('Ingresa tu contraseña.')
    expect(iniciarSesion).not.toHaveBeenCalled()
  })

  it('24. Rechaza un correo con formato inválido', async () => {
    const iniciarSesion = jasmine.createSpy('iniciarSesion')
    const nodo = montarPagina('Login', { sesion: { iniciarSesion } })
    await escribir(nodo.querySelector('#correo'), 'correo-malo')
    await escribir(nodo.querySelector('#contrasena'), '1234')
    await clic(nodo.querySelector('.boton-login'))
    expect(texto(nodo)).toContain('Ingresa un correo electrónico válido.')
    expect(nodo.querySelector('#correo').classList).toContain('campo-error')
    expect(iniciarSesion).not.toHaveBeenCalled()
  })

  it('25. Con datos válidos inicia sesión con el correo normalizado y vuelve al inicio', async () => {
    const iniciarSesion = jasmine.createSpy('iniciarSesion').and.resolveTo()
    const nodo = montarPagina('Login', { sesion: { iniciarSesion } })
    await escribir(nodo.querySelector('#correo'), '  Ana@DUOC.cl ')
    await escribir(nodo.querySelector('#contrasena'), '1234')
    await clic(nodo.querySelector('.boton-login'))
    expect(iniciarSesion).toHaveBeenCalledOnceWith('ana@duoc.cl', '1234')
    expect(ruta(nodo)).toBe('/')
  })

  it('94. Un vendedor que inicia sesión va directo a su panel, sin pasar por el inicio', async () => {
    const iniciarSesion = jasmine.createSpy('iniciarSesion').and.resolveTo({ usuario: { tipo: 'VENDEDOR' } })
    const nodo = montarPagina('Login', { sesion: { iniciarSesion } })
    await escribir(nodo.querySelector('#correo'), 'vendedor@duoc.cl')
    await escribir(nodo.querySelector('#contrasena'), '1234')
    await clic(nodo.querySelector('.boton-login'))
    expect(ruta(nodo)).toBe('/admin/productos')
  })

  it('66. Solo acepta correos @duoc.cl, @profesor.duoc.cl o @gmail.com', async () => {
    const iniciarSesion = jasmine.createSpy('iniciarSesion')
    const nodo = montarPagina('Login', { sesion: { iniciarSesion } })
    await escribir(nodo.querySelector('#correo'), 'ana@hotmail.com')
    await escribir(nodo.querySelector('#contrasena'), '1234')
    await clic(nodo.querySelector('.boton-login'))
    expect(texto(nodo)).toContain('Usa un correo @duoc.cl, @profesor.duoc.cl o @gmail.com.')
    expect(iniciarSesion).not.toHaveBeenCalled()
  })

  it('71. Rechaza contraseñas de menos de 4 o más de 10 caracteres', async () => {
    const iniciarSesion = jasmine.createSpy('iniciarSesion')
    const nodo = montarPagina('Login', { sesion: { iniciarSesion } })
    expect(nodo.querySelector('#contrasena').maxLength).toBe(10)
    await escribir(nodo.querySelector('#correo'), 'ana@duoc.cl')
    for (const clave of ['abc', '12345678901']) {
      await escribir(nodo.querySelector('#contrasena'), clave)
      await clic(nodo.querySelector('.boton-login'))
      expect(texto(nodo)).withContext(clave).toContain('La contraseña debe tener entre 4 y 10 caracteres.')
    }
    expect(iniciarSesion).not.toHaveBeenCalled()
  })

  it('26. Si el servidor rechaza las credenciales muestra el error y no navega', async () => {
    spyOn(console, 'error')
    const iniciarSesion = jasmine.createSpy('iniciarSesion').and.rejectWith(new Error('401'))
    const nodo = montarPagina('Login', { sesion: { iniciarSesion } })
    await escribir(nodo.querySelector('#correo'), 'ana@duoc.cl')
    await escribir(nodo.querySelector('#contrasena'), 'mala')
    await clic(nodo.querySelector('.boton-login'))
    expect(texto(nodo)).toContain('Correo o contraseña incorrectos')
    expect(ruta(nodo)).toBe('/login')
  })
})

describe('LEVEL-UP GAMER - Registro', () => {
  async function completar(nodo, cambios = {}) {
    const datos = {
      run: '111111111', nombre: 'Ana', apellidos: 'Pérez Soto', correo: 'ana@duoc.cl',
      contrasena: 'clave1234', repetirContrasena: 'clave1234', fechaNacimiento: '2000-01-15',
      direccion: 'Av. Siempre Viva 742', ...cambios
    }
    for (const [id, valor] of Object.entries(datos)) await escribir(nodo.querySelector(`#${id}`), valor)
    await escribir(nodo.querySelector('#region'), 'Arica y Parinacota')
    await escribir(nodo.querySelector('#comuna'), 'Arica')
  }

  it('27. La comuna depende de la región elegida', async () => {
    const nodo = montarPagina('Registro')
    const comuna = nodo.querySelector('#comuna')
    expect(comuna.disabled).toBeTrue()
    await escribir(nodo.querySelector('#region'), 'Arica y Parinacota')
    const opciones = [...comuna.options].map(o => o.value)
    expect(comuna.disabled).toBeFalse()
    expect(opciones).toContain('Arica')
    expect(opciones).not.toContain('Iquique')
  })

  it('28. Rechaza un RUN con dígito verificador incorrecto y un correo de otro dominio', async () => {
    const enviar = spyOn(window, 'fetch')
    const nodo = montarPagina('Registro')
    await completar(nodo, { run: '111111112', correo: 'ana@hotmail.com' })
    await clic(nodo.querySelector('.boton-registro'))
    expect(texto(nodo)).toContain('El RUN ingresado no es válido.')
    expect(texto(nodo)).toContain('Usa un correo @duoc.cl, @profesor.duoc.cl o @gmail.com.')
    expect(enviar).not.toHaveBeenCalled()
  })

  it('29. Avisa cuando las contraseñas no coinciden', async () => {
    const nodo = montarPagina('Registro')
    await completar(nodo, { repetirContrasena: 'otra1234' })
    await clic(nodo.querySelector('.boton-registro'))
    expect(texto(nodo)).toContain('Las contraseñas no coinciden.')
  })

  it('72. La contraseña del registro debe tener entre 8 y 10 caracteres', async () => {
    const enviar = spyOn(window, 'fetch')
    const nodo = montarPagina('Registro')
    await completar(nodo, { contrasena: 'clave123456', repetirContrasena: 'clave123456' })
    await clic(nodo.querySelector('.boton-registro'))
    expect(texto(nodo)).toContain('La contraseña debe tener entre 8 y 10 caracteres.')
    expect(enviar).not.toHaveBeenCalled()
  })

  it('30. Impide el registro de menores de 18 años', async () => {
    const nodo = montarPagina('Registro')
    const hace10 = new Date().getFullYear() - 10
    await completar(nodo, { fechaNacimiento: `${hace10}-06-01` })
    await clic(nodo.querySelector('.boton-registro'))
    expect(texto(nodo)).toContain('Debes tener al menos 18 años para registrarte.')
  })

  it('31. Con datos válidos envía el usuario al backend y muestra el éxito', async () => {
    const enviar = spyOn(window, 'fetch').and.resolveTo(new Response(JSON.stringify({ id: 1 }), { status: 201 }))
    const nodo = montarPagina('Registro')
    await completar(nodo)
    await clic(nodo.querySelector('.boton-registro'))
    expect(enviar).toHaveBeenCalledTimes(1)
    const [url, opciones] = enviar.calls.mostRecent().args
    expect(url).toContain('/api/v1/auth/registro')
    expect(JSON.parse(opciones.body)).toEqual(jasmine.objectContaining({ run: '111111111', correo: 'ana@duoc.cl', region: 'Arica y Parinacota', comuna: 'Arica' }))
    expect(texto(nodo)).toContain('Cuenta creada correctamente.')
    // Recuerda la dirección para precargar el checkout
    expect(JSON.parse(localStorage.getItem('datos-envio:ana@duoc.cl'))).toEqual(jasmine.objectContaining({ region: 'Arica y Parinacota', comuna: 'Arica', direccion: 'Av. Siempre Viva 742' }))
    localStorage.removeItem('datos-envio:ana@duoc.cl')
  })
})

describe('LEVEL-UP GAMER - Contacto', () => {
  it('32. Muestra un error por cada campo vacío', async () => {
    const nodo = montarPagina('Contacto')
    await clic(nodo.querySelector('.boton-contacto'))
    expect(nodo.querySelectorAll('.error:not(:empty)').length).toBe(3)
  })

  it('33. Con datos válidos confirma el envío y limpia el formulario', async () => {
    const nodo = montarPagina('Contacto')
    await escribir(nodo.querySelector('#nombre'), 'Ana')
    await escribir(nodo.querySelector('#correo'), 'ana@gmail.com')
    await escribir(nodo.querySelector('#comentario'), '¿Tienen stock de PS5?')
    await clic(nodo.querySelector('.boton-contacto'))
    expect(nodo.querySelector('[role="status"]').textContent).toContain('Mensaje validado correctamente.')
    expect(nodo.querySelector('#comentario').value).toBe('')
  })
})

describe('LEVEL-UP GAMER - Navbar por rol', () => {
  it('34. Sin sesión muestra Ingresar, Registrarse y la cantidad del carrito', () => {
    const nodo = montarPagina('Navbar', { carrito: { cantidadTotal: 3 } })
    expect(nodo.querySelector('#link-ingresar')).not.toBeNull()
    expect(nodo.querySelector('#link-registro')).not.toBeNull()
    expect(nodo.querySelector('#contador-carrito').textContent.trim()).toBe('3')
  })

  it('35. Un cliente ve su saludo y Mis compras, pero no el Panel', () => {
    const nodo = montarPagina('Navbar', { sesion: { sesion: cliente } })
    expect(texto(nodo)).toContain('Hola, Ana')
    expect(texto(nodo)).toContain('Mis compras')
    expect(texto(nodo)).not.toContain('Panel')
  })

  it('36. Un vendedor ve el Panel y no ve la tienda ni el carrito', () => {
    const nodo = montarPagina('Navbar', { sesion: { sesion: { tipo: 'Vendedor', nombre: 'Vale' } } })
    expect(texto(nodo)).toContain('Panel')
    expect(nodo.querySelector('.carrito')).toBeNull()
    expect([...nodo.querySelectorAll('.nav-link')].map(a => a.textContent)).toEqual(['Productos'])
  })

  it('37. El botón hamburguesa abre el menú y se cierra al elegir un enlace', async () => {
    const nodo = montarPagina('Navbar', { url: '/' })
    const boton = nodo.querySelector('.navbar-toggler')
    const menu = nodo.querySelector('#menu-navegacion')
    expect(boton.getAttribute('aria-expanded')).toBe('false')
    await clic(boton)
    expect(boton.getAttribute('aria-expanded')).toBe('true')
    expect(menu.classList).toContain('show')
    await clic([...nodo.querySelectorAll('.nav-link')].find(a => a.textContent === 'Productos'))
    expect(menu.classList).not.toContain('show')
    expect(ruta(nodo)).toBe('/productos')
  })

  it('38. Salir cierra la sesión y vuelve al inicio', async () => {
    const cerrarSesion = jasmine.createSpy('cerrarSesion').and.resolveTo()
    const nodo = montarPagina('Navbar', { url: '/productos', sesion: { sesion: cliente, cerrarSesion } })
    await clic(nodo.querySelector('#cerrar-sesion'))
    expect(cerrarSesion).toHaveBeenCalledTimes(1)
    expect(ruta(nodo)).toBe('/')
  })
})

describe('LEVEL-UP GAMER - Rutas protegidas', () => {
  it('39. RutaSesion envía al login si no hay sesión', async () => {
    const nodo = montarProtegida('/privado', null)
    await esperar()
    expect(ruta(nodo)).toBe('/login')
    expect(nodo.querySelector('#contenido')).toBeNull()
  })

  it('40. RutaSesion muestra un aviso mientras recupera la sesión', () => {
    const nodo = montarProtegida('/privado', null, true)
    expect(texto(nodo)).toContain('Recuperando sesión...')
  })

  it('41. RutaSesion muestra el contenido a un cliente', () => {
    const nodo = montarProtegida('/privado', cliente)
    expect(nodo.querySelector('#contenido').textContent).toBe('Contenido privado')
  })

  it('42. RutaSesion envía al vendedor a las órdenes del panel', async () => {
    const nodo = montarProtegida('/privado', { tipo: 'Vendedor' })
    await esperar()
    expect(ruta(nodo)).toBe('/admin/boletas')
  })

  it('43. AdminLayout no deja entrar a un cliente', async () => {
    const nodo = montarProtegida('/admin/productos', cliente)
    await esperar()
    expect(ruta(nodo)).toBe('/')
  })

  it('44. AdminLayout limita al vendedor a sus rutas', async () => {
    const nodo = montarProtegida('/admin/usuarios', { tipo: 'Vendedor', nombre: 'Vale' })
    await esperar()
    expect(ruta(nodo)).toBe('/admin/productos')
    expect(nodo.querySelector('#contenido').textContent).toBe('Productos admin')
  })

  it('45. AdminLayout muestra el menú y la página al administrador', () => {
    const nodo = montarProtegida('/admin/usuarios', { tipo: 'Administrador', nombre: 'Root' })
    expect(nodo.querySelector('#contenido').textContent).toBe('Usuarios admin')
    expect(nodo.querySelector('.admin-menu').textContent).toContain('Usuarios')
  })

  it('95. El panel tiene botón para cerrar sesión y lleva al login', async () => {
    const cerrarSesion = jasmine.createSpy('cerrarSesion').and.resolveTo()
    const nodo = montarProtegida('/admin/usuarios', { tipo: 'Administrador', nombre: 'Root' }, false, cerrarSesion)
    await clic(nodo.querySelector('.admin-salir'))
    expect(cerrarSesion).toHaveBeenCalledTimes(1)
    expect(ruta(nodo)).toBe('/login')
  })

  it('96. El vendedor puede cerrar sesión y no ve el enlace a la tienda', () => {
    const nodo = montarProtegida('/admin/productos', { tipo: 'Vendedor', nombre: 'Vale' })
    expect(nodo.querySelector('.admin-salir')).not.toBeNull()
    expect(nodo.querySelector('.admin-volver')).toBeNull()
  })
})

describe('LEVEL-UP GAMER - Resultado de la compra', () => {
  it('46. Compra fallida muestra total, saldo y lo que falta', () => {
    const nodo = montarPagina('CompraFallida', { estado: { total: 80000, saldo: 50000 } })
    expect(nodo.querySelector('[role="alert"]').textContent).toContain('saldo es insuficiente')
    expect(texto(nodo)).toContain('Total de la compra: $80.000')
    expect(texto(nodo)).toContain('Te faltan: $30.000')
  })

  it('47. Compra fallida sin datos no muestra montos', () => {
    const nodo = montarPagina('CompraFallida')
    expect(texto(nodo)).not.toContain('Te faltan')
  })

  it('48. Compra exitosa muestra la boleta, el total y los datos de entrega', () => {
    localStorage.setItem('envio:15', JSON.stringify({ nombre: 'Ana', telefono: '912345678', direccion: 'Calle 1', comuna: 'Arica', region: 'Arica y Parinacota' }))
    const nodo = montarPagina('CompraExitosa', { url: '/compra-exitosa/15', estado: { total: 1000 } })
    expect(texto(nodo)).toContain('Boleta N° 15')
    expect(texto(nodo)).toContain('Total pagado: $1.000')
    expect(texto(nodo)).toContain('Calle 1, Arica, Arica y Parinacota')
    localStorage.removeItem('envio:15')
  })
})

describe('LEVEL-UP GAMER - Carrito y checkout', () => {
  const conProducto = { carrito: [{ id: 'A', cantidad: 1 }], cantidadTotal: 1 }

  it('49. Con el carrito vacío muestra el aviso y desactiva Finalizar compra', () => {
    const nodo = montarPagina('Carrito')
    expect(texto(nodo)).toContain('Tu carrito está vacío.')
    expect(nodo.querySelector('.boton-finalizar').disabled).toBeTrue()
  })

  it('50. Renderiza un ítem por producto con su subtotal', () => {
    const nodo = montarPagina('Carrito', { carrito: { carrito: [{ id: 'A', cantidad: 2 }] } })
    expect(nodo.querySelectorAll('.item-carrito').length).toBe(1)
    expect(nodo.querySelector('.item-carrito-precio').textContent).toContain('$200')
  })

  it('51. Sin sesión, Finalizar compra lleva al login', async () => {
    const nodo = montarPagina('Carrito', { carrito: conProducto })
    await clic(nodo.querySelector('.boton-finalizar'))
    expect(ruta(nodo)).toBe('/login')
  })

  it('52. Con saldo insuficiente lleva a compra fallida', async () => {
    simularApi({ saldo: 10 })
    const nodo = montarPagina('Carrito', { sesion: { sesion: cliente }, carrito: conProducto })
    await esperar()
    await clic(nodo.querySelector('.boton-finalizar'))
    expect(ruta(nodo)).toBe('/compra-fallida')
  })

  it('53. Agregar saldo suma el monto en el backend y lo muestra', async () => {
    const enviar = simularApi({ saldo: 1000 })
    const nodo = montarPagina('Carrito', { sesion: { sesion: cliente }, carrito: conProducto })
    await escribir(nodo.querySelector('#recarga-saldo'), '500')
    await esperar()
    await clic(nodo.querySelector('.boton-recarga'))
    await esperar()
    const recarga = enviar.calls.allArgs().find(([u]) => String(u).endsWith('/api/v1/saldo/recarga'))
    expect(JSON.parse(recarga[1].body)).toEqual({ monto: 500 })
    expect(texto(nodo)).toContain('$1.500')
  })

  it('54. El vendedor no puede usar el carrito', async () => {
    const nodo = montarPagina('Carrito', { sesion: { sesion: { tipo: 'Vendedor' } } })
    await esperar()
    expect(ruta(nodo)).toBe('/admin/productos')
  })

  it('55. Checkout no compra si el teléfono es inválido', async () => {
    const enviar = simularApi()
    const sesion = { ...cliente, region: 'Arica y Parinacota', comuna: 'Arica', direccion: 'Calle 1' }
    const nodo = montarPagina('Checkout', { sesion: { sesion }, carrito: conProducto })
    await escribir(nodo.querySelector('#telefono'), '123')
    await clic(nodo.querySelector('.boton-finalizar'))
    expect(texto(nodo)).toContain('Ingresa un celular válido')
    expect(comprasEnviadas(enviar).length).toBe(0)
  })

  it('56. Checkout precarga los datos del perfil', () => {
    const sesion = { ...cliente, region: 'Arica y Parinacota', comuna: 'Arica', direccion: 'Calle 1' }
    const nodo = montarPagina('Checkout', { sesion: { sesion }, carrito: conProducto })
    expect(nodo.querySelector('#nombre').value).toBe('Ana')
    expect(nodo.querySelector('#region').value).toBe('Arica y Parinacota')
    expect(nodo.querySelector('#comuna').value).toBe('Arica')
  })
})

describe('LEVEL-UP GAMER - Formulario de usuarios del administrador', () => {
  it('67. Enviado vacío muestra los errores y no llama al backend', async () => {
    const enviar = spyOn(window, 'fetch')
    const nodo = montarPagina('AdminUsuarioNuevo')
    await clic(nodo.querySelector('.admin-boton'))
    for (const campo of ['run', 'nombre', 'apellidos', 'correo', 'contrasena', 'region', 'comuna', 'direccion']) {
      expect(nodo.querySelector(`#error-${campo}`).textContent).withContext(campo).not.toBe('')
      expect(nodo.querySelector(`#${campo}`).getAttribute('aria-invalid')).withContext(campo).toBe('true')
    }
    // La fecha de nacimiento es opcional (Anexo 1): sin ella no hay error
    expect(nodo.querySelector('#error-fechaNacimiento').textContent).toBe('')
    expect(enviar).not.toHaveBeenCalled()
  })

  it('68. Región y comuna son selects dependientes', async () => {
    const nodo = montarPagina('AdminUsuarioNuevo')
    const comuna = nodo.querySelector('#comuna')
    expect(comuna.tagName).toBe('SELECT')
    expect(comuna.disabled).toBeTrue()
    await escribir(nodo.querySelector('#region'), 'Arica y Parinacota')
    await escribir(comuna, 'Arica')
    await escribir(nodo.querySelector('#region'), 'Tarapacá')
    expect(comuna.value).toBe('')
    expect([...comuna.options].map(o => o.value)).toContain('Iquique')
  })

  it('69. Con datos válidos crea el usuario con el RUN limpio y vuelve al listado', async () => {
    const enviar = spyOn(window, 'fetch').and.resolveTo(new Response(JSON.stringify({ id: 9 }), { status: 201 }))
    const nodo = montarPagina('AdminUsuarioNuevo')
    const valores = { run: '11.111.111-1', nombre: 'Vale', apellidos: 'Rojas', correo: 'Vale@Gmail.com', contrasena: 'clave1234', fechaNacimiento: '1990-03-03', direccion: 'Calle 2' }
    for (const [id, valor] of Object.entries(valores)) await escribir(nodo.querySelector(`#${id}`), valor)
    await escribir(nodo.querySelector('#tipo'), 'VENDEDOR')
    await escribir(nodo.querySelector('#region'), 'Arica y Parinacota')
    await escribir(nodo.querySelector('#comuna'), 'Arica')
    await clic(nodo.querySelector('.admin-boton'))
    expect(enviar).toHaveBeenCalledTimes(1)
    const [url, opciones] = enviar.calls.mostRecent().args
    expect(url).toContain('/api/v1/usuarios')
    expect(opciones.method).toBe('POST')
    expect(JSON.parse(opciones.body)).toEqual(jasmine.objectContaining({ run: '111111111', correo: 'vale@gmail.com', tipo: 'VENDEDOR', comuna: 'Arica' }))
    expect(ruta(nodo)).toBe('/admin/usuarios')
  })
})

describe('LEVEL-UP GAMER - Footer informativo', () => {
  const catalogo = [
    { id: 'A', nombre: 'Mouse', categoria: 'Mouse', precio: 1, stock: 1 },
    { id: 'B', nombre: 'PS5', categoria: 'Consolas', precio: 1, stock: 1 },
    { id: 'C', nombre: 'Xbox', categoria: 'Consolas', precio: 1, stock: 1 }
  ]

  it('73. Lista las categorías del catálogo sin repetir y enlaza al filtro', () => {
    const nodo = montarPagina('Footer', { productos: { productos: catalogo } })
    const enlaces = [...nodo.querySelectorAll('[aria-labelledby="footer-categorias"] a')]
    expect(enlaces.map(a => a.textContent)).toEqual(['Consolas', 'Mouse', 'Ver todas'])
    expect(enlaces[0].getAttribute('href')).toBe('/productos?categoria=Consolas')
  })

  it('74. Muestra los medios de pago', () => {
    const nodo = montarPagina('Footer')
    expect(nodo.querySelectorAll('.footer-pagos li').length).toBe(4)
    expect(texto(nodo)).toContain('Tarjeta de débito')
  })

  it('75. El newsletter valida el correo y confirma la suscripción', async () => {
    localStorage.removeItem('newsletter')
    const nodo = montarPagina('Footer')
    const campo = nodo.querySelector('#newsletter-correo')
    const boton = nodo.querySelector('.footer-form button')
    await clic(boton)
    expect(nodo.querySelector('#newsletter-error').textContent).toBe('Ingresa tu correo electrónico.')
    await escribir(campo, 'sin-arroba')
    await clic(boton)
    expect(nodo.querySelector('#newsletter-error').textContent).toBe('Ingresa un correo electrónico válido.')
    expect(campo.getAttribute('aria-invalid')).toBe('true')
    await escribir(campo, 'Ana@Gmail.com')
    await clic(boton)
    expect(nodo.querySelector('.footer-form [role="status"]').textContent).toContain('Te avisaremos')
    expect(JSON.parse(localStorage.getItem('newsletter'))).toEqual(['ana@gmail.com'])
    expect(campo.value).toBe('')
    localStorage.removeItem('newsletter')
  })
})

describe('LEVEL-UP GAMER - Admin: categorías y stock crítico', () => {
  const admin = { sesion: { tipo: 'Administrador', nombre: 'Root' } }
  const productos = [
    { id: 'P1', nombre: 'PS5', categoriaId: 1, categoria: 'Consolas', precio: 1, stock: 2, stockCritico: 5 },
    { id: 'P2', nombre: 'Xbox', categoriaId: 1, categoria: 'Consolas', precio: 1, stock: 9, stockCritico: 5 },
    { id: 'P3', nombre: 'Mouse', categoriaId: 2, categoria: 'Mouse', precio: 1, stock: 1, stockCritico: null }
  ]
  const json = (cuerpo, estado = 200) => new Response(cuerpo === null ? null : JSON.stringify(cuerpo), { status: estado })

  // Simula la API: GET lista las categorías; el resto responde según la función recibida
  function api(otras = () => json({})) {
    return spyOn(window, 'fetch').and.callFake((url, opciones = {}) =>
      Promise.resolve(!opciones.method ? json([{ id: 1, nombre: 'Consolas' }, { id: 2, nombre: 'Mouse' }, { id: 3, nombre: 'Retro' }]) : otras(url, opciones)))
  }
  const filas = nodo => [...nodo.querySelectorAll('tbody tr')]

  it('79. Lista las categorías con su cantidad de productos y bloquea eliminar las que tienen productos', async () => {
    api()
    const nodo = montarPagina('AdminCategorias', { sesion: admin, productos: { productos } })
    await esperar()
    expect(filas(nodo).map(f => f.cells[1].textContent)).toEqual(['Consolas', 'Mouse', 'Retro'])
    expect(filas(nodo)[0].cells[2].textContent).toBe('2 productos')
    expect(filas(nodo)[2].cells[2].textContent).toBe('Sin productos')
    expect(filas(nodo)[0].querySelector('.admin-accion-eliminar').disabled).toBeTrue()
    expect(filas(nodo)[2].querySelector('.admin-accion-eliminar').disabled).toBeFalse()
  })

  it('80. No crea categorías vacías ni repetidas', async () => {
    const enviar = api()
    const nodo = montarPagina('AdminCategorias', { sesion: admin, productos: { productos } })
    await esperar()
    await clic(nodo.querySelector('.admin-form-categoria button'))
    expect(nodo.querySelector('#error-nueva-categoria').textContent).toContain('Ingresa')
    await escribir(nodo.querySelector('#nueva-categoria'), 'consolas')
    await clic(nodo.querySelector('.admin-form-categoria button'))
    expect(nodo.querySelector('#error-nueva-categoria').textContent).toContain('Ya existe')
    expect(enviar.calls.all().filter(c => c.args[1]?.method).length).toBe(0)
  })

  it('81. Crea una categoría y la agrega al listado', async () => {
    const enviar = api(() => json({ id: 4, nombre: 'Sillas' }, 201))
    const nodo = montarPagina('AdminCategorias', { sesion: admin, productos: { productos } })
    await esperar()
    await escribir(nodo.querySelector('#nueva-categoria'), ' Sillas ')
    await clic(nodo.querySelector('.admin-form-categoria button'))
    expect(JSON.parse(enviar.calls.mostRecent().args[1].body)).toEqual({ nombre: 'Sillas' })
    expect(filas(nodo).length).toBe(4)
    expect(nodo.querySelector('[role="status"]').textContent).toContain('Sillas')
  })

  it('82. Renombra una categoría y recarga los productos', async () => {
    const enviar = api((url, op) => json({ id: 3, nombre: JSON.parse(op.body).nombre }))
    const recargar = jasmine.createSpy('recargar').and.resolveTo()
    const nodo = montarPagina('AdminCategorias', { sesion: admin, productos: { productos, recargar } })
    await esperar()
    await clic(filas(nodo)[2].querySelector('.admin-accion-boton'))
    await escribir(nodo.querySelector('#editar-categoria-3'), 'Retro Gaming')
    await clic(filas(nodo)[2].querySelector('button[type="submit"]'))
    expect(enviar.calls.mostRecent().args[0]).toContain('/api/v1/categorias/3')
    expect(enviar.calls.mostRecent().args[1].method).toBe('PUT')
    expect(filas(nodo)[2].cells[1].textContent).toBe('Retro Gaming')
    expect(recargar).toHaveBeenCalledTimes(1)
  })

  it('83. Si el backend rechaza eliminar (409) muestra el motivo y conserva la categoría', async () => {
    spyOn(window, 'confirm').and.returnValue(true)
    api(() => json({ message: 'La categoría tiene productos' }, 409))
    const nodo = montarPagina('AdminCategorias', { sesion: admin, productos: { productos } })
    await esperar()
    await clic(filas(nodo)[2].querySelector('.admin-accion-eliminar'))
    expect(nodo.querySelector('[role="alert"]').textContent).toContain('todavía tiene productos')
    expect(filas(nodo).length).toBe(3)
  })

  it('84. El listado de productos filtra los que están en stock crítico', () => {
    const todos = montarPagina('AdminProductos', { sesion: admin, productos: { productos } })
    expect(filas(todos).length).toBe(3)
    expect(todos.querySelector('[aria-label="Filtrar productos"]').textContent).toContain('Stock crítico (1)')
    const criticos = montarPagina('AdminProductos', { url: '/admin/productos?filtro=critico', sesion: admin, productos: { productos } })
    expect(filas(criticos).map(f => f.cells[1].textContent)).toEqual(['PS5'])
    expect(filas(criticos)[0].textContent).toContain('Crítico')
    expect(criticos.querySelector('[aria-current="page"]').textContent).toContain('Stock crítico')
  })
})

describe('LEVEL-UP GAMER - Checkout con la sesión real del backend', () => {
  // /auth/me solo entrega id, nombre, correo y tipo (sin dirección)
  const sesionReal = { id: 3, nombre: 'Ana', correo: 'ana@duoc.cl', tipo: 'Cliente' }
  const conProducto = { carrito: [{ id: 'A', cantidad: 1 }], cantidadTotal: 1 }
  afterEach(() => localStorage.removeItem('datos-envio:ana@duoc.cl'))

  it('85. Precarga la dirección recordada cuando la sesión no la trae', () => {
    localStorage.setItem('datos-envio:ana@duoc.cl', JSON.stringify({ telefono: '912345678', region: 'Arica y Parinacota', comuna: 'Arica', direccion: 'Calle 1' }))
    const nodo = montarPagina('Checkout', { sesion: { sesion: sesionReal }, carrito: conProducto })
    expect(nodo.querySelector('#nombre').value).toBe('Ana')
    expect(nodo.querySelector('#telefono').value).toBe('912345678')
    expect(nodo.querySelector('#region').value).toBe('Arica y Parinacota')
    expect(nodo.querySelector('#comuna').value).toBe('Arica')
    expect(nodo.querySelector('#direccion').value).toBe('Calle 1')
  })

  it('86. Sin datos recordados deja los campos de entrega vacíos para completarlos', () => {
    const nodo = montarPagina('Checkout', { sesion: { sesion: sesionReal }, carrito: conProducto })
    expect(nodo.querySelector('#nombre').value).toBe('Ana')
    expect(nodo.querySelector('#region').value).toBe('')
    expect(nodo.querySelector('#direccion').value).toBe('')
  })

  it('87. Tras una compra exitosa recuerda los datos de entrega usados', async () => {
    simularApi({ saldo: 50000, boleta: { id: 21, total: 80 } })
    const nodo = montarPagina('Checkout', { sesion: { sesion: sesionReal }, carrito: conProducto })
    await escribir(nodo.querySelector('#telefono'), '987654321')
    await escribir(nodo.querySelector('#region'), 'Arica y Parinacota')
    await escribir(nodo.querySelector('#comuna'), 'Arica')
    await escribir(nodo.querySelector('#direccion'), 'Pasaje 9')
    await clic(nodo.querySelector('.boton-finalizar'))
    expect(ruta(nodo)).toBe('/compra-exitosa/21')
    expect(JSON.parse(localStorage.getItem('datos-envio:ana@duoc.cl'))).toEqual(jasmine.objectContaining({ telefono: '987654321', direccion: 'Pasaje 9' }))
    localStorage.removeItem('envio:21')
  })
})

describe('LEVEL-UP GAMER - Saldo en el backend', () => {
  const conProducto = { carrito: [{ id: 'A', cantidad: 1 }], cantidadTotal: 1 }
  const sesionReal = { tipo: 'Cliente', nombre: 'Ana', correo: 'ana@duoc.cl', region: 'Arica y Parinacota', comuna: 'Arica', direccion: 'Calle 1' }

  it('92. Si el backend responde 402 por saldo insuficiente, lleva a compra fallida y conserva el carrito', async () => {
    const vaciar = jasmine.createSpy('vaciar')
    simularApi({ saldo: 50000, estadoCompra: 402 })
    const nodo = montarPagina('Checkout', { sesion: { sesion: sesionReal }, carrito: { ...conProducto, vaciarCarrito: vaciar } })
    await esperar()
    await escribir(nodo.querySelector('#telefono'), '987654321')
    await escribir(nodo.querySelector('#region'), 'Arica y Parinacota')
    await escribir(nodo.querySelector('#comuna'), 'Arica')
    await escribir(nodo.querySelector('#direccion'), 'Pasaje 9')
    await clic(nodo.querySelector('.boton-finalizar'))
    expect(ruta(nodo)).toBe('/compra-fallida')
    expect(vaciar).not.toHaveBeenCalled()
  })

  it('93. El carrito muestra el saldo que entrega el backend', async () => {
    simularApi({ saldo: 12345 })
    const nodo = montarPagina('Carrito', { sesion: { sesion: sesionReal }, carrito: conProducto })
    await esperar()
    expect(texto(nodo)).toContain('$12.345')
  })
})

describe('LEVEL-UP GAMER - Tarjeta de producto (props)', () => {
  it('57. Muestra los datos recibidos por props y añade el producto al hacer clic', async () => {
    const agregar = jasmine.createSpy('agregar')
    const nodo = montarTarjeta({ id: 'PS5', nombre: 'PlayStation 5', categoria: 'Consolas', precio: 549990, stock: 2, imagen: '' }, agregar)
    expect(nodo.querySelector('h3').textContent).toBe('PlayStation 5')
    expect(nodo.querySelector('.producto-precio').textContent).toContain('549.990')
    await clic(nodo.querySelector('button'))
    expect(agregar).toHaveBeenCalledOnceWith('PS5')
  })

  it('58. Sin stock el botón queda desactivado', () => {
    const nodo = montarTarjeta({ id: 'X', nombre: 'Agotado', categoria: 'Mouse', precio: 1000, stock: 0, imagen: '' })
    const boton = nodo.querySelector('button')
    expect(boton.disabled).toBeTrue()
    expect(boton.textContent).toContain('Sin stock')
  })
})
