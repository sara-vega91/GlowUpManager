# API - Glow Up Manager

## Resumen
API REST para gestion de usuarios, citas, servicios y profesionales.

- Base URL local: `http://localhost:3000`
- Formato de datos: `application/json`
- Puerto backend: `3000`

## Autenticacion
Las rutas de `citas` y `usuarios/me` requieren JWT.

Header requerido:

```http
Authorization: Bearer <token>
```

Errores de auth posibles:

- `401 Token no proporcionado`
- `401 Formato de token invalido`
- `401 Token invalido o expirado`
- `401 Token sin identificar`

## Endpoints

### Health
#### `GET /`
Devuelve un texto simple para comprobar que el servidor responde.

Respuesta 200:

```text
GLOW UP MANAGER
```

---

### Usuarios
#### `GET /usuarios`
Obtiene todos los usuarios.

Respuesta 200:

```json
[
  {
    "usuario_id": 1,
    "nombre": "Ana",
    "apellidos": "Lopez",
    "email": "ana@mail.com"
  }
]
```

Error:

- `500 { "error": "..." }`

#### `POST /usuarios/registro`
Registra un usuario nuevo.

Body requerido:

```json
{
  "nombre": "Ana",
  "apellidos": "Lopez",
  "email": "ana@mail.com",
  "contrasenia": "123456",
  "telefono": "600123123",
  "fecha_nacimiento": "1998-03-20",
  "patologia": "ninguna"
}
```

Campos obligatorios:

- `nombre`
- `apellidos`
- `email`
- `contrasenia`

Respuestas:

- `201 { "message": "Usuario registrado correctamente", "usuarioId": <id> }`
- `400 { "message": "Faltan campos obligatorios" }`
- `409 { "message": "El email ya esta registrado" }`
- `500 { "error": "..." }`

#### `POST /usuarios/login`
Inicia sesion y devuelve token JWT.

Body requerido:

```json
{
  "email": "ana@mail.com",
  "contrasenia": "123456"
}
```

Respuestas:

- `200 { "message": "Login correcto", "token": "..." }`
- `400 { "message": "Falta email o contrasenia" }`
- `401 { "message": "Credenciales invalidas" }`
- `500 { "error": "..." }`

#### `GET /usuarios/me` (protegido con JWT)
Devuelve el perfil del usuario autenticado.

Respuesta 200:

```json
{
  "usuario_id": 1,
  "nombre": "Ana",
  "apellidos": "Lopez",
  "email": "ana@mail.com",
  "telefono": "600123123",
  "fecha_nacimiento": "1998-03-20",
  "patologia": "ninguna"
}
```

Respuestas:

- `404 { "message": "Usuario no encontrado" }`
- `401` errores de token
- `500 { "error": "..." }`

#### `PUT /usuarios/me` (protegido con JWT)
Actualiza el perfil del usuario autenticado.

Body requerido:

```json
{
  "nombre": "Ana",
  "apellidos": "Lopez",
  "email": "ana@mail.com",
  "telefono": "600123123",
  "fecha_nacimiento": "1998-03-20",
  "patologia": "ninguna"
}
```

Respuestas:

- `200` perfil actualizado
- `400` por validacion de campos o formato de fecha/email
- `404 { "message": "Usuario no encontrado" }`
- `409 { "message": "El email ya esta registrado por otro usuario" }`
- `401` errores de token
- `500 { "error": "..." }`

#### `DELETE /usuarios/me` (protegido con JWT)
Elimina la cuenta del usuario autenticado a nivel funcional.

Comportamiento actual:

- Cancela citas futuras en estado `pendiente` (pasan a `cancelada`).
- Anonimiza datos basicos del usuario para mantener trazabilidad historica.
- La operacion se ejecuta en transaccion (`rollback` si algo falla).

Respuesta 200:

```json
{
  "message": "Cuenta eliminada correctamente"
}
```

Respuestas:

- `404 { "message": "Usuario no encontrado" }`
- `401` errores de token
- `500 { "error": "..." }`

---

### Servicios
#### `GET /servicios`
Obtiene la lista de servicios ordenados por nombre.

