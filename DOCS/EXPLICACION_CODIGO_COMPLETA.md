# Explicacion completa del codigo (Backend + Frontend)

Este documento resume **que hace cada archivo** y, dentro de cada uno, **que hace cada metodo/funcion/fragmento**.
Formato corto y directo para que sea facil de estudiar.

## BACKEND

### `BACKEND/scripts/migrar-contrasenias.js`
- Rol: script de mantenimiento para convertir contrasenias en texto plano a hash bcrypt.
- Elementos:
- `esHashBcrypt(valor)`: detecta si una cadena ya tiene formato bcrypt (`$2a/$2b/$2y`).
- `migrar()`: recorre usuarios, omite hashes ya validos o vacios, genera hash con bcrypt, actualiza BD y muestra resumen de migrados/omitidos.
- `migrar();`: ejecuta el proceso al correr el script.

### `BACKEND/src/server.js`
- Rol: punto de entrada del API Express.
- Elementos:
- Configura CORS para `http://localhost:4200`.
- Activa parsers JSON y URL-encoded.
- Monta rutas: `/usuarios`, `/citas`, `/servicios`, `/profesionales`.
- `GET /`: responde texto base `GLOW UP DATES`.
- `app.listen(3000)`: inicia servidor en puerto 3000.

### `BACKEND/src/config/database.js`
- Rol: crear y exportar conexion MySQL.
- Elementos:
- Carga `.env` desde raiz de backend.
- `mysql.createConnection(...)`: crea conexion con variables `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`.
- `connection.connect(...)`: valida conexion al iniciar y loggea resultado.
- `module.exports = connection`.

### `BACKEND/src/middleware/authMiddleware.js`
- Rol: proteger rutas con JWT.
- Elementos:
- `authMiddleware(req, res, next)`:
- Lee header `Authorization`.
- Valida formato `Bearer TOKEN`.
- Verifica token con `JWT_SECRET` (o `secreto_dev`).
- Guarda `req.user.id` desde payload.
- Si todo ok, llama `next()`; si no, responde `401`.

### `BACKEND/src/modelos/usuarios.js`
- Rol: clase de dominio `Usuario`.
- Elementos:
- `constructor(...)`: mapea `usuario_id`, `nombre`, `apellido`, `email`, `contrasenia`, `telefono`, `fechaNacimiento`, `patologia`.

### `BACKEND/src/modelos/servicios.js`
- Rol: clase de dominio `Servicios`.
- Elementos:
- `constructor(...)`: mapea `servicio_id`, `nombre_servicio`, `duracion`, `precio`, `profesionalId`.

### `BACKEND/src/modelos/profesionales.js`
- Rol: clase de dominio `Profesionales`.
- Elementos:
- `constructor(...)`: mapea `profesional_id`, `nombre`, `apellido`.

### `BACKEND/src/modelos/citas.js`
- Rol: clase de dominio `Citas`.
- Elementos:
- `constructor(...)`: mapea `cita_id`, `usuario_id`, `servicio_id`, `profesional_id`, `fecha`, `hora`, `nota`, `estado`, `precio`.

### `BACKEND/src/rutas/usuariosRuta.js`
- Rol: autenticacion y perfil de usuario.
- Elementos:
- `GET /`: devuelve todos los usuarios.
- `POST /login`: valida email/contrasenia, compara hash bcrypt, genera JWT 1 dia.
- `POST /registro`: valida campos, evita email duplicado, hashea contrasenia y crea usuario.
- `GET /me` (con `authMiddleware`): devuelve perfil del usuario autenticado.
- `PUT /me` (con `authMiddleware`): valida y normaliza datos, evita email duplicado, actualiza perfil y devuelve perfil actualizado.
- `DELETE /me` (con `authMiddleware`): transaccion para cancelar citas futuras pendientes + anonimizar usuario.

### `BACKEND/src/rutas/citasRuta.js`
- Rol: enrutador CRUD de citas.
- Elementos:
- `router.use(authMiddleware)`: protege todas las rutas.
- `GET /` y `GET /my`: lista citas del usuario.
- `GET /:id`: obtiene una cita concreta del usuario.
- `POST /`: crea cita.
- `PUT /:id`: modifica cita.
- `DELETE /:id`: elimina cita.

