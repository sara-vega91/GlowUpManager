
// Middleware de autenticación con JWT
// Objetivo: verificar que el cliente envía un token válido antes de entrar a rutas protegidas

const jwt = require('jsonwebtoken');

const authMiddleware = (req, res, next) => {
    /* 1. Leemos la cabecera Authorization.
        Esperamos este formato: "Bearer TU_TOKEN" */
    const authHeader = req.headers.authorization;

    if (!authHeader){
        return res.status(401).json({message: 'Token no proporcionado'})
    }

    /* 2. Separamos el texto "Bearer" del token real. */
    const partes = authHeader.split(' ');
    const esquema = partes[0];
    const token = partes[1];

    // Validamos formato básico
    if(esquema !== 'Bearer' || !token){
        return res.status(401).json({ message: 'Formato de token inválido'})
    }
    try{
        /* 3. Verificamos el token con la clave secreta.
            Usa una variable de entorno en producción.*/
        const payload = jwt.verify(token, process.env.JWT_SECRET || 'secreto_dev' );

        /* 4. Guardamos el usuario en req.user para usarlo en controladores */
        req.user = {
            id: payload.id  || payload.userId
        };

        // Si no trae id, también lo trataremos como inválido
        if(!req.user.id){
            return res.status(401).json({message: ' Token sin identificar'})
        }

        /* 5. Continuamos hacia la ruta/controlador */
        next();
    }catch (err) {
        return res.status(401).json({ message: 'Token inválido o expirado'})
    }
};

module.exports = authMiddleware;