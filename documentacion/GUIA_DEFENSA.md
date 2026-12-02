# Guía de defensa – LEVEL-UP GAMER (Evaluación Final Transversal)

Presentación: **15 minutos + 5 de preguntas**. La Situación 2 vale el **60 %** de la nota y se evalúa a cada integrante, así que cada persona debe poder explicar y mostrar **sus propios commits**.

Antes de empezar, dejar abiertos:
- Backend corriendo (`.\mvnw.cmd spring-boot:run`) y Swagger en `http://localhost:8080/swagger-ui.html`.
- Frontend corriendo (`npm run dev`) en `http://localhost:5173`, con una ventana normal y otra con la vista de celular (F12 → modo dispositivo).
- Tres sesiones listas: **administrador**, **vendedor** y **cliente** (correo `@duoc.cl` para mostrar el descuento).
- GitHub con el historial de commits de ambos repositorios.
- Resultado de `npm test` (93 pruebas) y `coverage/.../index.html`.

## Reparto sugerido del tiempo

| Min. | Bloque | Indicador | Integrante |
|---|---|---|---|
| 0–2 | Presentación del proyecto y arquitectura (React ↔ API REST ↔ MySQL) | — | |
| 2–4 | HTML5/CSS y Bootstrap responsivo | IE1.1.2, IE2.1.2 | |
| 4–6 | Validación de formularios | IE1.2.2 | |
| 6–9 | Backend, API REST y Swagger (CRUD) | IE3.1.2, IE3.2.2 | |
| 9–11 | Autenticación JWT y roles | IE3.3.2 | |
| 11–13 | Pruebas Jasmine/Karma y cobertura | IE2.3.2 | |
| 13–15 | Repositorio y commits de cada integrante | IE1.3.2 | todos |

## Qué mostrar en cada indicador

### IE1.1.2 – Estructura HTML5 y CSS (5 %)
- **Mostrar:** etiquetas `header`, `nav`, `main`, `section`, `article`, `figure`, `footer` y `address` (F12 en Inicio); el video embebido (`<video>` con controles, sin sonido, `figcaption`); el pie de página con categorías, medios de pago y newsletter.
- **Código:** `src/pages/Inicio.jsx`, `src/components/Footer.jsx`, `src/styles/style.css` (hoja externa) y `src/styles/bootstrap-tema.css`.
- **Pregunta probable:** «¿Por qué `figure` para el video?» → agrupa el video con su descripción (`figcaption`), que además se usa como `aria-describedby`.

### IE1.2.2 – Validación de formularios (5 %)
- **Mostrar:** Login con un correo `@hotmail.com` y una clave de 3 caracteres (dos mensajes en rojo); Registro con un RUN de dígito verificador malo; región → comuna; sugerencias (`datalist`) en el buscador de Productos y en Fabricante del panel.
- **Código:** `src/utils/validaciones.js` (reglas compartidas), `src/pages/Login.jsx`, `src/pages/Registro.jsx`, `src/pages/AdminUsuarioFormulario.jsx`.
- **Decisiones que hay que saber justificar** (tabla completa en el ERS v2):
  - Login 4–10 caracteres (Anexo). Registro y panel 8–10: 8 lo exige el backend y 10 asegura que toda cuenta pueda iniciar sesión.
  - Fecha de nacimiento opcional (si se indica, 18 años) y precio de 0 o más: como pide el Anexo, con la migración V4 y la misma regla en frontend y backend. El precio no admite decimales: el peso chileno no los usa y la columna es BIGINT.
- **Pregunta probable:** «¿Basta con validar en el frontend?» → no; el backend vuelve a validar con Bean Validation y responde 400 con el error por campo. Los formularios del panel muestran ese error bajo cada campo; el registro muestra un mensaje general.

### IE1.3.2 – Repositorio colaborativo (7 %)
- **Mostrar:** en GitHub, el historial de commits, las ramas y los pull requests; cada integrante muestra 1 o 2 commits propios y explica qué cambian.
- **Pregunta probable:** «¿Cómo resolvieron conflictos?» → cada uno trabaja en su rama y se integra con pull request revisado por otro integrante.

