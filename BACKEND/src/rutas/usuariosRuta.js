
const express = require('express');
const router = express.Router();
const connection = require('../config/database');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const authMiddleware = require('../middleware/authMiddleware');

                            // LOGIN
// Valida email+contraseña y devuelve un JWT para rutas protegidas
router.post('/login', (req, res) => {
    const { email, contrasenia } = req.body;

    // 1. Validación básica 
    if (!email || !contrasenia) {
        return res.status(400).json({ message: 'Falta email o contraseña' });
    }

    // 2. Buscamos usuario por email
    const query = 'SELECT usuario_id, email, contrasenia FROM usuarios WHERE email = ? LIMIT 1';

    connection.query(query, [email], (err, results) => {
        if (err) return res.status(500).json({ message: 'Error interno del servidor' });

        // Si no existe el email, credenciales inválidas
        if (results.length === 0) {
            return res.status(401).json({ message: 'Credenciales inválidas' });
        }

        const usuario = results[0];

        // 3. Comparamos contraseña enviada contra hash guardado en base de datos
        bcrypt.compare(contrasenia, usuario.contrasenia, (errorCompare, coincide) => {
            if (errorCompare) return res.status(500).json({ message: 'Error interno del servidor' });

            if (!coincide) {
                return res.status(401).json({ message: 'Credenciales inválidas' });
            }

            // 4. Creamos token con id de usuario para autenticación posterior
            const token = jwt.sign(
                { id: usuario.usuario_id },
                process.env.JWT_SECRET,
                { expiresIn: '1d' }
            );

            // 5. Devolvemos token al frontend
            return res.json({
                message: 'Login correcto',
                token
            });
        });
    });
});
                                // REGISTRO
// Crea usuario nuevo guardando la contraseña como hash
router.post('/registro', (req, res) => {
    const { nombre, apellidos, email, contrasenia, telefono, fecha_nacimiento, patologia  } = req.body;

    // 1. Validación básica
    if (!nombre || !apellidos || !email || !contrasenia || !telefono) {
        return res.status(400).json({ message: 'Faltan campos obligatorios' });
    }

    // 2. Revisamos si el email ya existe
    const queryExiste = 'SELECT usuario_id FROM usuarios WHERE email = ? LIMIT 1';

    connection.query(queryExiste, [email], async (errExiste, resultadosExiste) => {
        if (errExiste) return res.status(500).json({ message: 'Error interno del servidor' });
        if (resultadosExiste.length > 0) {
            return res.status(409).json({ message: 'El email ya está registrado' });
        }

        // 3. Generamos hash de la contraseña antes de guardar
        try{
            const contraseniaHash = await bcrypt.hash(contrasenia, 10);

            const queryInsert = `
                INSERT INTO usuarios 
                    (nombre, apellidos, email, contrasenia, telefono, fecha_nacimiento, patologia)
                VALUES (?, ?, ?, ?, ?, ?, ?)
            `;

            connection.query(queryInsert, 
                [nombre, apellidos, email, contraseniaHash, telefono, fecha_nacimiento || null, patologia || null], 
                (errInsert, resultado) => {
                if (errInsert) return res.status(500).json({ message: 'Error interno del servidor' });
                return res.status(201).json({
                    message: 'Usuario registrado correctamente',
                    usuarioId: resultado.insertId
                });
            }
        );
        } catch (error){
            return res.status(500).json({ message: 'Error interno del servidor' });
        }
    });
})

                            //PERFIL DE USUARIO AUTENTICADO
//Devuelve solo los datos del usuario que viene en el token
router.get('/me', authMiddleware, (req, res) => {
    const userId = req.user.id; // El id sale del JWT validado por authMiddleware

    const query = `
    SELECT usuario_id, nombre, apellidos, email, telefono, fecha_nacimiento, patologia
    FROM  usuarios
    WHERE usuario_id = ?
    LIMIT 1
    `;

    connection.query(query, [userId], (err, results) => {
        if(err) return res.status(500).json({ message: 'Error interno del servidor' });

        if(!results || results.length === 0){
            return res.status(404).json({message: 'Usuario no encontrado'});
        }

        return res.json(results[0]); //Perfil de usuario autenticado
    });
});


                            // ACTUALIZAR PERFIL DE USUARIO LOGUEADO    
