
/*
    PUNTO DE ENTRADA
        - Crea la app express
        - Carga rutas
        - Arranca el servidor
 */

const express = require("express");
const app = express();
const connection = require('./config/database');

app.get("/", (req, res) =>{
    res.send("GLOW UP MANAGER");
});

//Creamos una ruta de prueba
app.get('/test-db', (req,res) =>{
    connection.query('SELECT 1', (err, results) => {
        if(err){
            console.error('Error en la consulta: ', err);
            return res.status(500).json({error: 'Error en la base de datos' });
        }

        res.json({
            message: 'Conexión funcionando',
            result: results
        });
    });
});


app.listen(3000, ()=>{
    console.log("Servidor funcionando en el puerto", 3000);
});