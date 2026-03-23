import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { LoginRespuesta, RegistroDeUsuario, RegistroRespuesta } from '../../modelos/usuario.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  //Inyectamos el servicio de httpClient
  private readonly httpClient = inject(HttpClient);

  //Url base del backend
  private readonly API_URL = 'http://localhost:3000/usuarios';
  
  //Envía email y contraseña al backend para obtener el JWT
  login(email: string, contrasenia: string): Observable<LoginRespuesta>{
    return this.httpClient.post<LoginRespuesta>(`${this.API_URL}/login`, {
      email,
      contrasenia
  });
}

//Registro tipado con modelo de entrada y salid
registro(datos: RegistroDeUsuario): Observable<RegistroRespuesta>{
  return this.httpClient.post<RegistroRespuesta>(`${this.API_URL}/registro`, datos);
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
