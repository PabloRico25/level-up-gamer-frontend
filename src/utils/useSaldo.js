import { useEffect, useState } from 'react'
import { consultarSaldo, recargarSaldo } from '../api/saldoApi.js'

// El saldo simulado vive en el backend (tabla usuario). Este hook lo consulta y lo recarga.
// saldo es null mientras carga o si el usuario no compra; el backend vuelve a comprobarlo al pagar.
export function useSaldo(sesion) {
    const [saldo, setSaldo] = useState(null)
    const [error, setError] = useState('')
    const correo = sesion?.correo
    const compra = Boolean(sesion) && sesion.tipo !== 'Vendedor'

    useEffect(() => {
        if (!compra) return undefined
        let activo = true
        consultarSaldo()
            .then(respuesta => { if (activo) { setSaldo(respuesta.saldo); setError('') } })
            .catch(err => { if (activo) setError(err.message) })
        return () => { activo = false }
    }, [correo, compra])

    async function refrescar() {
        try {
            const respuesta = await consultarSaldo()
            setSaldo(respuesta.saldo)
            return respuesta.saldo
        } catch (err) {
            setError(err.message)
            return null
        }
    }

    async function recargar(monto) {
        const respuesta = await recargarSaldo(monto)
        setSaldo(respuesta.saldo)
        setError('')
        return respuesta.saldo
    }

    return { saldo: compra ? saldo : null, error: compra ? error : '', refrescar, recargar }
}
