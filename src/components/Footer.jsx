import { useContext, useState } from 'react'
import { Link } from 'react-router-dom'
import { ProductosContext } from '../context/tiendaContext.js'

const correoValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const mediosDePago = ['Saldo LEVEL-UP', 'Tarjeta de débito', 'Tarjeta de crédito', 'Transferencia bancaria']

function Footer() {
  const { productos } = useContext(ProductosContext)
  const categorias = [...new Set(productos.map(p => p.categoria).filter(Boolean))].sort()

  // Newsletter (demostración: guarda la suscripción en el navegador)
  const [correo, setCorreo] = useState('')
  const [error, setError] = useState('')
  const [mensaje, setMensaje] = useState('')

  function suscribir(e) {
    e.preventDefault()
    const limpio = correo.trim().toLowerCase()
    setMensaje('')
    if (!limpio) return setError('Ingresa tu correo electrónico.')
    if (limpio.length > 100) return setError('El correo no puede superar los 100 caracteres.')
    if (!correoValido.test(limpio)) return setError('Ingresa un correo electrónico válido.')
    const suscritos = JSON.parse(localStorage.getItem('newsletter') || '[]')
    if (!suscritos.includes(limpio)) localStorage.setItem('newsletter', JSON.stringify([...suscritos, limpio]))
    setError('')
    setCorreo('')
    setMensaje('¡Listo! Te avisaremos de lanzamientos y ofertas.')
  }

  return (
    <footer className="footer-sitio">
      <div className="row g-4 footer-contenido">

        <section className="col-12 col-md-6 col-lg-3 footer-marca" aria-labelledby="footer-titulo">
          <h2 id="footer-titulo" className="footer-logo">LEVEL-UP <span>GAMER</span></h2>
          <p>Tu siguiente nivel empieza aquí. Consolas, accesorios y comunidad gamer en Chile.</p>
          <address>
            Duoc UC Casa Central, Santiago<br />
            <Link to="/contacto">Escríbenos por el formulario de contacto</Link>
          </address>
        </section>

        <nav className="col-6 col-md-3 col-lg-2" aria-labelledby="footer-categorias">
          <h3 id="footer-categorias">Categorías</h3>
          <ul className="list-unstyled footer-lista">
            {categorias.map(c => (
              <li key={c}><Link to={`/productos?categoria=${encodeURIComponent(c)}`}>{c}</Link></li>
            ))}
            <li><Link to="/categorias">Ver todas</Link></li>
          </ul>
        </nav>

        <nav className="col-6 col-md-3 col-lg-2" aria-labelledby="footer-tienda">
          <h3 id="footer-tienda">Tienda</h3>
          <ul className="list-unstyled footer-lista">
            <li><Link to="/productos">Productos</Link></li>
            <li><Link to="/ofertas">Ofertas</Link></li>
            <li><Link to="/nosotros">Nosotros</Link></li>
            <li><Link to="/blog">Blog</Link></li>
            <li><Link to="/contacto">Contacto</Link></li>
          </ul>
        </nav>

        <section className="col-12 col-md-6 col-lg-2" aria-labelledby="footer-pagos">
          <h3 id="footer-pagos">Medios de pago</h3>
          <ul className="list-unstyled footer-pagos">
            {mediosDePago.map(m => <li key={m}>{m}</li>)}
          </ul>
          <p className="footer-nota">Proyecto académico: las compras se pagan con saldo simulado.</p>
        </section>

        <section className="col-12 col-md-6 col-lg-3" aria-labelledby="footer-newsletter">
          <h3 id="footer-newsletter">Newsletter</h3>
          <p>Recibe lanzamientos, ofertas y noticias de la comunidad.</p>
          <form className="footer-form" onSubmit={suscribir} noValidate>
            <label htmlFor="newsletter-correo" className="form-label visually-hidden">Correo para el newsletter</label>
            <div className="input-group">
              <input
                id="newsletter-correo"
                type="email"
                className={`form-control ${error ? 'campo-error' : ''}`}
                placeholder="tu@correo.cl"
                autoComplete="email"
                maxLength={100}
                value={correo}
                onChange={e => { setCorreo(e.target.value); setError('') }}
                aria-invalid={error ? true : undefined}
                aria-describedby="newsletter-error"
              />
              <button type="submit" className="btn btn-levelup">Suscribirme</button>
            </div>
            <p id="newsletter-error" className="error">{error}</p>
            <p className="registro-exitoso" role="status">{mensaje}</p>
          </form>
        </section>

      </div>
      <p className="copyright">© 2026 LEVEL-UP GAMER · Proyecto académico Duoc UC.</p>
    </footer>
  )
}

export default Footer