### `BACKEND/src/rutas/serviciosRuta.js`
- Rol: exponer catalogo de servicios.
- Elementos:
- `GET /`: consulta `servicios` y ordena por `nombre_servicio ASC`.

### `BACKEND/src/rutas/profesionalesRuta.js`
- Rol: exponer catalogo de profesionales.
- Elementos:
- `GET /`: consulta `profesionales` y ordena por `nombre ASC`.

### `BACKEND/src/controladores/citas-controller.js`
- Rol: logica completa de citas (validaciones + reglas de negocio).
- Elementos:
- `esFechaValida(value)`: valida formato `YYYY-MM-DD`.
- `esHoraValida(value)`: valida `HH:mm` o `HH:mm:ss`.
- `esNumeroPositivo(value)`: valida ids numericos > 0.
- `normalizarEstado(value)`: mapea variantes (`confirmado` -> `completada`, `cancelado` -> `cancelada`).
- `esEstadoValido(value)`: permite `pendiente/completada/cancelada`.
- `esFechaHoraActualOFutura(fecha, hora)`: evita crear/editar en pasado.
- `normalizarHoraParaDate(hora)`: asegura `HH:mm:ss` para comparaciones.
- `normalizarFechaParaDate(fecha)`: convierte fechas Date/ISO a `YYYY-MM-DD`.
- `validarSolapamientoCitas(db, userId, fecha, hora, citaIdExcluir, callback)`: evita doble reserva misma fecha/hora (excepto canceladas, y opcionalmente excluyendo la cita actual).
- `esCitaVencidaNoCancelada(cita)`: detecta cita pasada no cancelada/completada.
- `actualizarVencidasEnResultados(userId, citas, callback)`: marca vencidas como `completada` y devuelve resultados actualizados.
- `exports.getCitas(req, res)`: lista citas del usuario, auto-actualizando vencidas.
- `exports.getCitaId(req, res)`: devuelve una cita del usuario; si vencio, la actualiza a completada antes de responder.
- `crearCitaDelServicio(res, userId, fecha, hora, nota, servicio_id, profesional_id)`: helper interno que valida servicio/profesional, toma precio y realiza INSERT.
- `exports.crearCita(req, res)`: valida payload, valida solapamiento, delega en helper de creacion.
- `exports.modificarCita(req, res)`: valida id/payload/estado, valida no solapamiento (excluyendo su propia cita), actualiza registro.
- `exports.eliminarCita(req, res)`: valida propiedad de cita y elimina.

### `src/server.js` (raiz)
- Rol: archivo presente pero vacio.
- Elementos:
- No contiene codigo ni exports.

---

## FRONTEND

### `FRONTEND/src/index.html`
- Rol: HTML base de Angular.
- Fragmentos:
- `<head>` con metadatos y favicon.
- `<app-root>` como punto de montaje.

### `FRONTEND/src/main.ts`
- Rol: arranque cliente de Angular.
- Elementos:
- `bootstrapApplication(AppComponent, appConfig)`.
- `catch(...)`: log de error de arranque.

### `FRONTEND/src/main.server.ts`
- Rol: arranque para SSR.
- Elementos:
- `bootstrap`: funcion que arranca `AppComponent` con `config` server.
- `export default bootstrap`.

### `FRONTEND/src/styles.scss`
- Rol: sistema visual global (design tokens y utilidades).
- Fragmentos:
- `:root`: variables de color, tipografia, sombras, radios.
- Reglas globales para `html/body`, `box-sizing`, foco accesible.
- Estilos base de botones/campos (`.btn-*`, `.field-control`).
- Clases globales de titulos (`.auth-title`, `.section-title`, `.dashboard-title`).
- Clases globales de mensajes (`.message.error/.success`).

### `FRONTEND/src/app/app.component.ts`
- Rol: componente raiz.
- Elementos:
- `AppComponent`: standalone, importa `RouterOutlet`, sin logica interna.

### `FRONTEND/src/app/app.component.html`
- Rol: plantilla raiz.
- Fragmentos:
- `<router-outlet>` para pintar pagina segun ruta.

### `FRONTEND/src/app/app.component.scss`
- Rol: estilos locales del componente raiz.
- Fragmentos:
- Archivo vacio.

