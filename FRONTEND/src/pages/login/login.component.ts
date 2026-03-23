import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../servicios/auth/auth.service';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink
],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent implements OnInit{
  ngOnInit(): void {
    this.loginForm;
  }

  //Inyectamos los servicios que vamos a utilizar
  private readonly fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);

  errorMensaje = '';
  loginForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    contrasenia: ['', [Validators.required, Validators.minLength(4)]]
  });

  //Ejecutamos este método al enviar el formulario
  onSubmit(): void{
    if(this.loginForm.invalid){
      //Si el formulario es inválido, marcamos todo como tocado para mostrar errores
      this.loginForm.markAllAsTouched();
      return;
    }

    //Obtenemos los valores del formulario
    const email = this.loginForm.value.email ?? '';
    const contrasenia = this.loginForm.value.contrasenia ?? '';
    
    //Llamamos al backend para iniciar sesión
    this.authService.login(email, contrasenia).subscribe({
      //Si el login es correcto
      next: (res) => {
        //Guardamos el token JWT
        this.authService.guardarToken(res.token);
        

        //Limpiamos el error anterior (si lo hubiera)
        this.errorMensaje = '';

        //Redigirimos al dashboard
        this.router.navigate(['/dashboard']);
      },

      //si falla el login
      error: (err) => {
        //Mostramos mensaje del backend o uno genérico
        this.errorMensaje = err?.error?.message || 'No se pudo iniciar sesión';
      }
    });
  }

  
  

}
