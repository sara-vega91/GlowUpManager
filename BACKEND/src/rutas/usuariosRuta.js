
const express = require('express');
const router = express.Router();
const connection = require('../config/database');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const authMiddleware = require('../middleware/authMiddleware');

// Get de los usuarios
router.get('/', (req, res) => {
    connection.query('SELECT * FROM usuarios', (err, results) => {
        if (err) {
            return res.status(500).json({error: err.message});
        }
        res.json(results);
    });
});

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
        if (err) return res.status(500).json({ error: err.message });

        // Si no existe el email, credenciales inválidas
        if (results.length === 0) {
            return res.status(401).json({ message: 'Credenciales inválidas' });
        }

        const usuario = results[0];

        // 3. Comparamos contraseña enviada contra hash guardado en base de datos
        bcrypt.compare(contrasenia, usuario.contrasenia, (errorCompare, coincide) => {
            if (errorCompare) return res.status(500).json({ error: errorCompare.message });

            if (!coincide) {
                return res.status(401).json({ message: 'Credenciales inválidas' });
            }

            // 4. Creamos token con id de usuario para autenticación posterior
            const token = jwt.sign(
                { id: usuario.usuario_id },
                process.env.JWT_SECRET || 'secreto_dev',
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
        if (errExiste) return res.status(500).json({ error: errExiste.message });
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
                if (errInsert) return res.status(500).json({ error: errInsert.message });
                return res.status(201).json({
                    message: 'Usuario registrado correctamente',
                    usuarioId: resultado.insertId
                });
            }
        );
        } catch (error){
            return res.status(500).json({ error: error.message});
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
    WHERE usuario_id
    LIMIT 1
    `;

    connection.query(query, [userId], (err, results) => {
        if(err) return res.status(500).json({error: err.message});

        if(!results || results.length === 0){
            return res.status(404).json({message: 'Usuario no encontrado'});
        }

        return res.json(results[0]); //Perfil de usuario autenticado
    });
});

module.exports = router;