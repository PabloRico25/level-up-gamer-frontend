import { pedir } from './cliente.js'
export const consultarSaldo=()=>pedir('/api/v1/saldo',{protegido:true})
export const recargarSaldo=monto=>pedir('/api/v1/saldo/recarga',{protegido:true,method:'POST',body:JSON.stringify({monto})})
