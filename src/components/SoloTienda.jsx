import { useContext } from 'react'
import { Navigate } from 'react-router-dom'
import { SesionContext } from '../context/tiendaContext.js'

export default function SoloTienda({ children }) {
    const { sesion } = useContext(SesionContext)
    if (sesion?.tipo === 'Vendedor') return <Navigate to="/admin/productos" replace />
    return children
}