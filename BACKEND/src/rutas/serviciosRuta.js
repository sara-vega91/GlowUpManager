
const express = require('express');
const router = express.Router();
const connection = require('../config/database');


// GET servicios: devuelve la lista de servicios disponible
// La idea de esta ruta es poder utilizarla más tarde en el frontend

router.get('/', (req, res) => {
    const query = `
    SELECT * 
    FROM servicios
    ORDER BY nombre_servicio ASC`;

    connection.query(query, (err, resultados) => {
        if (err) return res.status(500).json({ message: 'Error interno del servidor' });
        res.json(resultados);
    });
});

module.exports = router;