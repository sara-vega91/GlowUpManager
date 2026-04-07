import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ActualizarCitaPayload, Cita, CrearCitaPayload } from '../../modelos/cita.model';
import { Profesional, Servicio } from '../../modelos/servicio.model';

@Injectable({
  providedIn: 'root'
})
export class ApiService {

  //Inyectamos httpClient
  private readonly httpClient = inject(HttpClient);

  private readonly API_URL = 'http://localhost:3000/citas';
  private readonly SERVICIOS_URL = 'http://localhost:3000/servicios';
  private readonly PROFESIONALES_URL = 'http://localhost:3000/profesionales';

  //Obtiene todas las citas del usuario autenticado
  getMitCitas(): Observable<Cita[]>{
    return this.httpClient.get<Cita[]>(this.API_URL);
  }

  //Crea una cita nueva para el usuario
  crearCita(payload: CrearCitaPayload): Observable<CrearCitaPayload>{
    return this.httpClient.post<CrearCitaPayload>(this.API_URL, payload);
  }

  //Catálogo de servicios
  getServicios(): Observable<Servicio[]>{
    return this.httpClient.get<Servicio[]>(this.SERVICIOS_URL);
  }

  //Catálogo de profesionales
  getProfesiones(): Observable<Profesional[]>{
    return this.httpClient.get<Profesional[]>(this.PROFESIONALES_URL);
  }

  //Actualiza una cita
  actualizarCita(citaId: number, payload: ActualizarCitaPayload): Observable<{ message: string}>{
    return this.httpClient.put<{message: string}>(`${this.API_URL}/${citaId}`, payload);
  }

  //Cancela cita (cambio de estado a cancelado)
  cancelarCita(cita: Cita): Observable<{message: string}>{
    return this.actualizarCita(cita.cita_id, {
      fecha: this.normalizarFecha(cita.fecha),
      hora: this.normalizarHora(cita.hora),
      nota: cita.nota ?? null,
      estado: 'cancelada',
      servicio_id: cita.servicio_id
    });
  }

  //Helper para normalizar fecha a YYYY-MM-DD
  private normalizarFecha(fecha: any): string{
    // Si es Date object, convertir a YYYY-MM-DD
    if(fecha instanceof Date){
      const anio = fecha.getFullYear();
      const mes = String(fecha.getMonth() + 1).padStart(2, '0');
      const dia = String(fecha.getDate()).padStart(2, '0');
      return `${anio}-${mes}-${dia}`;
    }
    // Si es string, verificar que está en formato YYYY-MM-DD
    const valor = String(fecha || '').trim();
    if(/^\d{4}-\d{2}-\d{2}/.test(valor)){
      return valor.slice(0, 10); // Devolver solo la parte de fecha
    }
    return valor;
  }

  //Helper para que el backend reciba la hora en HH:mm:ss
  private normalizarHora(hora: string): string{
    const valor = String(hora || '').trim();
    if(!valor) return valor;
    // Si viene en HH:mm, agregar :00 al final
    if(valor.length === 5) return `${valor}:00`;
    return valor;
  }

}
