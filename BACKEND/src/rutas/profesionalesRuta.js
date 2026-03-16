
const express = require('express');
const router = express.Router();
const connection = require('../config/database');
const { connect } = require('./usuariosRuta');

//GET profesionales: devuelve una lista de profesionales para poder utilizarla luego en el frontend

router.get('/', (req, res) => {
    const query = `
    SELECT *
    FROM profesionales
    ORDER BY nombre ASC`;

    connection.query(query, (err, resultados) =>{
        if(err) return res.status(500).json({error: err.message});
        res.json(resultados);
    });
});

module.exports = router;