### IE2.1.2 – React y Bootstrap responsivo (9 %)
- **Mostrar:** la vista de celular (menú hamburguesa, productos en una columna); props en `ProductCard` (recibe `producto`); estado en el carrito (cantidades, saldo) y contextos (`SesionContext`, `CarritoContext`, `ProductosContext`).
- **Código:** `src/components/navbar.jsx` (`navbar-expand-lg`, `navbar-toggler`, `collapse` controlado con `useState`), grillas `row g-4` / `col-12 col-sm-6 col-lg-3`, `form-control`, `btn`, `table-responsive`.
- **Pregunta probable:** «¿Por qué no usaron el JavaScript de Bootstrap para el menú?» → React controla el estado (`menuAbierto`) y así el menú se cierra al navegar y `aria-expanded` queda sincronizado.

### IE2.3.2 – Pruebas unitarias (7 %)
- **Mostrar:** `npm test` en vivo (93 aprobadas) y el informe de cobertura (≈ 86 % de líneas).
- **Explicar los conceptos:** prueba unitaria vs. integración; espías (`spyOn(window, 'fetch')`) para no depender del backend; renderizado condicional (mensajes de error), props, estado y eventos (clic, escritura, envío).
- **Código:** `tests/componentes.spec.js`, `tests/validaciones.spec.js`, `tests/ui-entry.jsx`, `karma.conf.cjs`. Documento: `documentacion/COBERTURA_PRUEBAS.md`.
- **Ejemplo para contar:** la prueba 85 nació de un error real: el checkout no se completaba solo porque `/auth/me` no trae la dirección; se arregló y se agregó la prueba con la sesión real.

### IE3.1.2 – Backend con base de datos (10 %)
- **Mostrar:** capas controller → service → repository; migraciones Flyway; una compra que descuenta stock en una transacción.
- **Pregunta probable:** «¿Qué pasa si dos personas compran el último producto?» → el descuento de stock es atómico; la segunda compra recibe 409 y no queda compra parcial.

### IE3.2.2 – Integración REST y CRUD (9 %)
- **Mostrar:** en Swagger, el CRUD de productos o categorías; luego lo mismo desde la pantalla **Categorías** del panel (crear, renombrar, intentar eliminar una con productos → 409).
- **Código:** `src/api/cliente.js` (agrega el token y renueva ante 401), `src/api/categoriasApi.js`. Tabla «Uso de la API desde el frontend» en *APIs e Integración v2*.

### IE3.3.2 – Autenticación y roles (8 %)
- **Mostrar:** login → JWT en memoria + cookie de renovación; recargar la página y seguir con sesión; un vendedor que escribe `/admin/usuarios` vuelve a Productos; el mismo intento en Swagger con su token responde 403.
- **Pregunta probable:** «¿Dónde guardan el token?» → en memoria (no en localStorage); la renovación usa una cookie HttpOnly que JavaScript no puede leer.

## Preguntas generales para preparar
- ¿Qué hace el sistema si el backend está apagado? → mensaje «No se pudo conectar con el servidor» y el carrito se conserva.
- ¿Dónde vive el saldo? → en el backend: columna `usuario.saldo` (migración V5, por defecto 50.000, nunca negativa). La compra lo cobra dentro de la misma transacción con un `update ... where saldo >= monto`; si no alcanza responde 402 y no cambia nada. Se consulta y recarga con `GET /api/v1/saldo` y `POST /api/v1/saldo/recarga`. El IVA desglosado y la dirección de entrega sí quedan en el navegador.
- ¿Por qué no aceptan decimales en el precio? → el peso chileno no tiene centavos y la columna es `BIGINT`; está declarado como decisión en el ERS.
- ¿Por qué el RUN se rechaza con guion? → el Anexo pide el RUN sin puntos ni guion; la validación lo exige así en frontend y backend.
- ¿Y el largo de la contraseña? → el registro exige 8 a 10 caracteres; el login acepta 4 a 10 para no bloquear cuentas antiguas.
- ¿Qué cambiarían con más tiempo? → guardar la dirección en el backend y un historial de movimientos del saldo (recargas y cobros).
