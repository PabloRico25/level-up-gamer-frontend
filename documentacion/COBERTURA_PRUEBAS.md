# Documento de cobertura de pruebas – LEVEL-UP GAMER (frontend)

Fecha de ejecución: 1 de diciembre de 2026 · Rama: `main`

## 1. Herramientas

| Herramienta | Uso |
|---|---|
| Jasmine 5 | Framework de pruebas (`describe`, `it`, `expect`, espías `spyOn` / `jasmine.createSpy`) |
| Karma 6 + ChromeHeadless | Ejecuta las pruebas en un navegador Chrome real sin ventana |
| karma-coverage (Istanbul) | Mide la cobertura de código y genera el informe HTML |
| Vite (`vite.karma.config.js`) | Empaqueta los componentes React para Karma e instrumenta `src/` para medir su cobertura |
| `node --test` | Pruebas rápidas de humo de las funciones de `utils/tienda.js` |

## 2. Cómo ejecutar

```
npm test             # Karma + Jasmine con cobertura
npm run test:smoke   # pruebas de humo en Node
```

El informe HTML queda en `coverage/<navegador>/index.html` y el resumen en `coverage/resumen-cobertura.json` (la carpeta `coverage/` no se sube al repositorio).

## 3. Resultado

| Suite | Archivo | Pruebas | Resultado |
|---|---|---|---|
| Funciones de la tienda | `tests/tienda.spec.js` | 14 | 14 aprobadas |
| Capa de acceso a la API | `tests/api.spec.js` | 10 | 10 aprobadas |
| Integración de interfaz | `tests/integracion.spec.js` | 4 | 4 aprobadas |
| Componentes React | `tests/componentes.spec.js` | 59 | 59 aprobadas |
| Reglas de formularios (Anexo) | `tests/validaciones.spec.js` | 9 | 9 aprobadas |
| **Total Karma** | | **96** | **96 aprobadas, 0 fallidas** |
| Humo (Node) | `tests/node-smoke.mjs` | 12 | 12 aprobadas |

La suite completa se ejecutó tres veces seguidas con el mismo resultado (sin pruebas inestables).

## 4. Qué se probó

Las pruebas de componentes montan cada página con `createRoot` dentro de un `MemoryRouter` y con los contextos de sesión, carrito y productos simulados (`tests/ui-entry.jsx`). Un indicador de ruta (`#ruta-actual`) permite comprobar las redirecciones.

| Tipo de prueba | Ejemplos (número de la prueba) |
|---|---|
| **Renderizado de listas** | Ítems del carrito con subtotal (50), categorías y medios de pago del footer (73, 74), comunas según la región (27), menú según el rol (36) |
| **Renderizado condicional / mensajes de error** | Errores de Login vacío (23), correo inválido (24) y de otro dominio (66), contraseña de Login fuera de 4 a 10 (71) y de registro fuera de 8 a 10 (72), formulario de usuarios del admin vacío con `aria-invalid` (67), RUN y dominio de correo inválidos (28), contraseñas distintas (29), menor de edad (30), 3 errores en Contacto (32), carrito vacío (49), compra fallida con y sin montos (46, 47), aviso de "Recuperando sesión" (40), teléfono inválido en Checkout (55) |
| **Props** | `ProductCard` muestra nombre y precio recibidos y usa el `id` al agregar (57); botón desactivado sin stock (58); vendedor no ve el botón (integración) |
| **Estado de formularios** | Selects dependientes región → comuna en Registro (27) y en el admin (68), Checkout precarga el perfil (56), Contacto se limpia tras enviar (33), la recarga suma el monto en el backend y lo muestra (53), el carrito muestra el saldo del backend (93), un 402 lleva a compra fallida (92) |
| **Eventos (clic, escritura, envío)** | Envío de Login con correo normalizado (25), registro válido envía el JSON correcto al backend (31), el admin crea un usuario con el RUN limpio (69), botón hamburguesa abre y cierra el menú (37), Salir cierra sesión (38), suscripción al newsletter con validación (75), doble clic envía una sola compra (integración) |
| **Roles y rutas protegidas** | `RutaSesion`: sin sesión → login (39), cliente ve el contenido (41), vendedor → órdenes (42). `AdminLayout`: cliente bloqueado (43), vendedor limitado a sus rutas (44), administrador ve el menú (45). Vendedor no usa el carrito (54), un vendedor que inicia sesión va directo a su panel, sin pasar por el inicio (94), el panel tiene botón para cerrar sesión (95 y 96) y el vendedor no ve el enlace a la tienda (96) |
| **Panel admin: categorías y stock crítico** | Listado de categorías con cantidad de productos y eliminar bloqueado si tiene productos (79), no crea vacías ni repetidas (80), crear (81), renombrar y recargar productos (82), error 409 del backend al eliminar (83), filtro de productos en stock crítico (84) |
| **Checkout con la sesión real del backend** | `/auth/me` no trae la dirección: precarga desde los datos recordados (85), campos vacíos si no hay datos (86) y guarda los datos tras una compra exitosa (87). Estas pruebas nacieron de un error real encontrado al capturar las figuras del manual |
| **Flujo de compra** | Sin sesión → login (51), saldo insuficiente → compra fallida (52), compra exitosa vacía el carrito y recarga el catálogo, stock insuficiente conserva el carrito (integración), compra exitosa muestra boleta y datos de entrega (48) |
| **Lógica y API** | Precios en pesos, descuento Duoc, filtros y orden del catálogo, límite de stock, validación de RUN y correo (1–13), regla de stock crítico (76); respuestas 200/204/400/401 y errores de red de la API (14–22), CRUD de categorías (78); reglas del Anexo: RUN, correo, mayoría de edad, límites de usuario, comuna de la región, contraseña al crear/editar, contraseña del Login y nombre de categoría (59–65, 70, 77) |

