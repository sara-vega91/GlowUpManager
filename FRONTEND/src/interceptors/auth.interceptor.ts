import { HttpInterceptorFn } from '@angular/common/http';
import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';


//El INTERCEPTOR añade el token JWT a las peticiones HTTP
export const authInterceptor: HttpInterceptorFn = (req, next) => {

  const platformId = inject(PLATFORM_ID);

  // En SSR/hidratacion no existe localStorage.
  if (!isPlatformBrowser(platformId)) {
    return next(req);
  }

  //Leemos el token guardado en LocalStorage
  const token = localStorage.getItem('token');

  //Si no hay token, enviamos la petición sin modificar
  if(!token){
  return next(req);
  }

  //Si hay token, clonamos la request y lo añadimos al encabezado
  const reqConToken = req. clone({
    setHeaders: {
      Authorization: `Bearer ${token}`
    }
  })

  //Continuamos la cadena con la request modificada
  return next(reqConToken);
};
