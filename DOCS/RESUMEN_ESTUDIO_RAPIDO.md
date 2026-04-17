# Resumen rapido del proyecto

Este documento sirve para estudiar el proyecto de forma rapida y para explicarlo en una presentacion.

## 1. Idea general del proyecto
Es una aplicacion web para gestionar citas. El usuario puede:
- registrarse
- iniciar sesion
- ver su perfil
- crear citas
- editar citas pendientes
- cancelar citas
- borrar su cuenta

La aplicacion tiene dos partes:
- **Backend**: API con Node.js, Express y MySQL.
- **Frontend**: interfaz con Angular.

---

## 2. Flujo completo de uso

### Paso 1: Registro
El usuario rellena el formulario de registro.
- El frontend valida los datos.
- El backend comprueba que no exista ya ese email.
- La contrasenia se guarda hasheada.

### Paso 2: Login
El usuario entra con email y contrasenia.
- El backend valida credenciales.
- Si son correctas, devuelve un token JWT.
- El frontend guarda el token y entra al dashboard.

### Paso 3: Dashboard
Una vez dentro, el usuario puede:
- ver sus datos personales
- ver el historial de citas
- crear una nueva cita
- editar o cancelar citas pendientes
- ver recordatorios proximos
- borrar su cuenta

### Paso 4: Seguridad
- Las rutas importantes del backend usan JWT.
- Si no hay token, no se puede acceder al dashboard ni a las citas.
- El interceptor del frontend envia el token automaticamente.

---

## 3. Backend por archivos

### `BACKEND/src/server.js`
- Es el punto de entrada.
- Configura CORS, JSON y rutas.
- Arranca el servidor en el puerto 3000.

### `BACKEND/src/config/database.js`
- Crea la conexion con MySQL.
- Lee las variables del `.env`.

### `BACKEND/src/middleware/authMiddleware.js`
- Comprueba si el JWT existe y es valido.
- Si no lo es, devuelve error 401.

### `BACKEND/src/rutas/usuariosRuta.js`
- Login.
- Registro.
- Obtener perfil.
- Actualizar perfil.
- Borrar cuenta.

### `BACKEND/src/rutas/citasRuta.js`
- Ver citas.
- Ver cita concreta.
- Crear cita.
- Editar cita.
- Cancela una cita.

### `BACKEND/src/rutas/serviciosRuta.js`
- Devuelve la lista de servicios.

### `BACKEND/src/rutas/profesionalesRuta.js`
- Devuelve la lista de profesionales.

### `BACKEND/src/controladores/citas-controller.js`
- Contiene la logica mas importante de las citas.
- Valida fechas, horas, estados y solapamientos.
- Marca citas vencidas como completadas.
- Crea, modifica y elimina citas.

### `BACKEND/scripts/migrar-contrasenias.js`
- Sirve para convertir contrasenias antiguas en texto plano a hash bcrypt.

### Modelos del backend
- `usuarios.js`: representa un usuario.
- `servicios.js`: representa un servicio.
- `profesionales.js`: representa un profesional.
- `citas.js`: representa una cita.

---

## 4. Frontend por archivos

### Estructura general
- `main.ts`: arranque principal.
- `main.server.ts`: arranque para SSR.
- `app.routes.ts`: define las rutas.
- `app.config.ts`: configura providers globales.
- `app.config.server.ts`: configura SSR.
- `app.component.ts/html`: componente raiz.
- `styles.scss`: estilos globales y paleta general.

### Seguridad en frontend
- `auth.guard.ts`: protege el dashboard.
- `auth.interceptor.ts`: añade el token a las peticiones.

### Servicios
- `auth.service.ts`: login, registro, perfil, logout y borrar cuenta.
- `api.service.ts`: citas, servicios, profesionales y cancelacion de citas.

### Modelos
- `usuario.model.ts`: tipos de usuario y perfil.
- `servicio.model.ts`: tipos de servicio y profesional.
- `cita.model.ts`: tipos de citas y payloads.

---

## 5. Páginas del frontend

### `login.component.ts/html/scss`
- Muestra el formulario de acceso.
- Valida email y contrasenia.
- Si el login funciona, guarda el token y redirige al dashboard.

### `registro.component.ts/html/scss`
- Muestra el formulario de registro.
- Valida los campos.
- Si todo va bien, registra al usuario y vuelve al login.

### `dashboard.component.ts/html/scss`
Es la pagina principal.
- Carga el perfil del usuario.
- Carga las citas.
- Carga servicios y profesionales.
- Permite editar perfil.
- Permite crear citas.
- Permite editar citas pendientes.
- Permite cancelar citas pendientes.
- Permite borrar la cuenta.

---

## 6. Componentes del dashboard

### `informacion-cliente`
- Muestra nombre, email, telefono, fecha de nacimiento y patologia.
- Emite eventos para editar o salir.
- Cuando editas también permite borrar la cuenta de

### `historial-de-citas`
- Muestra todas las citas.
- Permite filtrar por estado.
- Tiene paginacion.
- Solo deja editar o cancelar si la cita esta pendiente.

### `citas-pendientes`
- Muestra recordatorios de las citas de los proximos 7 dias.
- Resalta las citas de hoy.

### `filtro`
- Permite elegir el estado de las citas.

### `paginacion`
- Permite ir a la pagina anterior o siguiente.

---

## 7. Lo mas importante para explicar en clase

Si te preguntan por el proyecto, lo mas importante es decir esto:

1. **El backend** controla la logica y la base de datos.
2. **El frontend** muestra la interfaz y manda peticiones al backend.
3. **El login** genera un token JWT.
4. **El guard** y el **interceptor** protegen la aplicacion.
5. **Las citas** tienen validaciones para evitar errores:
   - fecha invalida
   - hora invalida
   - citas en el pasado
   - citas solapadas
6. **El dashboard** centraliza toda la gestion del usuario.

---

## 8. Frase corta para resumen oral

> Es una aplicacion de gestion de citas con Angular en el frontend y Node/Express con MySQL en el backend, donde el usuario puede registrarse, iniciar sesion, gestionar su perfil y administrar sus citas de forma segura con JWT.
