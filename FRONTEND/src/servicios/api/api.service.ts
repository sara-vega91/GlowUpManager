import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Cita, CrearCitaPayload } from '../../modelos/cita.model';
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


}
