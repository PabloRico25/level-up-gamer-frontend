/* global describe, it, expect, jasmine, spyOn */
const esperar=()=>new Promise(r=>setTimeout(r,40))
// La compra se confirma en Checkout: se precarga el perfil y se completa el teléfono
async function abrirCheckout(vaciar,recargar){
 localStorage.setItem('saldo:prueba@duoc.cl','50000')
 const nodo=document.createElement('div');document.body.appendChild(nodo)
 const quitar=window.LevelUpTest.renderCheckout(nodo,vaciar,recargar)
 const telefono=nodo.querySelector('#telefono')
 Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(telefono,'912345678')
 telefono.dispatchEvent(new Event('input',{bubbles:true}));await esperar()
 return {nodo,cerrar:()=>{quitar();nodo.remove();localStorage.removeItem('saldo:prueba@duoc.cl')}}
}
describe('Integración de interfaz',()=>{
 it('El vendedor no ve el botón de añadir al carrito',()=>{
  const nodo=document.createElement('div');document.body.appendChild(nodo)
  const quitar=window.LevelUpTest.renderCard(nodo,{id:'A',nombre:'Mouse',precio:100,stock:5},()=>{},{tipo:'Vendedor'})
  expect(nodo.querySelector('button')).toBeNull();quitar();nodo.remove()
 })
 it('Compra exitosa vacía el carrito y actualiza catálogo',async()=>{
  spyOn(window,'fetch').and.resolveTo(new Response(JSON.stringify({id:10,total:80}),{status:201}))
  const vaciar=jasmine.createSpy('vaciar'),recargar=jasmine.createSpy('recargar').and.resolveTo()
  const {nodo,cerrar}=await abrirCheckout(vaciar,recargar)
  nodo.querySelector('.boton-finalizar').click();await esperar()
  expect(vaciar).toHaveBeenCalledTimes(1);expect(recargar).toHaveBeenCalledTimes(1);cerrar()
 })
 it('Stock insuficiente conserva carrito y muestra error',async()=>{
  spyOn(window,'fetch').and.resolveTo(new Response(JSON.stringify({message:'Stock insuficiente'}),{status:409}))
  const vaciar=jasmine.createSpy('vaciar'),recargar=jasmine.createSpy('recargar').and.resolveTo()
  const {nodo,cerrar}=await abrirCheckout(vaciar,recargar)
  nodo.querySelector('.boton-finalizar').click();await esperar()
  expect(vaciar).not.toHaveBeenCalled();expect(nodo.textContent).toContain('Stock insuficiente');cerrar()
 })
 it('Doble clic durante compra envía una sola solicitud',async()=>{
  let resolver
  const enviar=spyOn(window,'fetch').and.callFake(()=>new Promise(r=>{resolver=r}))
  const {nodo,cerrar}=await abrirCheckout(()=>{},async()=>{})
  const boton=nodo.querySelector('.boton-finalizar');boton.click();boton.click()
  expect(enviar).toHaveBeenCalledTimes(1)
  resolver(new Response(JSON.stringify({id:11,total:80}),{status:201}));await esperar();cerrar()
 })
})