### `FRONTEND/src/app/app.config.ts`
- Rol: providers globales de Angular.
- Elementos:
- `provideRouter(routes)`.
- `provideClientHydration()`.
- `provideHttpClient(withFetch(), withInterceptors([authInterceptor]))`.

### `FRONTEND/src/app/app.config.server.ts`
- Rol: extension de config para SSR.
- Elementos:
- `serverConfig` con `provideServerRendering()`.
- `config = mergeApplicationConfig(appConfig, serverConfig)`.

### `FRONTEND/src/app/app.routes.ts`
- Rol: tabla de rutas de la SPA.
- Elementos:
- `login` -> `LoginComponent`.
- `register` -> `RegistroComponent`.
- `dashboard` -> `DashboardComponent` con `authGuard`.
- ruta vacia -> redirige a `login`.

### `FRONTEND/src/modelos/usuario.model.ts`
- Rol: tipos TS de auth/perfil.
- Elementos:
- `RegistroDeUsuario`, `RegistroRespuesta`, `LoginRespuesta`, `UsuarioPerfil`, `ActualizarPerfilPayload`.

### `FRONTEND/src/modelos/servicio.model.ts`
- Rol: tipos TS de catalogos.
- Elementos:
- `Servicio`, `Profesional`.

### `FRONTEND/src/modelos/cita.model.ts`
- Rol: tipos TS de citas.
- Elementos:
- `EstadoCita`.
- `Cita`.
- `CrearCitaPayload`.
- `CrearCitaRespuesta`.
- `ActualizarCitaPayload`.

### `FRONTEND/src/guards/auth.guard.ts`
- Rol: bloquear rutas sin sesion.
- Elementos:
- `authGuard`: si `estaSesionActiva()` devuelve true, permite; si no, navega a `login` y bloquea.

### `FRONTEND/src/interceptors/auth.interceptor.ts`
- Rol: agregar JWT a requests HTTP.
- Elementos:
- `authInterceptor(req, next)`:
- si no esta en browser (SSR), no toca request.
- lee token de `localStorage`.
- si hay token, clona request y agrega `Authorization: Bearer <token>`.

### `FRONTEND/src/servicios/auth/auth.service.ts`
- Rol: API de autenticacion/perfil y sesion local.
- Elementos:
- `login(email, contrasenia)`: POST login.
- `registro(datos)`: POST registro.
- `getPerfil()`: GET `/me`.
- `actualizarPerfil(datos)`: PUT `/me`.
- `guardarToken(token)`: guarda token en localStorage (solo browser).
- `obtenerToken()`: lee token (solo browser).
- `estaSesionActiva()`: true si existe token.
- `logout()`: elimina token.
- `borrarCuenta()`: DELETE `/me`.

### `FRONTEND/src/servicios/api/api.service.ts`
- Rol: API de citas, servicios y profesionales.
- Elementos:
- `getMitCitas()`: GET citas del usuario.
- `crearCita(payload)`: POST cita.
- `getServicios()`: GET catalogo servicios.
- `getProfesiones()`: GET catalogo profesionales.
- `actualizarCita(citaId, payload)`: PUT cita.
- `cancelarCita(cita)`: helper que llama actualizar con `estado: cancelada` y normaliza fecha/hora.
- `normalizarFecha(fecha)`: convierte Date/string a `YYYY-MM-DD`.
- `normalizarHora(hora)`: convierte `HH:mm` a `HH:mm:ss`.

### `FRONTEND/src/pages/login/login.component.ts`
- Rol: pagina de inicio de sesion.
- Elementos:
- `ngOnInit()`: sin logica funcional extra.
- `loginForm`: form reactivo (`email`, `contrasenia`) con validaciones.
- `onSubmit()`: valida form, llama `authService.login`, guarda token, limpia error y navega a dashboard; si falla, muestra error backend.

### `FRONTEND/src/pages/login/login.component.html`
- Rol: template del login.
- Fragmentos:
- formulario reactivo con email y contrasenia.
- mensajes de validacion por campo.
- boton submit deshabilitado si invalido.
- bloque de error backend.
- bloque `auth-switch` hacia registro.

### `FRONTEND/src/pages/login/login.component.scss`
- Rol: estilos de pantalla login.
- Fragmentos:
- layout centrado (`.login-page`).
- tarjeta/form.
- estilos de labels, inputs, errores, botones y bloque de cambio a registro.
- responsive para movil.

