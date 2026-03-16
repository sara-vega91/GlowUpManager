//Define las rutas relacionadas con citas

const express = require('express');
const router = express.Router();
const citasControlador = require('../controladores/citas-controller');
const authMiddleware = require('../middleware/authMiddleware');

//protege todas las rutas
router.use(authMiddleware); 

// Ver todas mis citas (solo del usuario autenticado)
router.get('/', citasControlador.getCitas);
router.get('/my', citasControlador.getCitas);

// Ver una cita concreta por su id
router.get('/:id', citasControlador.getCitaId);

// Crear una cita nueva
router.post('/', citasControlador.crearCita);

// Modificar una cita existente por id
router.put('/:id', citasControlador.modificarCita);

// Eliminar una cita por id
router.delete('/:id', citasControlador.eliminarCita);

module.exports = router;