
/*
    PUNTO DE ENTRADA
        - Crea la app express
        - Carga rutas
        - Arranca el servidor
 */

const express = require("express");
const app = express();
const connection = require('./config/database');
const usuariosRutas = require('./rutas/usuariosRuta');
const citasRutas = require('./rutas/citasRuta');
const serviciosRutas = require('./rutas/serviciosRuta');
const profesionalesRutas = require('./rutas/profesionalesRuta');
const { swaggerUi, swaggerSpec } = require('./config/swagger');

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rutas de usuarios: registro/login/perfil
app.use('/usuarios', usuariosRutas);

// Rutas de citas: ver, crear, editar, borrar
app.use('/citas', citasRutas);

// Rutas para obtener lista de servicios
app.use('/servicios', serviciosRutas);

// Rutas para obtener lista de profesionales
app.use('/profesionales', profesionalesRutas);

// Documentacion Swagger
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.get('/openapi.json', (req, res) => {
    res.setHeader('Content-Type', 'application/json');
    res.send(swaggerSpec);
});

// Ruta raíz (DEBE ir al final para no capturar otras rutas)
app.get("/", (req, res) =>{
    res.send("GLOW UP MANAGER");
});


app.listen(3000, ()=>{
    console.log("Servidor funcionando en el puerto", 3000);
});