
/*
    PUNTO DE ENTRADA
        - Crea la app express
        - Carga rutas
        - Arranca el servidor
 */

const express = require("express");
const cors = require('cors');
const app = express();

require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
if (!process.env.JWT_SECRET) {
    console.error('Falta JWT_SECRET en BACKEND/.env (mira .env.example)');
    process.exit(1);
}
const connection = require('./config/database');
const usuariosRutas = require('./rutas/usuariosRuta');
const citasRutas = require('./rutas/citasRuta');
const serviciosRutas = require('./rutas/serviciosRuta');
const profesionalesRutas = require('./rutas/profesionalesRuta');

// CORS permite que el frontend (localhost:4200) pueda llamar al backend (localhost:3000)
// sin que el navegador bloquee la peticion por politica de origen cruzado.
app.use(cors({
    origin: 'http://localhost:4200',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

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


// Ruta raíz (DEBE ir al final para no capturar otras rutas)
app.get("/", (req, res) =>{
    res.send("GLOW UP DATES");
});


app.listen(3000, ()=>{
    console.log("Servidor funcionando en el puerto", 3000);
});