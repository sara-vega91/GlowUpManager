import { HttpInterceptorFn } from '@angular/common/http';


//El INTERCEPTOR añade el token JWT a las peticiones HTTP
export const authInterceptor: HttpInterceptorFn = (req, next) => {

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
