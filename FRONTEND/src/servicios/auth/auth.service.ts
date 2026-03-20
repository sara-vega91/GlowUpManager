import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  //Inyectamos el servicio de httpClient
  private readonly httpClient = inject(HttpClient);

  //Url base del backend
  private readonly API_URL = 'http://localhost:3000/usuarios';
  
  //Envía email y contraseña al backend para obtener el JWT
  login(email: string, contrasenia: string): Observable<{token: string, message:string}>{
    return this.httpClient.post<{token: string, message: string}>(`${this.API_URL}/login`, {
      email,
      contrasenia
  });
}

//Guarda el token en localStorage después del login
guardarToken(token: string): void{
  localStorage.setItem('token', token);
}

//Obtiene el token de localStorage
obtenerToken(): string | null{
  return localStorage.getItem('token');
}

//Verifica si hay un token guardado (usuario logueado)
estaSesionActiva(): boolean{
  return !!this.obtenerToken();
}

//Elimina el token(desloguea al usuario)
logout(): void{
  localStorage.removeItem('token');
}

}
