import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../servicios/auth/auth.service';
import { inject } from '@angular/core';


// Guard: permite entrar en el dashboard solo si hay una sesión activa
export const authGuard: CanActivateFn = () => {

  //Inyectamos los servicios dentro del guard funcional
  const authService = inject(AuthService);
  const router = inject(Router);

  //Si existe token, dejamos pasar
  if(authService.estaSesionActiva()){
    return true;  
  }

  //Si no hay token, redirigimos a login y bloqueamos la ruta
  router.navigate(['login']);
  return false;
  
};