### `FRONTEND/src/pages/registro/registro.component.ts`
- Rol: pagina de registro.
- Elementos:
- `registroForm`: form reactivo con campos de usuario y validadores.
- `ngOnInit()`: actualmente sin redireccion activa (codigo comentado).
- `onSubmit()`: valida, crea payload, llama `authService.registro`, muestra exito/error y redirige a login en exito.

### `FRONTEND/src/pages/registro/registro.component.html`
- Rol: template del registro.
- Fragmentos:
- formulario con campos: nombre, apellidos, email, contrasenia, telefono, fecha_nacimiento, patologia.
- mensajes de validacion por campo.
- boton submit deshabilitado si invalido.
- mensajes de error/exito.
- enlace a login.

### `FRONTEND/src/pages/registro/registro.component.scss`
- Rol: estilos de pantalla registro.
- Fragmentos:
- layout centrado (`.registro-page`).
- tarjeta/form.
- estilos de campos, mensajes, botones, enlace y responsive.

### `FRONTEND/src/pages/dashboard/dashboard.component.ts`
- Rol: pagina principal del usuario (perfil + citas + modales).
- Elementos:
- `ngOnInit()`: lanza carga inicial de perfil, citas y catalogos.
- `cargarPerfil()`: trae perfil y guarda errores de perfil.
- `cargarCitas()`: trae historial de citas y guarda errores.
- `onEditarPerfil()`: abre form de edicion precargando datos.
- `onCancelarEdicion()`: cierra y limpia form de perfil.
- `onGuardarPerfil()`: valida y guarda cambios de perfil.
- `cargarCatalogos()`: carga servicios y profesionales.
- `resetNuevaCitaForm()`: limpia formulario de nueva cita.
- `onServicioCambia()`: autocompleta profesional segun servicio.
- `actualizarProfesionalSeleccionado()`: construye nombre mostrado del profesional.
- `guardarNuevaCita()`: valida y crea cita.
- `abrirModalEditarCita(cita)`: abre modal si la cita esta pendiente y carga valores.
- `cerrarModalEditarCita()`: cierra modal y limpia estado.
- `guardarEdicionCitaPendiente()`: valida y actualiza cita seleccionada.
- `cancelarCitaPendiente(cita)`: abre modal de confirmacion de cancelacion.
- `cerrarModalConfirmarCancelaCita()`: cierra modal de cancelacion.
- `confirmarCancelacionCita()`: ejecuta cancelacion via API.
- `normalizarEstado(estado)`: estandariza etiquetas de estado.
- `normalizarHora(hora)`: muestra hora en `HH:mm`.
- `obtenerFechaHoyIso()`: devuelve fecha minima para date input.
- `campoInvalido(campo)`: helper de errores de formulario.
- `abrirEliminarCuenta()`: abre primer modal de eliminacion.
- `cerrarEliminarCuenta()`: cierra modales y limpia estado de eliminacion.
- `confirmarPrimerPasoEliminar()`: pasa al segundo modal (texto ELIMINAR).
- `eliminarCuentaFinal()`: valida palabra y llama `borrarCuenta`; luego logout + redireccion.
- `onLogout()`: cierra sesion y vuelve a login.

### `FRONTEND/src/pages/dashboard/dashboard.component.html`
- Rol: estructura completa del panel.
- Fragmentos:
- seccion saludo.
- seccion informacion de cliente + formulario de edicion + modales de eliminar cuenta.
- seccion historial (componente hijo).
- seccion nueva cita (formulario).
- seccion recordatorios (componente hijo).
- modal de editar cita.
- modal de confirmar cancelacion.

### `FRONTEND/src/pages/dashboard/dashboard.component.scss`
- Rol: layout y estilos del dashboard y sus modales.
- Fragmentos:
- grid principal y tarjetas.
- estilos de formularios, campos y botones.
- estilos de mensajes y estados.
- estilos de bloque borrar cuenta.
- estilos de modal overlay/box.
- responsive para pantallas pequenas.

### `FRONTEND/src/componentes/filtro/filtro.component.ts`
- Rol: control de filtro por estado.
- Elementos:
- `EstadoFiltro`: union de estados permitidos.
- Inputs: `estadoSeleccionado`, `opciones`.
- Output: `estadoDeCambio`.
- `onCambioDeEstado(valor)`: emite nuevo estado.

