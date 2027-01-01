

/* CONEXIÓN DEL BACKEND A LA BASE DE DATOS DE MYSQL */

const mysql = require('mysql2');
const path = require('path');

require('dotenv').config({ path: path.join(__dirname, '../../.env') });

/* Introducimos los datos de la bd en una variable de entorno que añadiremos a .gitignore, para que no sean visibles 
y no se suban al repositorio */
const connection= mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    dateStrings: true // las fechas llegan como AAAA-MM-DD, sin cambios de zona horaria
});

connection.connect((err) => {
    if(err){
        console.error('Error de conexión:', err);
        return;
    }
    console.log('Conectado a MySQL');
});

module.exports = connection;