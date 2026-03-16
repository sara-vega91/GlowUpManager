/* Representa un cliente de la aplicación */

class Usuario {
    constructor(
        id,
        nombre,
        apellido,
        email,
        contrasenia,
        telefono,
        fechaNacimiento,
        patologia
    ){
        this.usuario_id = id;
        this.nombre = nombre;
        this.apellido = apellido;
        this.email = email;
        this.contrasenia = contrasenia;
        this.telefono = telefono;
        this.fechaNacimiento = fechaNacimiento;
        this.patologia = patologia;
    }
}

module.exports = Usuario;