## 5. Cobertura de código

Medida con Istanbul sobre los archivos de `src/` que cargan las pruebas.

| Archivo | Sentencias | Ramas | Funciones | Líneas |
|---|---|---|---|---|
| src/api/boletasApi.js | 71.42% | 100% | 50% | 100% |
| src/api/categoriasApi.js | 100% | 100% | 100% | 100% |
| src/api/cliente.js | 72.72% | 80.95% | 75% | 83.33% |
| src/api/saldoApi.js | 100% | 100% | 100% | 100% |
| src/components/AdminLayout.jsx | 86.95% | 82.14% | 100% | 86.95% |
| src/components/Footer.jsx | 96.42% | 85.71% | 100% | 100% |
| src/components/ProductCard.jsx | 100% | 100% | 100% | 100% |
| src/components/RutaSesion.jsx | 100% | 100% | 100% | 100% |
| src/components/navbar.jsx | 82.6% | 88.88% | 85.71% | 84.21% |
| src/context/tiendaContext.js | 100% | 100% | 100% | 100% |
| src/pages/AdminCategorias.jsx | 85% | 74% | 79.16% | 90.62% |
| src/pages/AdminProductos.jsx | 58.82% | 71.87% | 50% | 62.5% |
| src/pages/AdminUsuarioFormulario.jsx | 70.76% | 69.49% | 73.68% | 78% |
| src/pages/Carrito.jsx | 84.21% | 79.31% | 77.77% | 86.2% |
| src/pages/Checkout.jsx | 88.88% | 76.66% | 100% | 100% |
| src/pages/CompraExitosa.jsx | 83.33% | 100% | 100% | 100% |
| src/pages/CompraFallida.jsx | 100% | 100% | 100% | 100% |
| src/pages/Contacto.jsx | 100% | 100% | 100% | 100% |
| src/pages/Login.jsx | 94.87% | 90.9% | 100% | 94.87% |
| src/pages/Registro.jsx | 79.62% | 70.58% | 100% | 79.04% |
| src/services/authApi.js | 25% | 16.66% | 25% | 37.03% |
| src/services/usuariosApi.js | 61.53% | 100% | 16.66% | 100% |
| src/utils/envio.js | 83.33% | 83.33% | 100% | 92.85% |
| src/utils/regiones.js | 100% | 100% | 100% | 100% |
| src/utils/useSaldo.js | 88.88% | 83.33% | 100% | 90.9% |
| src/utils/validaciones.js | 84.41% | 83.52% | 100% | 98.03% |
| src/utils/tienda.js | 80.48% | 58.97% | 80% | 85.29% |
| **Total** | **80.72%** (645/799) | **75.51%** (478/633) | **80.76%** (147/182) | **86.65%** (552/637) |

Notas:
- `authApi.js` aparece bajo porque la renovación del token (`/refresh`) y el cierre de sesión contra el servidor no se prueban en el navegador; el login y el registro sí.
- Las ramas de `Checkout.jsx` sin cubrir corresponden a errores de red durante la compra que solo se prueban en la suite de integración con un 409.

## 6. Qué no se probó (y por qué)

| Área | Motivo |
|---|---|
| Páginas del panel admin: dashboard, formulario y detalle de productos, listado y detalle de usuarios, boletas (sí se prueban el formulario de usuarios, 67–69, categorías, 79–83, y el listado de productos, 84) | Dependen de la API protegida con JWT; se verificaron manualmente y con Swagger. Quedan como siguiente mejora. |
| Proveedores de contexto (`CarritoContext`, `ProductosContext`, `UsuariosContext`) | En las pruebas se reemplazan por valores simulados para aislar cada componente. |
| Inicio, Productos, DetalleProducto, Categorías, Ofertas, Blog, Nosotros | Son vistas de presentación; su lógica (filtros, precios, descuentos) está cubierta en `utils/tienda.js` y en `ProductCard`. |
| Reproducción del video, estilos de Bootstrap y diseño responsive | Se revisaron manualmente en el navegador en escritorio (1280 px) y celular (375 px). |
| Backend Spring Boot | Tiene sus propias pruebas y documentación de API; aquí se simulan sus respuestas con `spyOn(window, 'fetch')`. |

## 7. Cómo se mide la cobertura de los componentes

`vite.karma.config.js` incluye un plugin que instrumenta cada archivo de `src/` con `istanbul-lib-instrument` **antes** de transformar el JSX, por lo que el informe muestra las líneas del código original. `utils/tienda.js` se excluye del plugin porque Karma ya lo instrumenta por su cuenta (`preprocessors` en `karma.conf.cjs`). Solo se cuentan los archivos que las pruebas importan; los que no aparecen en la tabla están listados en la sección 6.
