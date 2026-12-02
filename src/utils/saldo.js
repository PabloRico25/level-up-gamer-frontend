const SALDO_INICIAL = 50000

const clave = correo => `saldo:${String(correo).toLowerCase()}`

export function obtenerSaldo(correo) {
    const guardado = localStorage.getItem(clave(correo))
    if (guardado === null) return SALDO_INICIAL
    const numero = Number(guardado)
    return Number.isFinite(numero) ? numero : SALDO_INICIAL
}

export function guardarSaldo(correo, monto) {
    const limpio = Math.max(0, Math.floor(Number(monto) || 0))
    localStorage.setItem(clave(correo), String(limpio))
}