### `FRONTEND/src/componentes/filtro/filtro.component.html`
- Rol: UI del filtro.
- Fragmentos:
- label descriptiva.
- select enlazado a valor actual y emision de cambios.

### `FRONTEND/src/componentes/filtro/filtro.component.scss`
- Rol: estilos del filtro.
- Fragmentos:
- layout host.
- estilos de label y select.
- foco visual del select.

### `FRONTEND/src/componentes/paginacion/paginacion.component.ts`
- Rol: control de pagina anterior/siguiente.
- Elementos:
- Inputs: `paginaActual`, `totalPaginas`.
- Output: `paginaCambiada`.
- `irAPaginaAnterior()`: emite paginaActual - 1 si procede.
- `irAPaginaSiguiente()`: emite paginaActual + 1 si procede.

### `FRONTEND/src/componentes/paginacion/paginacion.component.html`
- Rol: UI de paginacion.
- Fragmentos:
- boton anterior.
- texto `Pagina X de Y`.
- boton siguiente.

### `FRONTEND/src/componentes/paginacion/paginacion.component.scss`
- Rol: estilos de paginacion.
- Fragmentos:
- contenedor horizontal.
- tipografia del contador.
- boton principal y estado disabled.

### `FRONTEND/src/componentes/informacion-cliente/informacion-cliente.component.ts`
- Rol: tarjeta de datos del usuario.
- Elementos:
- Input requerido: `usuario`.
- Outputs: `editar`, `logout`.
- `onEditar()`: emite evento editar.
- `onLogout()`: emite evento logout.
- `formatearFecha(fecha)`: presenta fecha o fallback.

### `FRONTEND/src/componentes/informacion-cliente/informacion-cliente.component.html`
- Rol: template de info de cliente.
- Fragmentos:
- titulo de seccion.
- campos de datos personales.
- botones editar/logout.

### `FRONTEND/src/componentes/informacion-cliente/informacion-cliente.component.scss`
- Rol: estilos de tarjeta de usuario.
- Fragmentos:
- layout vertical.
- estilos de textos.
- bloque de acciones y botones.

### `FRONTEND/src/componentes/historial-de-citas/historial-de-citas.component.ts`
- Rol: historial con filtro, paginacion y acciones por cita pendiente.
- Elementos:
- Inputs: `citas`, `servicios`, `profesionales`.
- Outputs: `editarPendiente`, `cancelarPendiente`.
- estado de UI: `estadoSeleccionado`, `paginaActual`, `totalPaginas`, `citasFiltradas`, `citasPaginadas`.
- `normalizarEstado(valor)`: estandariza estado.
- `ngOnChanges(changes)`: recalcula vista cuando cambian inputs.
- `onEstadoCambiado(estado)`: aplica filtro y reinicia pagina.
- `onPaginaCambiada(nuevaPagina)`: cambia pagina.
- `actualizarVista()`: aplica filtro + calcula paginacion.
- `getNombreServicio(servicioId)`: resuelve nombre desde catalogo.
- `getNombreProfesional(profesionalId, servicioId?)`: resuelve nombre profesional (con fallback por servicio).
- `getClaseEstado(estado)`: devuelve clase CSS `estado-*`.
- `getEtiquetaEstado(estado)`: devuelve texto legible del estado.
- `formatearFecha(fechaIso)`: formato local de fecha.
- `formatearHora(hora)`: recorta a `HH:mm`.
- `esPendiente(estado)`: true si estado pendiente.
- `onEditar(cita)`: emite evento editar.
- `onCancelar(cita)`: emite evento cancelar.

### `FRONTEND/src/componentes/historial-de-citas/historial-de-citas.component.html`
- Rol: template del historial.
- Fragmentos:
- titulo.
- componente filtro.
- listado de citas con detalles.
- badge de estado con clase dinamica.
- botones editar/cancelar para pendientes.
- componente paginacion.
- mensaje de vacio por filtro.

### `FRONTEND/src/componentes/historial-de-citas/historial-de-citas.component.scss`
- Rol: estilos del historial.
- Fragmentos:
- layout de lista.
- tarjetas de cita.
- badges por estado.
- estilos de acciones pendiente.
- responsive.

