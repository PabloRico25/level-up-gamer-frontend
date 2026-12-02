/* global describe, it, expect */
import { validarRunSinFormato, errorCorreo, esMayorDeEdad, limpiarRun, validarUsuarioAdmin, errorContrasenaLogin, validarNombreCategoria } from '../src/utils/validaciones.js'

const usuarioValido = {
  run: '111111111', nombre: 'Ana', apellidos: 'Pérez Soto', correo: 'ana@duoc.cl', contrasena: 'clave1234',
  fechaNacimiento: '1995-05-10', region: 'Arica y Parinacota', comuna: 'Arica', direccion: 'Calle 1', tipo: 'CLIENTE'
}

describe('LEVEL-UP GAMER - Reglas de formularios (Anexo)', () => {
  it('59. RUN: 7 a 9 caracteres, sin puntos ni guion y con dígito verificador válido', () => {
    expect(validarRunSinFormato('111111111')).toBeTrue()
    expect(validarRunSinFormato('11.111.111-1')).toBeFalse()
    expect(validarRunSinFormato('111111112')).toBeFalse()
    expect(validarRunSinFormato('12345')).toBeFalse()
    expect(limpiarRun('11.111.111-1')).toBe('111111111')
  })

  it('60. Correo: obligatorio, máximo 100 y solo dominios Duoc o Gmail', () => {
    expect(errorCorreo('')).toContain('Ingresa')
    expect(errorCorreo('a@hotmail.com')).toContain('@duoc.cl')
    expect(errorCorreo('a'.repeat(95) + '@gmail.com')).toContain('Máximo 100')
    expect(errorCorreo('profe@profesor.duoc.cl')).toBe('')
  })

  it('61. Mayoría de edad: 18 años cumplidos', () => {
    const hoy = new Date('2026-12-01T12:00:00')
    expect(esMayorDeEdad('2008-12-01', hoy)).toBeTrue()
    expect(esMayorDeEdad('2008-12-02', hoy)).toBeFalse()
    expect(esMayorDeEdad('2030-01-01', hoy)).toBeFalse()
  })

  it('62. Usuario del admin válido no tiene errores', () => {
    expect(validarUsuarioAdmin(usuarioValido)).toEqual({})
  })

  it('63. Usuario del admin: límites de nombre (50), apellidos (100) y dirección (300)', () => {
    const errores = validarUsuarioAdmin({ ...usuarioValido, nombre: 'a'.repeat(51), apellidos: 'b'.repeat(101), direccion: 'c'.repeat(301) })
    expect(Object.keys(errores).sort()).toEqual(['apellidos', 'direccion', 'nombre'])
  })

  it('64. Usuario del admin: comuna de otra región y tipo inexistente', () => {
    const errores = validarUsuarioAdmin({ ...usuarioValido, comuna: 'Iquique', tipo: 'INVITADO' })
    expect(errores.comuna).toContain('no pertenece')
    expect(errores.tipo).toBeDefined()
  })

  it('65. Contraseña obligatoria al crear y opcional al editar', () => {
    expect(validarUsuarioAdmin({ ...usuarioValido, contrasena: '' }).contrasena).toBeDefined()
    expect(validarUsuarioAdmin({ ...usuarioValido, contrasena: '' }, { editar: true })).toEqual({})
    expect(validarUsuarioAdmin({ ...usuarioValido, contrasena: 'corta' }, { editar: true }).contrasena).toContain('Entre 8 y 10')
    expect(validarUsuarioAdmin({ ...usuarioValido, contrasena: 'muylarga123' }).contrasena).toContain('Entre 8 y 10')
  })

  it('70. Contraseña del Login: requerida y entre 4 y 10 caracteres (Anexo 1)', () => {
    expect(errorContrasenaLogin('')).toBe('Ingresa tu contraseña.')
    expect(errorContrasenaLogin('abc')).toContain('entre 4 y 10')
    expect(errorContrasenaLogin('12345678901')).toContain('entre 4 y 10')
    expect(errorContrasenaLogin('1234')).toBe('')
    expect(errorContrasenaLogin('1234567890')).toBe('')
  })

  it('77. Nombre de categoría: obligatorio, máximo 60 y sin repetir', () => {
    const existentes = [{ id: 1, nombre: 'Consolas' }, { id: 2, nombre: 'Mouse' }]
    expect(validarNombreCategoria('  ', existentes)).toContain('Ingresa')
    expect(validarNombreCategoria('x'.repeat(61), existentes)).toContain('Máximo 60')
    expect(validarNombreCategoria(' consolas ', existentes)).toContain('Ya existe')
    expect(validarNombreCategoria('Consolas', existentes, 1)).toBe('')
    expect(validarNombreCategoria('Retro', existentes)).toBe('')
  })
})
