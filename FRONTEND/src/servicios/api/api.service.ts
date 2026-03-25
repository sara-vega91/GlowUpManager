import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Cita } from '../../modelos/cita.model';

@Injectable({
  providedIn: 'root'
})
export class ApiService {

  //Inyectamos httpClient
  private readonly httpClient = inject(HttpClient);

  private readonly API_URL = 'http://localhost:3000/citas';

  //Obtiene todas las citas del usuario autenticado
  getMitCitas(): Observable<Cita[]>{
    return this.httpClient.get<Cita[]>(this.API_URL);
  }
}
