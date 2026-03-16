
/* Representa unan cita reservada por un cliente */

class Citas{
    constructor(
        id,
        usuarioId,
        fecha,
        hora,
        nota,
        servicioId,
        profesionalId,
        estado,
        precio
    ){
        this.cita_id = id;
        this.usuario_id = usuarioId;
        this.servicio_id = servicioId;
        this.profesional_id = profesionalId;
        this.fecha = fecha;
        this.hora = hora;
        this.nota = nota;
        this.estado = estado;
        this.precio = precio;
    }
}

module.exports = Citas;