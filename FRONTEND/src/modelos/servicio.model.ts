
//Modelo de servicios
export interface Servicio{
    servicio_id: number;
    nombre_servicio: string;
    duracion: string;
    precio: number;
    profesional_id: number;
}

//Modelo de profesional
export interface Profesional{
    profesional_id: number;
    nombre: string;
    apellido?: string;
    apellidos?: string;
}