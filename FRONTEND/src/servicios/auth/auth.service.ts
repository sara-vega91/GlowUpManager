import { HttpClient } from '@angular/common/http';
import { isPlatformBrowser } from '@angular/common';
import { inject, Injectable, PLATFORM_ID } from '@angular/core';
import { Observable } from 'rxjs';
import { ActualizarPerfilPayload, LoginRespuesta, RegistroDeUsuario, RegistroRespuesta, UsuarioPerfil} from '../../modelos/usuario.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  //Inyectamos el servicio de httpClient
  private readonly httpClient = inject(HttpClient);
  private readonly platformId = inject(PLATFORM_ID);

  //Url base del backend
  private readonly API_URL = 'http://localhost:3000/usuarios';
  
  //Envía email y contraseña al backend para obtener el JWT
  login(email: string, contrasenia: string): Observable<LoginRespuesta>{
    return this.httpClient.post<LoginRespuesta>(`${this.API_URL}/login`, {
      email,
      contrasenia
  });
}

//Registro de un usuario nuevo
registro(datos: RegistroDeUsuario): Observable<RegistroRespuesta>{
  return this.httpClient.post<RegistroRespuesta>(`${this.API_URL}/registro`, datos);
}

//Consigue el perfil del usuario autenticado(requiere token)
getPerfil(): Observable<UsuarioPerfil> {
  return this.httpClient.get<UsuarioPerfil>(`${this.API_URL}/me`);
}

//Actualizar el perfil del usuario
actualizarPerfil(datos: ActualizarPerfilPayload): Observable<UsuarioPerfil>{
  return this.httpClient.put<UsuarioPerfil>(`${this.API_URL}/me`, datos);
}

//Guarda el token en localStorage después del login
guardarToken(token: string): void{
  if (!isPlatformBrowser(this.platformId)) return;
  localStorage.setItem('token', token);
}

//Obtiene el token de localStorage
obtenerToken(): string | null{
  if (!isPlatformBrowser(this.platformId)) return null;
  return localStorage.getItem('token');
}

//Verifica si hay un token guardado (usuario logueado)
estaSesionActiva(): boolean{
  return !!this.obtenerToken();
}

//Elimina el token(desloguea al usuario)
logout(): void{
  if (!isPlatformBrowser(this.platformId)) return;
  localStorage.removeItem('token');
}

//Borrado de cuenta de usuario
borrarCuenta(): Observable<{message: string}> {
  return this.httpClient.delete<{message: string}>(`${this.API_URL}/me`);
}

}
