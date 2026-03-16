
/* Representa los servicios ofrecidos por el centro */

class Servicios {
    constructor( 
        id,
        nombre,
        duracion,
        precio,
        profesionalId
    ){
        this.servicio_id = id;
        this.nombre_servicio = nombre;
        this.duracion = duracion;
        this.precio = precio;
        this.profesionalId = profesionalId; 
    }
}

module.exports = Servicios;