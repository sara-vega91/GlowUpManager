import { Component, inject , OnInit} from '@angular/core';
import { AuthService } from '../../servicios/auth/auth.service';
import { Router } from '@angular/router';
import { UsuarioPerfil } from '../../modelos/usuario.model';
import { InformacionClienteComponent } from "../../componentes/informacion-cliente/informacion-cliente.component";

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [InformacionClienteComponent],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent implements OnInit{

  //Inyectamos dependencias
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  //Perfil cargado desde backend al entrar en el dashboard
  usuario: UsuarioPerfil | null = null;

  //Mensaje de error por si falla carga de perfil
  errorMensaje = '';


  ngOnInit(): void {
    //Pedimos perfil real del usuario autenticado
    this.authService.getPerfil().subscribe({
      next: (res) => {
        this.usuario = res;
      },
      error: (err) => {
        this.errorMensaje = err?.error?.message || 'No se pudo cargar el perfil';
      }
    });
  }

  //EDICIÓN DE CLIENTE ----
  onEditarPerfil(): void{
    console.log('Abrir modal para editar el perfil');
  }

  //Logout
  onLogout(): void{
    this.authService.logout();
    this.router.navigate(['/login']);
  }

}