router.put('/me', authMiddleware, (req, res) => {
    const userId = req.user.id;
    const { nombre, apellidos, email, telefono, fecha_nacimiento, patologia } = req.body || {};

    const nombreLimpio = String(nombre || '').trim();
    const apellidosLimpio = String(apellidos || '').trim();
    const emailLimpio = String(email || '').trim().toLowerCase();
    const telefonoLimpio = String(telefono || '').trim();
    const patologiaLimpia = String(patologia || '').trim() || null;

    const normalizarFechaNacimiento = (valor) => {
        if (!valor) return null;

        if (valor instanceof Date && !Number.isNaN(valor.getTime())) {
            return valor.toISOString().slice(0, 10);
        }

        const texto = String(valor).trim();
        if (!texto) return null;

        // Si ya viene en formato YYYY-MM-DD lo aceptamos directamente.
        if (/^\d{4}-\d{2}-\d{2}$/.test(texto)) {
            return texto;
        }

        // Si viene en formato ISO u otro parseable, lo convertimos a YYYY-MM-DD.
        const fecha = new Date(texto);
        if (!Number.isNaN(fecha.getTime())) {
            return fecha.toISOString().slice(0, 10);
        }

        return '__INVALID_DATE__';
    };

    const fechaNacimientoNormalizada = normalizarFechaNacimiento(fecha_nacimiento);

    // 1. Validación de campos obligatorios
    if (!nombreLimpio || !apellidosLimpio || !emailLimpio || !telefonoLimpio) {
        return res.status(400).json({ message: 'Faltan campos obligatorios' });
    }

    // Validación simple de email para evitar errores de BD por formatos extraños.
    if (!/^\S+@\S+\.\S+$/.test(emailLimpio)) {
        return res.status(400).json({ message: 'Email inválido' });
    }

    if (fechaNacimientoNormalizada === '__INVALID_DATE__') {
        return res.status(400).json({ message: 'Formato de fecha_nacimiento inválido' });
    }

    // 2. Verificamos que el email no pertenezca a otro usuario
    const queryEmailDuplicado = `
        SELECT usuario_id
        FROM usuarios
        WHERE email = ? AND usuario_id <> ?
        LIMIT 1
    `;

    connection.query(queryEmailDuplicado, [emailLimpio, userId], (errEmail, emailResults) => {
        if (errEmail) return res.status(500).json({ message: 'Error interno del servidor' });

        if (emailResults.length > 0) {
            return res.status(409).json({ message: 'El email ya está registrado por otro usuario' });
        }

        // 3. Actualizamos los datos del usuario autenticado
        const queryUpdate = `
            UPDATE usuarios
            SET nombre = ?, apellidos = ?, email = ?, telefono = ?, fecha_nacimiento = ?, patologia = ?
            WHERE usuario_id = ?
        `;

        connection.query(
            queryUpdate,
            [
                nombreLimpio,
                apellidosLimpio,
                emailLimpio,
                telefonoLimpio,
                fechaNacimientoNormalizada,
                patologiaLimpia,
                userId
            ],
            (errUpdate) => {
                if (errUpdate) return res.status(500).json({ message: 'Error interno del servidor' });

                // 4. Devolvemos el perfil actualizado para refrescar el frontend
                const queryPerfil = `
                    SELECT usuario_id, nombre, apellidos, email, telefono, fecha_nacimiento, patologia
                    FROM usuarios
                    WHERE usuario_id = ?
                    LIMIT 1
                `;

                connection.query(queryPerfil, [userId], (errPerfil, results) => {
                    if (errPerfil) return res.status(500).json({ message: 'Error interno del servidor' });

                    if (!results || results.length === 0) {
                        return res.status(404).json({ message: 'Usuario no encontrado' });
                    }

                    return res.json(results[0]);
                });
            }
        );
    });
});


                        //BORRAR CUENTA DE USUARIO
router.delete('/me', authMiddleware, (req, res) => {
    const userId = req.user.id;

    connection.beginTransaction((err) => {
        if (err) return res.status(500).json({ message: 'Error interno del servidor' });

        // 1. Cancelar citas futuras pendientes
        const queryCancelarCitas = `
            UPDATE citas
            SET estado = 'cancelada'
            WHERE usuario_id = ?
              AND estado = 'pendiente'
              AND (
                fecha > CURDATE()
                OR (
                  fecha = CURDATE()
                  AND TIME(
                    CASE
                      WHEN CHAR_LENGTH(TRIM(hora)) = 5 THEN CONCAT(TRIM(hora), ':00')
                      ELSE TRIM(hora)
                    END
                  ) >= CURRENT_TIME()
                )
              )
        `;

        connection.query(queryCancelarCitas, [userId], (errCitas) => {
            if (errCitas) {
                return connection.rollback(() => {
                    res.status(500).json({ message: 'Error interno del servidor' });
                });
            }

            // Las notas de sus citas también pueden contener datos personales
            connection.query('UPDATE citas SET nota = NULL WHERE usuario_id = ?', [userId], (errNotas) => {
            if (errNotas) {
                return connection.rollback(() => {
                    res.status(500).json({ message: 'Error interno del servidor' });
                });
            }

            // 2. Anonimizar usuario para conservar trazabilidad sin permitir acceso con su email original
            const queryAnonimizarUsuario = `
                UPDATE usuarios
                SET
                    nombre = 'Usuario',
                    apellidos = 'eliminado',
                    email = CONCAT('eliminado+', usuario_id, '@deleted.local'),
                    contrasenia = '',
                    telefono = '',
                    fecha_nacimiento = NULL,
                    patologia = NULL
                WHERE usuario_id = ?
            `;

            connection.query(queryAnonimizarUsuario, [userId], (errUsuario, resultUsuario) => {
                if (errUsuario) {
                    return connection.rollback(() => {
                        res.status(500).json({ message: 'Error interno del servidor' });
                    });
                }

                if (!resultUsuario || resultUsuario.affectedRows === 0) {
                    return connection.rollback(() => {
                        res.status(404).json({ message: 'Usuario no encontrado' });
                    });
                }

                connection.commit((errCommit) => {
                    if (errCommit) {
                        return connection.rollback(() => {
                            res.status(500).json({ message: 'Error interno del servidor' });
                        });
                    }

                    return res.json({
                        message: 'Cuenta eliminada correctamente'
                    });
                });
            });
            });
        });
    });
});

module.exports = router;