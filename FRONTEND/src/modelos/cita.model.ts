
export type EstadoCita = 'pendiente' | 'completada' | 'cancelada';

//Estructura de cita que devuelve el backend
export interface Cita {
    cita_id: number;
    usuario_id: number;
    fecha: string;
    hora: string;
    nota: string | null;
    servicio_id: number;
    profesional_id: number | null;
    estado: EstadoCita;
    precio: number;
}

export interface CrearCitaPayload{
    fecha: string;
    hora: string;
    nota: string | null;
    servicio_id: number;
    profesional_id: number;
}

//Respuesta de creación
export interface CrearCitaRespuesta{
    message: string;
    citaId: number;
}

//Actualizar una cita
export interface ActualizarCitaPayload{
    fecha: string;
    hora: string;
    nota: string | null;
    estado: EstadoCita;
    servicio_id?: number;
}