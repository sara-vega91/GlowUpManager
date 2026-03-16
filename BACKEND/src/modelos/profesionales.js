
/* Representa a un profesional que realiza servicios */

class Profesionales {
    constructor(
        id,
        nombre,
        apellido
    ){
        this.profesional_id = id;
        this.nombre = nombre;
        this.apellido = apellido;
    }
}

module.exports = Profesionales;