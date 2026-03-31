
//Representa los datos que se envían al backend para registrar usuario
export interface RegistroDeUsuario{
    nombre: string;
    apellidos: string;
    email: string;
    contrasenia: string;
    telefono: string;
    fecha_nacimiento?: string | null;
    patologia?: string | null;
}

//Respuesta tras hacer un registro
export interface RegistroRespuesta{
    message: string;
    usuarioId: number;
}

//Respuesta del backend tras hacer login
export interface LoginRespuesta{
    token: string;
    message: string;
}

export interface UsuarioPerfil{
    nombre: string;
    apellidos: string;
    email:string;
    telefono: string;
    fecha_nacimiento?: string | null;
    patologia?: string | null;
}

export interface ActualizarPerfilPayload{
    nombre: string;
    apellidos: string;
    email: string;
    telefono: string;
    fecha_nacimiento?: string | null;
    patologia?: string | null;
}