### `FRONTEND/src/componentes/citas-pendientes/citas-pendientes.component.ts`
- Rol: recordatorio de citas pendientes proximas.
- Elementos:
- Inputs: `citas`, `servicios`.
- estado: `citasPendientesSemana`.
- `calcularCitasPendientesEnUnaSemana()`: filtra pendientes entre hoy y +7 dias, ordena por fecha.
- `getDiasRestantes(fechaCita)`: calcula dias restantes.
- `getNombreServicio(servicioId)`: resuelve nombre de servicio.
- `formatearFecha(fechaIso)`: formato local.
- `ngOnInit()`: inicializa cache.
- `ngOnChanges(changes)`: recalcula cache al cambiar inputs.

### `FRONTEND/src/componentes/citas-pendientes/citas-pendientes.component.html`
- Rol: template de recordatorios.
- Fragmentos:
- titulo de seccion.
- lista de citas proximas.
- etiqueta especial cuando la cita es hoy.
- mensaje de vacio.
- bloque resumen de totales.

### `FRONTEND/src/componentes/citas-pendientes/citas-pendientes.component.scss`
- Rol: estilos del bloque recordatorios.
- Fragmentos:
- tarjeta de recordatorios.
- listado y chips informativos.
- estilo `mensaje-hoy`.
- resumen inferior.
- responsive.

---

## Archivos de test (`*.spec.ts`)

### `FRONTEND/src/app/app.component.spec.ts`
- Rol: pruebas del componente raiz.
- Pruebas incluidas:
- `should create the app`: comprueba creacion.
- `should have the 'FRONTEND' title`: espera propiedad `title`.
- `should render title`: espera `h1` con texto `Hello, FRONTEND`.

### `FRONTEND/src/guards/auth.guard.spec.ts`
- Rol: prueba basica del guard.
- Pruebas incluidas:
- `should be created`: valida que la funcion guard existe.

### `FRONTEND/src/interceptors/auth.interceptor.spec.ts`
- Rol: prueba basica del interceptor.
- Pruebas incluidas:
- `should be created`: valida que la funcion interceptor existe.

### `FRONTEND/src/servicios/auth/auth.service.spec.ts`
- Rol: prueba basica del servicio auth.
- Pruebas incluidas:
- `should be created`: instancia del servicio.

### `FRONTEND/src/servicios/api/api.service.spec.ts`
- Rol: prueba basica del servicio api.
- Pruebas incluidas:
- `should be created`: instancia del servicio.

### `FRONTEND/src/componentes/citas-pendientes/citas-pendientes.component.spec.ts`
- Rol: prueba basica del componente.
- Pruebas incluidas:
- `should create`: instancia componente.

### `FRONTEND/src/componentes/historial-de-citas/historial-de-citas.component.spec.ts`
- Rol: prueba basica del componente.
- Pruebas incluidas:
- `should create`: instancia componente.

### `FRONTEND/src/componentes/filtro/filtro.component.spec.ts`
- Rol: prueba basica del componente.
- Pruebas incluidas:
- `should create`: instancia componente.

### `FRONTEND/src/componentes/informacion-cliente/informacion-cliente.component.spec.ts`
- Rol: prueba basica del componente.
- Pruebas incluidas:
- `should create`: instancia componente.

### `FRONTEND/src/componentes/paginacion/paginacion.component.spec.ts`
- Rol: prueba basica del componente.
- Pruebas incluidas:
- `should create`: instancia componente.

### `FRONTEND/src/pages/login/login.component.spec.ts`
- Rol: prueba basica de pagina login.
- Pruebas incluidas:
- `should create`: instancia componente.

### `FRONTEND/src/pages/dashboard/dashboard.component.spec.ts`
- Rol: prueba basica de pagina dashboard.
- Pruebas incluidas:
- `should create`: instancia componente.

### `FRONTEND/src/pages/registro/registro.component.spec.ts`
- Rol: prueba basica de pagina registro.
- Pruebas incluidas:
- `should create`: instancia componente.

---

## Nota rapida
- Este documento describe el estado actual del codigo.
- Si quieres, en un segundo archivo te puedo preparar una version para exposicion (mas visual) con flujo: login -> dashboard -> crear/editar/cancelar cita -> borrar cuenta.
