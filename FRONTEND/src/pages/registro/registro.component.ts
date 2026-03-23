import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../servicios/auth/auth.service';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-registro',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './registro.component.html',
  styleUrl: './registro.component.scss'
})
export class RegistroComponent implements OnInit {
    
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  errorMensaje = '';
  exitoMensaje = '';

  //Formulario
  registroForm = this.fb.group({
    nombre: ['', [Validators.required, Validators.minLength(2)]],
    apellidos: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    contrasenia:['', [Validators.required, Validators.minLength(4)]],
    telefono:['', [Validators.required]],
    fecha_nacimiento:[''],
    patologia:[''],
  })

  ngOnInit(): void {
    //Si ya hay sesión iniciada, no mostramos la página de registro
    /*if(this.authService.estaSesionActiva()){
      this.router.navigate(['/dashboard']);
      return;
    }*/
  }

  onSubmit(): void{
    //Si es inválido, mostramos errores
    if(this.registroForm.invalid){
      this.registroForm.markAllAsTouched();
      return;
     }

     //Limpiamos errores previos
     this.errorMensaje = '';
     this.exitoMensaje = '';

     //Payload que se envía al backend
     const payload = {
      nombre: this.registroForm.value.nombre ?? '',
      apellidos: this.registroForm.value.apellidos ?? '',
      email: this.registroForm.value.email ?? '',
      contrasenia: this.registroForm.value.contrasenia ?? '',
      telefono: this.registroForm.value.telefono ?? '',
      fecha_nacimiento: this.registroForm.value.fecha_nacimiento || null,
      patologia: this.registroForm.value.patologia || null
     };

     //Llamada al endpoint 
     this.authService.registro(payload).subscribe({
      next: (res) => {
        this.exitoMensaje = res.message || 'Usuario registrado correctamente';
        console.log('Usuario registrado', res);

        setTimeout(() => this.router.navigate(['/login']), 1200);
      },
      error: (err) => {
        //Mostramos mensaje del backend o uno genérico
        this.errorMensaje = err?.error?.message || 'Hubo algún problema con el registro'
      }

     });
  }
}