Respuesta 200:

```json
[
  {
    "servicio_id": 1,
    "nombre_servicio": "Limpieza facial",
    "precio": 35.0,
    "profesional_id": 2
  }
]
```

Error:

- `500 { "error": "..." }`

---

### Profesionales
#### `GET /profesionales`
Obtiene la lista de profesionales ordenados por nombre.

Respuesta 200:

```json
[
  {
    "profesional_id": 2,
    "nombre": "Maria"
  }
]
```

Error:

- `500 { "error": "..." }`

---

### Citas (protegido con JWT)
Todas las rutas de este bloque requieren `Authorization: Bearer <token>`.

#### `GET /citas`
#### `GET /citas/my`
Devuelve las citas del usuario autenticado.

Respuesta 200:

```json
[
  {
    "cita_id": 10,
    "usuario_id": 1,
    "fecha": "2026-04-10",
    "hora": "10:30:00",
    "nota": "Primera visita",
    "servicio_id": 1,
    "profesional_id": 2,
    "estado": "pendiente",
    "precio": 35
  }
]
```

Errores:

- `401` errores de token
- `500` error DB

#### `GET /citas/:id`
Devuelve una cita concreta del usuario autenticado.

Respuestas:

- `200` cita
- `400 { "message": "Id de cita invalido" }`
- `404 { "message": "Cita no encontrada" }`
- `401` errores de token
- `500` error DB

#### `POST /citas`
Crea una cita nueva.

Body requerido:

```json
{
  "fecha": "2026-04-10",
  "hora": "10:30",
  "nota": "Primera visita",
  "servicio_id": 1,
  "profesional_id": 2
}
```

Validaciones de negocio:

- Fecha formato `YYYY-MM-DD`
- Hora formato `HH:mm` o `HH:mm:ss`
- Fecha/hora no puede ser pasada
- `servicio_id` y `profesional_id` deben ser numeros positivos
- El `profesional_id` enviado debe coincidir con el profesional del servicio
- El precio se toma desde tabla `servicios` (no desde cliente)

Respuestas:

- `201 { "message": "Cita creada correctamente", "citaId": <id> }`
- `400` por validaciones (campos, fecha, hora, ids, servicio inexistente o profesional no valido para el servicio)
- `401` errores de token
- `500` error DB

#### `PUT /citas/:id`
Actualiza una cita existente del usuario autenticado.

Body requerido (todos los campos):

```json
{
  "fecha": "2026-04-15",
  "hora": "12:00",
  "nota": "Cambio de hora",
  "estado": "pendiente"
}
```

Estados permitidos:

- `pendiente`
- `completada`
- `cancelada`

Tambien normaliza:

- `confirmada` / `confirmado` -> `completada`
- `cancelado` -> `cancelada`

Respuestas:

- `200 { "message": "Cita actualizada" }`
- `400` por validaciones (id, campos, fecha, hora, estado o fecha pasada)
- `404 { "message": "Cita no encontrada" }`
- `401` errores de token
- `500 { "message": "Error al actualizar la cita" }`

#### `DELETE /citas/:id`
Elimina una cita del usuario autenticado.

Respuestas:

- `200 { "message": "Cita eliminada correctamente" }`
- `400 { "message": "Id de cita invalido" }`
- `403 { "message": "No puedes eliminar una cita de otro usuario" }`
- `404 { "message": "Cita no encontrada" }`
- `401` errores de token
- `500` error DB

## Flujo recomendado para frontend
1. Registrar usuario (`POST /usuarios/registro`) o login (`POST /usuarios/login`).
2. Guardar token JWT.
3. Enviar token en `Authorization` para todas las rutas `citas`.
4. Cargar catalogos publicos con `GET /servicios` y `GET /profesionales`.
5. Crear/editar/eliminar citas con rutas protegidas.

## Notas para pruebas
- Si `req.body` llega vacio, revisar header `Content-Type: application/json`.
- Si aparece `401`, revisar formato exacto `Bearer <token>`.
- El backend usa `JWT_SECRET` desde entorno o fallback `secreto_dev`.
