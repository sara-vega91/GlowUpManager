import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    ReactiveFormsModule
  ],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent implements OnInit{
  ngOnInit(): void {
    this.loginForm;
  }

  //Inyectamos FormBuilder para poder crear un formulario reactivo  
  private readonly fb = inject(FormBuilder);

  loginForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    contrasenia: ['', [Validators.required, Validators.minLength(6)]]
  });

  //Ejecutamos este método al enviar el formulario
  onSubmit(): void{
    if(this.loginForm.invalid){
      //Si el formulario es inválido, marcamos todo como tocado para mostrar errores
      this.loginForm.markAllAsTouched();
      return;
    }
  }

}
