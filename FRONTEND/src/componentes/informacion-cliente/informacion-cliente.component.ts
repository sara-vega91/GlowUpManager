import { Component, EventEmitter, input, Input, Output } from '@angular/core';
import { UsuarioPerfil } from '../../modelos/usuario.model';

@Component({
  selector: 'app-informacion-cliente',
  standalone: true,
  imports: [],
  templateUrl: './informacion-cliente.component.html',
  styleUrl: './informacion-cliente.component.scss'
})
export class InformacionClienteComponent {

  //Datos del cliente que vienen del dashboard
  @Input({required: true}) usuario!: UsuarioPerfil;

  //Eventos que van al padre (dashboard)
  @Output() editar = new EventEmitter<void>();
  @Output() logout = new EventEmitter<void>();

  //Acción de editar perfil
  onEditar(): void {
    this.editar.emit();
  }

  //Acción de cerrar sesión
  onLogout(): void{
    this.logout.emit();
  }
}
