# GlowUp Manager

Aplicación web para gestionar las citas de un centro de estética. Proyecto Integrado del ciclo de Desarrollo de Aplicaciones Web (DAW).

## Qué permite hacer

- Registrarse e iniciar sesión.
- Consultar y editar los datos personales.
- Reservar, consultar, editar y cancelar citas.
- Eliminar la cuenta.

## Capturas

Con datos ficticios de ejemplo.

![Inicio de sesión](DOCS/capturas/login.png)

![Panel de citas](DOCS/capturas/panel.png)

## Tecnologías

| Parte | Tecnologías |
| --- | --- |
| Frontend | Angular 17, TypeScript, SCSS |
| Backend | Node.js, Express 5 |
| Base de datos | MySQL |
| Seguridad | Contraseñas cifradas con bcrypt y sesión con JWT |

## Estructura

```
BACKEND/   API REST
FRONTEND/  Aplicación Angular
DOCS/      API, modelo de datos y casos de uso
```

## Cómo arrancarlo

Necesitas Node.js y MySQL.

1. Crea la base de datos con sus tablas y datos de ejemplo:

   ```bash
   mysql -u root -p < BACKEND/sql/schema.sql
   ```
2. Copia `BACKEND/.env.example` como `BACKEND/.env` y pon tus datos de MySQL y una clave para `JWT_SECRET`.
3. Arranca el backend (puerto 3000):

   ```bash
   cd BACKEND
   npm install
   npm start
   ```

4. En otra terminal, arranca el frontend y abre http://localhost:4200:

   ```bash
   cd FRONTEND
   npm install
   npm start
   ```

## Documentación

- [Rutas de la API](DOCS/API.md)
- [Modelo entidad-relación](DOCS/Relaci%C3%B3n%20ER.png)
- [Casos de uso](DOCS/diagrama%20casos%20de%20uso.png)
